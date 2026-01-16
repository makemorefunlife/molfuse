"use client";

import { Camera, Geometry, Mesh, Program, Renderer } from "ogl";
import { useEffect, useRef, useState } from "react";

interface MolecularLogoProps {
  className?: string;
  particleCount?: number;
  logoScale?: number;
  animationSpeed?: number;
  colors?: string[];
  showLogo?: boolean;
}

// MF 로고의 점 위치를 정의 (정규화된 좌표 -1 ~ 1)
function getMFLogoPoints(scale: number = 1.0): Array<[number, number, number]> {
  const points: Array<[number, number, number]> = [];
  
  // M 글자
  // 왼쪽 세로선
  for (let i = 0; i < 8; i++) {
    points.push([-0.6 * scale, (0.8 - i * 0.2) * scale, 0]);
  }
  // 오른쪽 세로선
  for (let i = 0; i < 8; i++) {
    points.push([0.6 * scale, (0.8 - i * 0.2) * scale, 0]);
  }
  // 왼쪽 대각선
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    points.push([(-0.6 + t * 0.3) * scale, (0.8 - t * 0.4) * scale, 0]);
  }
  // 오른쪽 대각선
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    points.push([(0.3 + t * 0.3) * scale, (0.4 - t * 0.4) * scale, 0]);
  }
  
  // F 글자
  // 세로선
  for (let i = 0; i < 8; i++) {
    points.push([-0.1 * scale, (0.8 - i * 0.2) * scale, 0]);
  }
  // 위쪽 가로선
  for (let i = 0; i < 5; i++) {
    points.push([(-0.1 + i * 0.15) * scale, 0.8 * scale, 0]);
  }
  // 중간 가로선
  for (let i = 0; i < 4; i++) {
    points.push([(-0.1 + i * 0.15) * scale, 0.2 * scale, 0]);
  }
  
  return points;
}

