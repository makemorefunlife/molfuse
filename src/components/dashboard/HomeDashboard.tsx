"use client";

import { useState, useRef, useEffect } from "react";
import { X, Cpu, Zap, Target, Home, Layers, Copy, CloudUpload, ChevronLeft, ChevronRight } from "lucide-react";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { StageCard } from "./StageCard";
import { StageDetailView } from "./StageDetailView";
import { MissionMap } from "./MissionMap";
import { WORKFLOW_STAGES } from "./constants";

type ViewMode = "dashboard" | "detail";

export function HomeDashboard() {
  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");
  const [activeSelectionIndex, setActiveSelectionIndex] = useState(0);
  const [activeStageId] = useState(2);
  const [showTaskModal, setShowTaskModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const userName = "마케팅 전문가";

  const handleCardClick = (index: number) => {
    if (index === activeSelectionIndex) {
      setViewMode("detail");
    } else {
      setActiveSelectionIndex(index);
      scrollToIndex(index);
    }
  };

  const scrollToIndex = (index: number) => {
    if (scrollRef.current) {
      const cardWidth = 280 + 24;
      const containerWidth = scrollRef.current.offsetWidth;
      const scrollPos =
        index * cardWidth - containerWidth / 2 + 280 / 2 + 48;

      scrollRef.current.scrollTo({
        left: scrollPos,
        behavior: "smooth",
      });
    }
  };

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const scrollLeft = scrollRef.current.scrollLeft;
    const cardWidth = 280 + 24;
    const containerWidth = scrollRef.current.offsetWidth;
    const centerPoint = scrollLeft + containerWidth / 2 - 48;
    const index = Math.round(centerPoint / cardWidth);

    if (
      index !== activeSelectionIndex &&
      index >= 0 &&
      index < WORKFLOW_STAGES.length
    ) {
      setActiveSelectionIndex(index);
    }
  };

  const handleMapNodeClick = (index: number) => {
    setActiveSelectionIndex(index);
    scrollToIndex(index);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeSelectionIndex > 0) {
      const newIndex = activeSelectionIndex - 1;
      setActiveSelectionIndex(newIndex);
      scrollToIndex(newIndex);
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activeSelectionIndex < WORKFLOW_STAGES.length - 1) {
      const newIndex = activeSelectionIndex + 1;
      setActiveSelectionIndex(newIndex);
      scrollToIndex(newIndex);
    }
  };

  useEffect(() => {
    if (viewMode === "dashboard") {
      setTimeout(() => scrollToIndex(activeSelectionIndex), 100);
    }
  }, [viewMode]);

  const handleBack = () => {
    setViewMode("dashboard");
  };

  const currentStage = WORKFLOW_STAGES[activeSelectionIndex];

  return (
    <div className="min-h-screen bg-[#050505] text-white flex flex-col max-w-md mx-auto relative overflow-hidden shadow-2xl shadow-black/50 border-x border-white/5">
      {showTaskModal && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-300"
          onClick={() => setShowTaskModal(false)}
        >
          <div
            className="w-full max-w-sm bg-[#111111] border border-[#A020F0]/40 rounded-[2.5rem] p-8 space-y-6 shadow-[0_0_80px_rgba(160,32,240,0.3)] animate-in zoom-in-95 duration-300 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#A020F0] to-transparent opacity-50" />

            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#A020F0]/15 rounded-2xl text-[#A020F0] shadow-[0_0_15px_rgba(160,32,240,0.2)]">
                  <Cpu size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white italic tracking-widest leading-none">
                    태스크 정보
                  </h3>
                  <p className="text-[10px] font-bold text-[#A020F0] uppercase tracking-[0.2em] mt-1">
                    핵심 파라미터
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowTaskModal(false)}
                className="p-2 text-white/20 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 overflow-y-auto max-h-[60vh] pr-2 no-scrollbar">
              <div className="space-y-2.5">
                <label className="flex items-center gap-2 text-[9px] font-black text-[#A020F0] uppercase tracking-[0.3em]">
                  <Target size={10} /> 미션 역할
                </label>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[13px] text-white/90 font-bold leading-relaxed">
                    {currentStage.role}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-2 text-[9px] font-black text-[#A020F0] uppercase tracking-[0.3em]">
                  <Zap size={10} /> 활성 요소
                </label>
                <div className="space-y-2">
                  {currentStage.benchmarking.map((item, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3.5 bg-white/5 rounded-xl border border-white/5 hover:border-[#A020F0]/20 transition-all"
                    >
                      <div className="w-1.5 h-1.5 rounded-full bg-[#A020F0] shadow-[0_0_8px_#A020F0] shrink-0 mt-1.5" />
                      <span className="text-[12px] font-bold text-white/70 leading-snug">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowTaskModal(false)}
              className="w-full py-4.5 bg-[#A020F0] rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-[0_15px_35px_rgba(160,32,240,0.3)] active:scale-95 transition-all text-white"
            >
              정보 확인
            </button>
          </div>
        </div>
      )}

      <div className="fixed inset-0 pointer-events-none opacity-25 z-0">
        <div className="absolute top-[15%] left-[-15%] w-72 h-72 bg-[#A020F0] blur-[140px] rounded-full animate-pulse" />
        <div
          className="absolute bottom-[15%] right-[-15%] w-80 h-80 bg-[#6A0DAD] blur-[160px] rounded-full animate-pulse"
          style={{ animationDelay: "1s" }}
        />
      </div>

      <Header showBack={viewMode === "detail"} onBack={handleBack} />

      {viewMode === "dashboard" ? (
        <main className="flex-1 flex flex-col pt-2 overflow-y-auto no-scrollbar animate-in fade-in zoom-in-95 duration-700 z-10 relative pb-32">
          <Hero userName={userName} activeStageId={activeStageId} />

          <div className="-mt-3 mb-0">
            <MissionMap
              stages={WORKFLOW_STAGES}
              activeIndex={activeSelectionIndex}
              onNodeClick={handleMapNodeClick}
            />
          </div>

          <div className="w-full flex items-center relative py-0 mt-[-15px]">
            {/* 왼쪽 네비게이션 화살표 */}
            {activeSelectionIndex > 0 && (
              <button
                onClick={handlePrev}
                className="absolute left-2 z-30 p-2 text-[#A020F0] hover:scale-125 active:scale-90 transition-all drop-shadow-[0_0_8px_rgba(160,32,240,0.6)] animate-in slide-in-from-right-2"
              >
                <ChevronLeft size={36} strokeWidth={3} />
              </button>
            )}

            {/* 오른쪽 네비게이션 화살표 */}
            {activeSelectionIndex < WORKFLOW_STAGES.length - 1 && (
              <button
                onClick={handleNext}
                className="absolute right-2 z-30 p-2 text-[#A020F0] hover:scale-125 active:scale-90 transition-all drop-shadow-[0_0_8px_rgba(160,32,240,0.6)] animate-in slide-in-from-left-2"
              >
                <ChevronRight size={36} strokeWidth={3} />
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex gap-6 overflow-x-auto no-scrollbar px-12 py-3 items-center snap-x snap-mandatory"
            >
              {WORKFLOW_STAGES.map((stage, index) => (
                <div key={stage.id} className="snap-center">
                  <StageCard
                    stage={stage}
                    isActiveSelection={index === activeSelectionIndex}
                    onAction={() => handleCardClick(index)}
                    onTaskClick={() => setShowTaskModal(true)}
                  />
                </div>
              ))}
              <div className="w-12 h-1 flex-shrink-0" />
            </div>
          </div>

          {/* 하단 섹션: 카드 너비(280px)와 완벽하게 일치하는 보라색 버튼 */}
          <div className="w-full flex flex-col items-center mt-1 px-12">
            <button
              onClick={() => setViewMode("detail")}
              className="w-[280px] py-5 bg-[#A020F0] rounded-2xl font-black text-[18px] text-white tracking-widest hover-bounce shadow-[0_15px_40px_-10px_#A020F0] active:scale-95 transition-all text-center"
            >
              해당 단계 최적화
            </button>
            <p className="text-[9px] text-center text-white/10 font-bold uppercase tracking-[0.4em] mt-4 mb-10">
              데이터 퍼즐을 완성하여 마케팅을 최적화하세요
            </p>
          </div>
        </main>
      ) : (
        <div className="flex-1 perspective-1000">
          <StageDetailView
            initialIndex={activeSelectionIndex}
            onClose={handleBack}
            onUpgrade={() =>
              alert("본부에서 미션 플랜을 업그레이드하세요.")
            }
          />
        </div>
      )}

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-fit z-[100]">
        <nav className="bg-[#0c0c0c]/90 border border-white/10 rounded-[2.5rem] flex items-center gap-1.5 p-2 px-3 shadow-[0_20px_50px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <DockerItem icon={<Home size={20} />} active />
          <DockerItem icon={<Layers size={20} />} />
          <DockerItem icon={<Copy size={20} />} />
          <DockerItem icon={<CloudUpload size={20} />} />
          <div className="w-11 h-11 ml-1 rounded-full border border-white/10 overflow-hidden shadow-lg p-0.5 group cursor-pointer hover:border-[#A020F0]/50 transition-all">
            <img
              src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?q=80&w=2070&auto=format&fit=crop"
              className="w-full h-full object-cover rounded-full"
              alt="Profile"
            />
          </div>
        </nav>
      </div>
    </div>
  );
}

const DockerItem = ({
  icon,
  active,
}: {
  icon: React.ReactNode;
  active?: boolean;
}) => (
  <button
    className={`
    w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300
    ${
      active
        ? "bg-transparent text-[#A020F0] border-2 border-[#A020F0] shadow-[0_0_15px_rgba(160,32,240,0.3)]"
        : "text-white/40 border border-white/5 hover:text-white/80 hover:bg-white/5"
    }
    active:scale-90
  `}
  >
    {icon}
  </button>
);

