"use client";

import { useEffect, useState } from "react";
import { useMotionValue, useSpring, motion } from "motion/react";

interface BlobCursorProps {
  fillColor?: string;
  sizes?: number[];
  className?: string;
}

export function BlobCursor({
  fillColor = "#752ce2",
  sizes = [89, 125, 75],
  className = "",
}: BlobCursorProps) {
  const [isVisible, setIsVisible] = useState(false);

  // 마우스 위치를 추적하는 motion values
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // 각 blob에 대한 spring 애니메이션 (다른 속도로 따라감)
  const blob1X = useSpring(mouseX, { stiffness: 150, damping: 15, mass: 0.1 });
  const blob1Y = useSpring(mouseY, { stiffness: 150, damping: 15, mass: 0.1 });
  
  const blob2X = useSpring(mouseX, { stiffness: 100, damping: 12, mass: 0.15 });
  const blob2Y = useSpring(mouseY, { stiffness: 100, damping: 12, mass: 0.15 });
  
  const blob3X = useSpring(mouseX, { stiffness: 120, damping: 14, mass: 0.12 });
  const blob3Y = useSpring(mouseY, { stiffness: 120, damping: 14, mass: 0.12 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, [mouseX, mouseY]);

  if (!isVisible) return null;

  return (
    <div
      className={`fixed top-0 left-0 pointer-events-none z-50 ${className}`}
      style={{ mixBlendMode: "difference" }}
    >
      {/* 첫 번째 blob */}
      <motion.div
        style={{
          position: "absolute",
          width: sizes[0],
          height: sizes[0],
          borderRadius: "50%",
          background: fillColor,
          opacity: 0.6,
          filter: "blur(40px)",
          x: blob1X,
          y: blob1Y,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />
      
      {/* 두 번째 blob */}
      <motion.div
        style={{
          position: "absolute",
          width: sizes[1],
          height: sizes[1],
          borderRadius: "50%",
          background: fillColor,
          opacity: 0.5,
          filter: "blur(50px)",
          x: blob2X,
          y: blob2Y,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />
      
      {/* 세 번째 blob */}
      <motion.div
        style={{
          position: "absolute",
          width: sizes[2],
          height: sizes[2],
          borderRadius: "50%",
          background: fillColor,
          opacity: 0.4,
          filter: "blur(35px)",
          x: blob3X,
          y: blob3Y,
          translateX: "-50%",
          translateY: "-50%",
        }}
      />
    </div>
  );
}

