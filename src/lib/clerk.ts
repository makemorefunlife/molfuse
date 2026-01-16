import { auth, currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createServiceClient } from "@/lib/supabase/server";
import { redis } from "@/lib/ratelimit";

export async function getAuth() {
  return await auth();
}

export async function getUser() {
  return await currentUser();
}

export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }
  return userId;
}

/**
 * Clerk API를 통해 사용자 정보를 가져옵니다
 * @param userId - Clerk User ID
 * @returns 사용자 정보 (이름, 이메일, 프로필 사진 등)
 */
export async function getClerkUser(userId: string) {
  const secretKey = process.env.CLERK_SECRET_KEY;

  if (!secretKey) {
    console.error("[getClerkUser] CLERK_SECRET_KEY is not set");
    return null;
  }

  try {
    const response = await fetch(`https://api.clerk.com/v1/users/${userId}`, {
      headers: {
        Authorization: `Bearer ${secretKey}`,
        "Content-Type": "application/json",
      },
      cache: "no-store", // 캐싱 방지
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`[getClerkUser] Clerk API error for userId ${userId}:`, {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
      });

      if (response.status === 404) {
        return null;
      }
      return null;
    }

    const user = await response.json();

    if (!user) {
      console.warn(`[getClerkUser] Empty response for userId ${userId}`);
      return null;
    }

    return {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      username: user.username,
      emailAddresses:
        user.email_addresses?.map((email: any) => ({
          id: email.id,
          emailAddress: email.email_address,
          verification: email.verification,
        })) || [],
      imageUrl: user.image_url,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };
  } catch (error) {
    console.error(`[getClerkUser] Error fetching Clerk user ${userId}:`, error);
    return null;
  }
}

/**
 * Check if current user is an admin (does not throw error)
 * @returns Object with isAdmin boolean and role, or null if not authenticated
 *
 * Redis 캐싱 적용 (5분 TTL)
 */
export async function checkIsAdmin() {
  const { userId } = await auth();
  if (!userId) {
    return null;
  }

  // Redis 캐시 확인
  const cacheKey = `admin:${userId}:role`;
  if (redis) {
    try {
      const cached = await redis.get(cacheKey) as { isAdmin: boolean; role: "admin" | "viewer" } | null;
      if (cached) {
        return cached;
      }
    } catch (error) {
      // Redis 연결 실패 시 조용히 무시 (DB에서 직접 조회)
      // 개발 환경에서 Redis가 설정되지 않은 경우 정상 동작
    }
  }

  // DB에서 조회
  const supabase = await createServiceClient();
  const { data: adminUser, error } = await supabase
    .from("admin_users")
    .select("role")
    .eq("clerk_user_id", userId)
    .single();

  if (error || !adminUser) {
    return null;
  }

  const result = {
    isAdmin: adminUser.role === "admin",
    role: adminUser.role as "admin" | "viewer",
  };

  // Redis에 캐시 (5분)
  if (redis) {
    try {
      await redis.set(cacheKey, result, { ex: 5 * 60 });
    } catch (error) {
      // Redis 연결 실패 시 조용히 무시 (캐시 없이도 정상 동작)
      // 개발 환경에서 Redis가 설정되지 않은 경우 정상 동작
    }
  }

  return result;
}

/**
 * Requires admin authentication for API routes
 * @returns Object with userId, adminUser, and supabase client
 * @throws Error if user is not authenticated or not an admin
 *
 * Redis 캐싱 적용 (5분 TTL)
 */
export async function requireAdminAuth() {
  const userId = await requireAuth();

  // Redis 캐시 확인
  const cacheKey = `admin:${userId}:role`;
  let adminRole: "admin" | "viewer" | null = null;

  if (redis) {
    try {
      const cached = await redis.get(cacheKey) as { isAdmin: boolean; role: "admin" | "viewer" } | null;
      if (cached) {
        if (!cached.isAdmin || cached.role !== "admin") {
          throw new Error("Forbidden");
        }
        adminRole = cached.role;
      }
    } catch (error) {
      if (error instanceof Error && error.message === "Forbidden") {
        throw error;
      }
      // Redis 연결 실패 시 조용히 무시 (DB에서 직접 조회)
      // 개발 환경에서 Redis가 설정되지 않은 경우 정상 동작
    }
  }

  const supabase = await createServiceClient();

  // 캐시에 없으면 DB 조회
  if (!adminRole) {
    const { data: adminUser, error } = await supabase
      .from("admin_users")
      .select("role")
      .eq("clerk_user_id", userId)
      .single();

    if (error || !adminUser || adminUser.role !== "admin") {
      throw new Error("Forbidden");
    }

    adminRole = adminUser.role;

    // Redis에 캐시 (5분)
    if (redis) {
      try {
        await redis.set(
          cacheKey,
          { isAdmin: true, role: adminRole },
          { ex: 5 * 60 }
        );
      } catch (error) {
        // Redis 연결 실패 시 조용히 무시 (캐시 없이도 정상 동작)
        // 개발 환경에서 Redis가 설정되지 않은 경우 정상 동작
      }
    }
  }

  return { userId, adminUser: { role: adminRole }, supabase };
}
