/**
 * 앱 전체에서 사용되는 상수 정의
 * 환경변수 중복 사용 방지
 */

export const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
export const SUPABASE_ANON_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

/**
 * Rate Limiting 설정
 */
export const RATE_LIMIT = {
  // 일반 API (제출, 문의 등)
  SUBMISSIONS: {
    requests: 5,
    window: "1 m", // 1분
  },
  CONTACT: {
    requests: 3,
    window: "1 m",
  },
  // 인증 관련
  AUTH: {
    requests: 10,
    window: "5 m", // 5분
  },
  // 조회성 API
  READ: {
    requests: 30,
    window: "1 m",
  },
} as const;

/**
 * Google Drive 설정
 */
export const GOOGLE_DRIVE = {
  SCOPES: [
    "https://www.googleapis.com/auth/drive.readonly",
    "https://www.googleapis.com/auth/drive.metadata.readonly",
  ],
} as const;

/**
 * Waitlist 설정
 */
export const WAITLIST = {
  MAX_COUNT: 300,
  UPDATE_INTERVAL: 5 * 60 * 1000, // 5분 (ms)
} as const;

/**
 * Breakpoints (Tailwind 기준)
 */
export const BREAKPOINTS = {
  SM: 640,
  MD: 768,
  LG: 1024,
  XL: 1280,
  "2XL": 1536,
} as const;

/**
 * Animation 설정
 */
export const ANIMATION = {
  // Orb 애니메이션
  ORB_TRANSITION_DURATION: 800, // ms
  ORB_HIDE_DELAY: 600, // ms

  // 일반 트랜지션
  FAST: 150, // ms
  NORMAL: 300, // ms
  SLOW: 500, // ms
} as const;

/**
 * Dock 기본 설정
 */
export const DOCK_DEFAULTS = {
  PANEL_HEIGHT: 68,
  BASE_ITEM_SIZE: 50,
  MAGNIFICATION: 70,
  BACKGROUND_COLOR: "#060010",
  BACKGROUND_OPACITY: 100,
} as const;

/**
 * LocalStorage 키
 */
export const STORAGE_KEYS = {
  // Dock 설정
  DOCK_PANEL_HEIGHT: "dock_panelHeight",
  DOCK_BASE_ITEM_SIZE: "dock_baseItemSize",
  DOCK_MAGNIFICATION: "dock_magnification",
  DOCK_BACKGROUND_COLOR: "dock_backgroundColor",
  DOCK_BACKGROUND_OPACITY: "dock_backgroundOpacity",

  // 기타 설정
  THEME: "theme",
  LANGUAGE: "language",
} as const;

/**
 * 공통 색상 (Tailwind 외 커스텀 색상)
 */
export const COLORS = {
  PRIMARY: "#a855f7", // purple-500
  PRIMARY_DARK: "#7e22ce", // purple-700
  BACKGROUND: "#060010",
  BACKGROUND_LIGHT: "#0a0014",
} as const;

/**
 * Toast 설정
 */
export const TOAST = {
  DURATION: 4000, // ms
  POSITION: "bottom-center",
} as const;
