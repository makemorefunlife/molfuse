"use client";

import { useUser } from "@clerk/nextjs";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LandingHero } from "@/components/LandingHero";
import { FeaturesSection } from "@/components/FeaturesSection";

export function HomeClient() {
  const { isSignedIn, isLoaded } = useUser();
  const [showContent, setShowContent] = useState(true);
  const prevSignedInRef = useRef<boolean | null>(null);

  // 로그인 상태 변경 감지
  useEffect(() => {
    if (!isLoaded) return;

    const prevSignedIn = prevSignedInRef.current;

    // 로그인 이벤트: 이전 상태가 false였고 현재 true인 경우
    if (prevSignedIn === false && isSignedIn) {
      setShowContent(false);
      // /home으로 리다이렉트는 서버에서 처리됨
    }

    // 로그아웃 이벤트: 이전 상태가 true였고 현재 false인 경우
    if (prevSignedIn === true && !isSignedIn) {
      setShowContent(true);
    }

    // 이미 로그인된 상태로 시작한 경우 (새로고침)
    if (prevSignedIn === null && isSignedIn) {
      setShowContent(false);
    }

    // 현재 상태 저장
    prevSignedInRef.current = isSignedIn;
  }, [isLoaded, isSignedIn]);

  return (
    <div
      className="min-h-screen relative"
      style={{ backgroundColor: "#060010" }}
    >
      {/* 로딩 화면 */}
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center gap-4"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full"
            />
            <p className="text-white text-sm opacity-70">로딩 중...</p>
          </motion.div>
        </div>
      )}

      {/* 새로운 랜딩 히어로 섹션 */}
      <LandingHero showContent={showContent} />

      {/* 기능 소개 섹션 */}
      {isLoaded && !isSignedIn && (
        <div id="features">
          <FeaturesSection />
        </div>
      )}
    </div>
  );
}
