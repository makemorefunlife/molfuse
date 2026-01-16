import { LuLoader } from "react-icons/lu";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  text?: string;
}

const sizeClasses = {
  sm: "w-3.5 h-3.5",
  md: "w-5 h-5",
  lg: "w-8 h-8",
  xl: "w-12 h-12",
};

/**
 * Reusable loading spinner component
 * @param size - Size variant (sm, md, lg, xl)
 * @param className - Additional CSS classes
 * @param text - Optional loading text to display below spinner
 */
export function LoadingSpinner({ size = "md", className = "", text }: LoadingSpinnerProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-2 ${className}`}>
      <LuLoader className={`${sizeClasses[size]} animate-spin`} />
      {text && <p className="text-sm text-neutral-400">{text}</p>}
    </div>
  );
}

/**
 * Full-page loading spinner
 */
export function LoadingSpinnerFullPage({ text = "로딩 중..." }: { text?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#060010]/80 backdrop-blur-sm">
      <LoadingSpinner size="xl" text={text} />
    </div>
  );
}

/**
 * Inline loading spinner for buttons
 */
export function LoadingSpinnerInline({ className = "" }: { className?: string }) {
  return <LuLoader className={`w-4 h-4 animate-spin ${className}`} />;
}
