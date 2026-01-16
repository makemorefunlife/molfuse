"use client";

import type { WorkflowStage } from "./constants";

interface MissionMapProps {
  stages: WorkflowStage[];
  activeIndex: number;
  onNodeClick: (index: number) => void;
}

export function MissionMap({
  stages,
  activeIndex,
  onNodeClick,
}: MissionMapProps) {
  return (
    <div className="px-6 py-4">
      <div className="flex items-center justify-between">
        {stages.map((stage, index) => (
          <div key={stage.id} className="flex flex-col items-center flex-1">
            <button
              onClick={() => onNodeClick(index)}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                index === activeIndex
                  ? "bg-[#A020F0] text-white shadow-[0_0_20px_rgba(160,32,240,0.5)]"
                  : "bg-white/10 text-white/40 hover:bg-white/20"
              }`}
            >
              {stage.id}
            </button>
            {index < stages.length - 1 && (
              <div
                className={`h-1 flex-1 mt-2 ${
                  index < activeIndex ? "bg-[#A020F0]" : "bg-white/10"
                }`}
                style={{ width: "100%" }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