const hexToRgb = (hex: string): [number, number, number] => {
  hex = hex.replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex.split("").map((c) => c + c).join("");
  }
  const int = parseInt(hex, 16);
  const r = ((int >> 16) & 255) / 255;
  const g = ((int >> 8) & 255) / 255;
  const b = (int & 255) / 255;
  return [r, g, b];
};

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec3 targetPosition;
  attribute vec4 random;
  attribute vec3 color;

  uniform mat4 modelMatrix;
  uniform mat4 viewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uProgress;
  uniform float uBaseSize;
  uniform vec2 uMouse;
  uniform float uMouseEnabled;

  varying vec3 vColor;

  void main() {
    vColor = color;

    // 현재 위치와 목표 위치 사이를 보간
    vec3 pos = mix(position, targetPosition, uProgress);
    
    // 약간의 움직임 추가
    float t = uTime;
    pos.x += sin(t * random.z + 6.28 * random.w) * 0.05 * (1.0 - uProgress);
    pos.y += sin(t * random.y + 6.28 * random.x) * 0.05 * (1.0 - uProgress);
    pos.z += sin(t * random.w + 6.28 * random.y) * 0.05 * (1.0 - uProgress);

    // 마우스 반발 효과
    if (uMouseEnabled > 0.5) {
      vec4 mPos = modelMatrix * vec4(pos, 1.0);
      vec4 mvPos = viewMatrix * mPos;
      vec2 screenPos = mvPos.xy;
      vec2 diff = screenPos - uMouse * 10.0;
      float dist = length(diff);
      float repelStrength = 3.0;
      float repelRadius = 3.0;

      if (dist < repelRadius) {
        float force = (1.0 - dist / repelRadius) * repelStrength * 0.1;
        vec2 repelDir = normalize(diff);
        pos.x += repelDir.x * force;
        pos.y += repelDir.y * force;
      }
    }

    vec4 mPos = modelMatrix * vec4(pos, 1.0);
    vec4 mvPos = viewMatrix * mPos;

    gl_PointSize = uBaseSize / length(mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const fragment = /* glsl */ `
  precision highp float;

  uniform float uTime;
  varying vec3 vColor;

  void main() {
    vec2 uv = gl_PointCoord.xy;
    float d = length(uv - vec2(0.5));
    
    // 부드러운 원형 파티클
    float circle = smoothstep(0.5, 0.3, d);
    float glow = smoothstep(0.5, 0.0, d) * 0.3;
    
    vec3 finalColor = vColor + glow;
    gl_FragColor = vec4(finalColor, circle);
  }
`;

export function MolecularLogo({
  className = "",
  particleCount = 300,
  logoScale = 0.5,
  animationSpeed = 0.5,
  colors = ["#9333ea", "#a855f7", "#c084fc", "#e9d5ff"],
  showLogo = true,
}: MolecularLogoProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new Renderer({
      dpr: Math.min(window.devicePixelRatio, 2),
      depth: false,
      alpha: true,
    });
    const gl = renderer.gl;
    container.appendChild(gl.canvas);
    gl.clearColor(0, 0, 0, 0);

    const camera = new Camera(gl, { fov: 45 });
    camera.position.set(0, 0, 5);

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      renderer.setSize(width, height);
      camera.perspective({ aspect: gl.canvas.width / gl.canvas.height });
    };
    window.addEventListener("resize", resize);
    resize();

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseRef.current = { x, y };
    };

    window.addEventListener("mousemove", handleMouseMove);

    // 로고 포인트 생성 (오른쪽으로 이동)
    const logoPoints = getMFLogoPoints(logoScale);
    const logoPointCount = logoPoints.length;
    
    // 로고를 오른쪽으로 이동 (x축 +1.5)
    const logoPointsRight = logoPoints.map(([x, y, z]) => [x + 1.5, y, z] as [number, number, number]);
    
    // 랜덤 초기 위치 생성 (전체 화면에서 시작)
    const count = particleCount;
    const positions = new Float32Array(count * 3);
    const targetPositions = new Float32Array(count * 3);
    const randoms = new Float32Array(count * 4);
    const colorsArray = new Float32Array(count * 3);
    const palette = colors.map(hexToRgb);

    for (let i = 0; i < count; i++) {
      // 전체 화면에서 랜덤 초기 위치 (왼쪽에서 시작)
      const startX = (Math.random() * 2 - 1) * 8 - 3; // 왼쪽에서 시작 (-7 ~ -3)
      const startY = (Math.random() * 2 - 1) * 6; // 전체 높이
      const startZ = (Math.random() * 2 - 1) * 4;
      
      positions.set([startX, startY, startZ], i * 3);
      
      // 목표 위치 (로고 포인트 - 오른쪽)
      if (showLogo && i < logoPointCount) {
        const [tx, ty, tz] = logoPointsRight[i];
        targetPositions.set([tx, ty, tz], i * 3);
      } else {
        // 로고 주변에 랜덤 배치 (오른쪽)
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.3 + Math.random() * 0.2;
        const tx = 1.5 + Math.cos(angle) * radius;
        const ty = Math.sin(angle) * radius;
        const tz = (Math.random() - 0.5) * 0.2;
        targetPositions.set([tx, ty, tz], i * 3);
      }
      
      randoms.set(
        [Math.random(), Math.random(), Math.random(), Math.random()],
        i * 4,
      );
      
      const col = palette[Math.floor(Math.random() * palette.length)];
      colorsArray.set(col, i * 3);
    }

    const geometry = new Geometry(gl, {
      position: { size: 3, data: positions },
      targetPosition: { size: 3, data: targetPositions },
      random: { size: 4, data: randoms },
      color: { size: 3, data: colorsArray },
    });

    const program = new Program(gl, {
      vertex,
      fragment,
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uBaseSize: { value: 100 },
        uMouse: { value: [0, 0] },
        uMouseEnabled: { value: 1 },
      },
      transparent: true,
      depthTest: false,
    });

    const particles = new Mesh(gl, { mode: gl.POINTS, geometry, program });

    let animationFrameId: number;
    let lastTime = performance.now();
    let elapsed = 0;
    let currentProgress = 0;
    let animationStartTime = performance.now();
    const animationDuration = 3000; // 3초

    // 반복 애니메이션
    const update = (t: number) => {
      animationFrameId = requestAnimationFrame(update);
      const delta = t - lastTime;
      lastTime = t;
      elapsed += delta * animationSpeed * 0.001;

      // 반복 애니메이션 진행도 계산
      const elapsedTime = t - animationStartTime;
      const cycleProgress = (elapsedTime % animationDuration) / animationDuration;
      
      // 부드러운 easing (ease-in-out)
      const easedProgress = cycleProgress < 0.5
        ? 2 * cycleProgress * cycleProgress
        : 1 - Math.pow(-2 * cycleProgress + 2, 2) / 2;
      
      currentProgress = easedProgress;
      setProgress(currentProgress);
      program.uniforms.uProgress.value = currentProgress;
      program.uniforms.uTime.value = elapsed;
      program.uniforms.uMouse.value = [
        mouseRef.current.x,
        mouseRef.current.y,
      ];

      // 약간의 회전
      particles.rotation.y = Math.sin(elapsed * 0.1) * 0.1;

      renderer.render({ scene: particles, camera });
    };

    animationFrameId = requestAnimationFrame(update);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      if (container.contains(gl.canvas)) {
        container.removeChild(gl.canvas);
      }
    };
  }, [particleCount, logoScale, animationSpeed, colors, showLogo]);

  return (
    <div
      ref={containerRef}
      className={`molecular-logo-container ${className}`}
      style={{ width: "100%", height: "100%" }}
    />
  );
}

