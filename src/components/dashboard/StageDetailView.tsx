"use client";

import { WORKFLOW_STAGES } from "./constants";

interface StageDetailViewProps {
  initialIndex: number;
  onClose: () => void;
  onUpgrade: () => void;
}

export function StageDetailView({
  initialIndex,
  onClose,
  onUpgrade,
}: StageDetailViewProps) {
  const stage = WORKFLOW_STAGES[initialIndex];

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white mb-4">{stage.name}</h2>
      <p className="text-white/60 mb-6">{stage.role}</p>
      <div className="space-y-4">
        {stage.benchmarking.map((item, i) => (
          <div
            key={i}
            className="p-4 bg-white/5 rounded-xl border border-white/10"
          >
            <p className="text-white">{item}</p>
          </div>
        ))}
      </div>
      <button
        onClick={onUpgrade}
        className="mt-6 w-full py-4 bg-[#A020F0] rounded-2xl font-bold text-white"
      >
        업그레이드
      </button>
    </div>
  );
}

