/**
 * Next.js Instrumentation
 * 앱 시작 시 한 번만 실행되는 초기화 코드
 */

export async function register() {
  // 서버 사이드에서만 실행
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { validateProductionEnv } = await import("@/lib/env");

    try {
      validateProductionEnv();
    } catch (error) {
      console.error("❌ Environment validation failed:");
      console.error(error);

      // 프로덕션에서는 앱 시작 중단
      if (process.env.NODE_ENV === "production") {
        process.exit(1);
      }
    }
  }
}
