"use client";

import {
  LuBrain,
  LuZap,
  LuShield,
  LuPlug,
  LuSparkles,
  LuChartBar,
} from "react-icons/lu";
import { SlideUp } from "@/components/react-bits";

interface Feature {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
  color: string;
}

const features: Feature[] = [
  {
    icon: LuBrain,
    title: "24시간 전문가 지식베이스",
    description:
      "최신 전문가 지식과 데이터를 지속적으로 학습하여 정확하고 신뢰할 수 있는 답변을 제공합니다.",
    color: "purple",
  },
  {
    icon: LuZap,
    title: "자동화 마케팅",
    description:
      "복잡한 마케팅 작업을 자동화하여 시간을 절약하고 효율성을 극대화합니다.",
    color: "blue",
  },
  {
    icon: LuChartBar,
    title: "실시간 분석",
    description:
      "실시간으로 데이터를 분석하고 인사이트를 제공하여 빠른 의사결정을 지원합니다.",
    color: "green",
  },
  {
    icon: LuShield,
    title: "보안 및 개인정보 보호",
    description:
      "엔터프라이즈급 보안으로 데이터를 안전하게 보호하고 개인정보를 철저히 관리합니다.",
    color: "red",
  },
  {
    icon: LuPlug,
    title: "쉬운 통합",
    description:
      "기존 시스템과 쉽게 통합할 수 있는 API와 플러그인을 제공합니다.",
    color: "yellow",
  },
  {
    icon: LuSparkles,
    title: "맞춤형 솔루션",
    description:
      "비즈니스의 특성에 맞게 커스터마이징할 수 있는 유연한 솔루션을 제공합니다.",
    color: "purple",
  },
];

const colorClasses = {
  purple: {
    bg: "bg-purple-500/10",
    icon: "text-purple-400",
    border: "border-purple-500/20",
  },
  blue: {
    bg: "bg-blue-500/10",
    icon: "text-blue-400",
    border: "border-blue-500/20",
  },
  green: {
    bg: "bg-green-500/10",
    icon: "text-green-400",
    border: "border-green-500/20",
  },
  red: {
    bg: "bg-red-500/10",
    icon: "text-red-400",
    border: "border-red-500/20",
  },
  yellow: {
    bg: "bg-yellow-500/10",
    icon: "text-yellow-400",
    border: "border-yellow-500/20",
  },
};

export function FeaturesSection() {
  return (
    <section
      className="py-20 md:py-32 relative"
      style={{ backgroundColor: "#060010" }}
    >
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* 섹션 헤더 */}
          <SlideUp delay={0.1} duration={0.6}>
            <div className="text-center mb-16 md:mb-20">
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
                강력한 기능으로
                <br className="md:hidden" /> 비즈니스를 성장시키세요
              </h2>
              <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
                ADDCOW RAG는 최신 AI 기술과 전문가 지식을 결합하여
                <br className="hidden md:block" /> 마케팅 자동화를 한 단계 업그레이드합니다
              </p>
            </div>
          </SlideUp>

          {/* 기능 그리드 */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feature, index) => {
              const colors =
                colorClasses[feature.color as keyof typeof colorClasses];
              const Icon = feature.icon;

              return (
                <SlideUp
                  key={feature.title}
                  delay={0.2 + index * 0.1}
                  duration={0.6}
                >
                  <div
                    className={`p-6 md:p-8 rounded-lg border ${colors.bg} ${colors.border} hover:border-opacity-40 transition-all duration-300 group`}
                  >
                    <div
                      className={`inline-flex items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-lg ${colors.bg} ${colors.icon} mb-4 group-hover:scale-110 transition-transform duration-300`}
                    >
                      <Icon className="w-6 h-6 md:w-7 md:h-7" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-semibold text-white mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-400 text-sm md:text-base leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </SlideUp>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
