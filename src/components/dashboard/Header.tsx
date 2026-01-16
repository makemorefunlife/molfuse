"use client";

import { ChevronLeft } from "lucide-react";

interface HeaderProps {
  showBack?: boolean;
  onBack?: () => void;
}

export function Header({ showBack = false, onBack }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-[#050505]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4">
      <div className="flex items-center justify-between">
        {showBack && onBack && (
          <button
            onClick={onBack}
            className="p-2 text-white/60 hover:text-white transition-colors"
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="flex-1" />
        <h1 className="text-lg font-bold text-white">Molfuse AI</h1>
        <div className="flex-1" />
      </div>
    </header>
  );
}

