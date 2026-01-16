"use client";

import { Zap } from "lucide-react";
import type { WorkflowStage } from "./constants";

interface StageCardProps {
  stage: WorkflowStage;
  isActiveSelection: boolean;
  onAction: () => void;
  onTaskClick: () => void;
}

export function StageCard({
  stage,
  isActiveSelection,
  onAction,
  onTaskClick,
}: StageCardProps) {
  return (
    <div
      className={`w-[280px] flex-shrink-0 p-6 rounded-2xl border transition-all cursor-pointer ${
        isActiveSelection
          ? "bg-[#A020F0]/10 border-[#A020F0] shadow-[0_0_30px_rgba(160,32,240,0.3)]"
          : "bg-white/5 border-white/10 hover:border-white/20"
      }`}
      onClick={onAction}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-2 bg-[#A020F0]/20 rounded-lg">
          <Zap size={20} className="text-[#A020F0]" />
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTaskClick();
          }}
          className="text-xs text-white/40 hover:text-white/60"
        >
          태스크
        </button>
      </div>
      <h3 className="text-xl font-bold text-white mb-2">{stage.name}</h3>
      <p className="text-sm text-white/60 mb-4">{stage.role}</p>
      <div className="space-y-2">
        {stage.benchmarking.slice(0, 2).map((item, i) => (
          <div
            key={i}
            className="text-xs text-white/50 bg-white/5 rounded-lg px-3 py-1.5"
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}

