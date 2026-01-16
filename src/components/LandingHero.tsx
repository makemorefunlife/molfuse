"use client";

import { useUser } from "@clerk/nextjs";
import { motion } from "motion/react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { LuTarget, LuFileText, LuCloudUpload } from "react-icons/lu";
import { VscHome } from "react-icons/vsc";
import { BlobCursor } from "@/components/react-bits";
import { HomeDashboard } from "@/components/dashboard/HomeDashboard";

// MF 로고 분자 애니메이션을 dynamic import로 최적화 (오른쪽에만 표시)
const MolecularLogo = dynamic(
  () => import("@/components/react-bits").then((mod) => ({ default: mod.MolecularLogo })),
  {
    ssr: false,
    loading: () => (
      <div className="w-64 h-64 animate-pulse bg-purple-500/10 rounded-full" />
    ),
  }
);

interface LandingHeroProps {
  showContent?: boolean;
}

export function LandingHero({ showContent = true }: LandingHeroProps) {
  const { isSignedIn, isLoaded } = useUser();
  const [activeButton, setActiveButton] = useState("home");
  const [showDashboard, setShowDashboard] = useState(false);

  // 도커 네비게이션 아이템들 (이미지 형태 그대로)
  const dockItems = [
    {
      id: "home",
      icon: <VscHome className="w-5 h-5" />,
      label: "홈",
      onClick: () => {
        setActiveButton("home");
        setShowDashboard(true);
      },
    },
    {
      id: "target",
      icon: <LuTarget className="w-5 h-5" />,
      label: "타겟",
      onClick: () => {
        setActiveButton("target");
        const featuresSection = document.getElementById("features");
        featuresSection?.scrollIntoView({ behavior: "smooth" });
      },
    },
    {
      id: "docs",
      icon: <LuFileText className="w-5 h-5" />,
      label: "문서",
      onClick: () => {
        setActiveButton("docs");
        console.log("문서 열기");
      },
    },
    {
      id: "upload",
      icon: <LuCloudUpload className="w-5 h-5" />,
      label: "업로드",
      onClick: () => {
        setActiveButton("upload");
        if (isSignedIn) {
          window.location.href = "/upload";
        } else {
          const emailInput = document.querySelector('input[type="email"]') as HTMLElement;
          emailInput?.focus();
        }
      },
    },
    {
      id: "profile",
      icon: (
        <div className="w-full h-full rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-white text-xs font-bold">
          U
        </div>
      ),
      label: "프로필",
      onClick: () => {
        setActiveButton("profile");
        if (isSignedIn) {
          window.location.href = "/settings";
        }
      },
    },
  ];

  // 홈 대시보드 표시
  if (showDashboard && isLoaded && !isSignedIn) {
    return (
      <div className="relative w-full min-h-screen" style={{ backgroundColor: "#050505" }}>
        <HomeDashboard />
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen overflow-hidden" style={{ backgroundColor: "#060010" }}>
      {/* Blob Cursor 효과 */}
      {isLoaded && !isSignedIn && (
        <BlobCursor fillColor="#752ce2" sizes={[89, 125, 75]} />
      )}
      
      {/* 텍스트 - 중앙쪽에 배치 */}
      {isLoaded && !isSignedIn && showContent && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="absolute top-16 left-1/2 -translate-x-1/2 z-20 max-w-4xl w-full px-8"
        >
          <div className="text-center">
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-3">
              <span className="text-purple-500">Molfuse AI</span>
            </h1>
            <p className="text-lg md:text-xl lg:text-2xl text-gray-300">
              빠르고 탄탄한 매출성장을 돕습니다.
            </p>
          </div>
        </motion.div>
      )}

      {/* MF 로고 분자 애니메이션 - 전체 화면에서 오른쪽으로 모임 */}
      {isLoaded && !isSignedIn && (
        <div className="absolute inset-0 z-20 pointer-events-none">
          <MolecularLogo
            particleCount={300}
            logoScale={0.4}
            animationSpeed={0.3}
            colors={["#9333ea", "#a855f7", "#c084fc", "#e9d5ff"]}
            showLogo={true}
            className="w-full h-full"
          />
        </div>
      )}

      {/* 도커 네비게이션 - 하단 중앙 (이미지 형태 그대로) */}
      {isLoaded && !isSignedIn && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30"
        >
          <div className="flex items-center gap-4 px-6 py-3 rounded-2xl border border-neutral-700/50 bg-[#060010]/80 backdrop-blur-sm">
            {dockItems.map((item) => {
              const isActive = activeButton === item.id;
              return (
                <motion.button
                  key={item.id}
                  onClick={item.onClick}
                  className={`relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                    isActive
                      ? "bg-purple-500/20 border-2 border-purple-500 shadow-lg shadow-purple-500/50"
                      : "bg-neutral-800/50 border border-neutral-700 hover:bg-neutral-700/50"
                  }`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  title={item.label}
                >
                  {/* 선택된 버튼의 보라색 글로우 효과 */}
                  {isActive && (
                    <motion.div
                      className="absolute inset-0 rounded-full bg-purple-500/30 blur-md"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                  <div className="relative z-10 text-white">
                    {item.icon}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
