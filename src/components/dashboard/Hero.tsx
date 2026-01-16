"use client";

interface HeroProps {
  userName: string;
  activeStageId: number;
}

export function Hero({ userName, activeStageId }: HeroProps) {
  return (
    <div className="px-6 py-6 text-center">
      <h2 className="text-2xl font-bold text-white mb-2">
        안녕하세요, {userName}님
      </h2>
      <p className="text-sm text-white/60">
        현재 활성 단계: {activeStageId}
      </p>
    </div>
  );
}

