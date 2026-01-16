"use client";

import { useUser } from "@clerk/nextjs";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  LuFileText,
  LuLayoutDashboard,
  LuSettings,
} from "react-icons/lu";
import {
  VscCloudUpload,
  VscFiles,
  VscGitCommit,
  VscHome,
  VscShield,
} from "react-icons/vsc";
import { AnimatePresence, motion } from "motion/react";
import Dock from "@/components/Dock";
import { useDockSettings } from "@/hooks/useDockSettings";
import { useIsDesktop } from "@/hooks/useMediaQuery";

interface GlobalDockProps {
  initialIsAdmin?: boolean;
  initialRole?: "admin" | "viewer" | null;
}

export function GlobalDock({ initialIsAdmin = false, initialRole = null }: GlobalDockProps = {}) {
  const { isSignedIn, isLoaded, user } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin] = useState(initialIsAdmin);
  const [adminRole] = useState<"admin" | "viewer" | null>(initialRole);

  // Local Dock 숨김 상태
  const [hiddenLocalDocks, setHiddenLocalDocks] = useState<Set<string>>(
    new Set(),
  );

  // Dock settings (custom hook으로 관리)
  const { settings } = useDockSettings();
  const { panelHeight, baseItemSize, magnification, backgroundColor, backgroundOpacity } = settings;

  // 모바일 체크 (custom hook으로 관리, < 1024px는 모바일로 간주)
  const isDesktop = useIsDesktop();
  const isMobile = !isDesktop;

  // 관리자 권한은 서버에서 확인하여 props로 전달받음 (성능 최적화)

  // 로그인하지 않았거나 로딩 중이면 Dock 표시 안 함
  if (!isLoaded || !isSignedIn || !user) {
    return null;
  }

  // 특정 페이지에서는 Dock을 숨길 수 있음 (예: 로그인/회원가입 페이지)
  const hideDockPaths = ["/sign-in", "/sign-up"];
  if (hideDockPaths.some((path) => pathname?.startsWith(path))) {
    return null;
  }

  // 준비 중 토스트 표시
  const showComingSoon = (label: string) => {
    toast(
      (t) => (
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center flex-shrink-0">
            <span className="text-lg">🚧</span>
          </div>
          <div>
            <p className="font-medium text-white">{label}</p>
            <p className="text-xs text-neutral-400 mt-0.5">이 기능은 준비 중입니다</p>
          </div>
        </div>
      ),
      {
        duration: 2500,
      }
    );
  };

  // 각 Dock 아이템의 경로 매핑
  const baseDockItems = [
    {
      icon: <VscHome size={18} className="text-white" />,
      label: "홈",
      path: "/home",
      onClick: () => router.push("/home"),
    },
    {
      icon: <VscGitCommit size={18} className="text-white" />,
      label: "노드",
      path: "/node",
      onClick: () => showComingSoon("노드"),
      disabled: true,
    },
    {
      icon: <VscFiles size={18} className="text-white" />,
      label: "작업물",
      path: "/asset",
      onClick: () => showComingSoon("작업물"),
      disabled: true,
    },
    {
      icon: <VscCloudUpload size={18} className="text-white" />,
      label: "업로드",
      path: "/knowledge",
      onClick: () => showComingSoon("업로드"),
      disabled: true,
    },
  ];

  // Local Dock 토글 함수
  const toggleLocalDock = (dockId: string) => {
    setHiddenLocalDocks((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(dockId)) {
        newSet.delete(dockId);
      } else {
        newSet.add(dockId);
      }
      return newSet;
    });
  };

  // 관리자인 경우 관리자 버튼 추가
  const isAdminPage = pathname?.startsWith("/admin");
  const adminItem = isAdmin
    ? {
        icon: <VscShield size={18} className="text-white" />,
        label: "관리자",
        path: "/admin",
        onClick: () => {
          if (isAdminPage) {
            // 이미 admin 페이지에 있으면 Local Dock 토글
            toggleLocalDock("admin");
          } else {
            // admin 페이지로 이동하고 숨김 상태 해제
            setHiddenLocalDocks((prev) => {
              const newSet = new Set(prev);
              newSet.delete("admin");
              return newSet;
            });
            router.push("/admin");
          }
        },
      }
    : null;

  const settingsItem = {
    icon: user?.imageUrl ? (
      <img
        src={user.imageUrl}
        alt={user.fullName || "Profile"}
        className="w-full h-full object-cover rounded-full pointer-events-none"
      />
    ) : (
      <div className="w-full h-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white font-bold rounded-full pointer-events-none">
        <span className="text-[14px]">
          {user?.firstName?.[0] ||
            user?.emailAddresses?.[0]?.emailAddress?.[0] ||
            "U"}
        </span>
      </div>
    ),
    label: "설정",
    path: "/settings",
    onClick: () => router.push("/settings"),
  };

  // 최종 Dock 아이템 배열 (settings 버튼 다음에 admin 버튼 배치)
  const dockItems = adminItem
    ? [...baseDockItems, settingsItem, adminItem]
    : [...baseDockItems, settingsItem];

  // 현재 경로와 일치하는 아이템 찾기
  const isActive = (path: string) => {
    if (!pathname) return false;
    // 정확히 일치하거나 하위 경로인 경우
    return pathname === path || pathname.startsWith(path + "/");
  };

  // Local Dock용 활성화 체크 (루트 경로는 정확히 일치할 때만)
  const isLocalDockActive = (href: string, rootPath: string) => {
    if (!pathname) return false;
    // 쿼리 파라미터 제거하여 pathname만 추출
    const hrefPath = href.split("?")[0];
    if (hrefPath === rootPath) {
      return pathname === rootPath;
    }
    return pathname === hrefPath || pathname.startsWith(hrefPath + "/");
  };

  // ============================================================
  // Local Dock 정의
  // ============================================================

  // Local Dock - Admin
  const localDockAdmin =
    isAdminPage && adminRole && !hiddenLocalDocks.has("admin")
      ? [
          { href: "/admin", label: "대시보드", icon: LuLayoutDashboard },
          { href: "/admin/users?tab=submissions", label: "사용자 관리", icon: LuFileText },
          ...(adminRole === "admin"
            ? [
                { href: "/admin/settings", label: "시스템 관리", icon: LuSettings },
              ]
            : []),
        ]
      : [];

  // 현재 활성화된 Local Dock 결정
  const activeLocalDock = localDockAdmin.length > 0 ? "admin" : null;
  const localDockItems = localDockAdmin;
  const localDockRootPath = "/admin";

  // 모바일에서는 고정값 사용
  const finalPanelHeight = isMobile ? 70 : panelHeight;
  const finalBaseItemSize = isMobile ? 50 : baseItemSize;
  const finalMagnification = isMobile ? finalBaseItemSize : magnification; // 모바일에서는 magnification 비활성화

  // Background color with opacity
  const backgroundRgb = hexToRgb(backgroundColor);
  const backgroundWithOpacity = backgroundRgb
    ? `rgba(${backgroundRgb.r}, ${backgroundRgb.g}, ${backgroundRgb.b}, ${backgroundOpacity / 100})`
    : backgroundColor;

  return (
    <div className="fixed bottom-2 lg:bottom-8 left-1/2 -translate-x-1/2 flex flex-col-reverse lg:flex-row items-center gap-2 pointer-events-none z-50">
      <Dock
        items={dockItems.map((item) => ({
          ...item,
          isActive: isActive(item.path),
        }))}
        panelHeight={finalPanelHeight}
        baseItemSize={finalBaseItemSize}
        magnification={finalMagnification}
        backgroundColor={backgroundWithOpacity}
      />
      {/* Local Dock */}
      <AnimatePresence mode="popLayout">
        {activeLocalDock && localDockItems.length > 0 && (
          <motion.div
            key={activeLocalDock}
            initial={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, scale: 0.8, filter: "blur(4px)" }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
              mass: 0.8,
            }}
          >
            <Dock
              items={localDockItems.map((item) => {
                const Icon = item.icon;
                return {
                  icon: <Icon size={18} className="text-white" />,
                  label: item.label,
                  onClick: () => router.push(item.href),
                  isActive: isLocalDockActive(item.href, localDockRootPath),
                };
              })}
              panelHeight={finalPanelHeight}
              baseItemSize={finalBaseItemSize}
              magnification={finalMagnification}
              backgroundColor={backgroundWithOpacity}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Hex to RGB helper function
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}
