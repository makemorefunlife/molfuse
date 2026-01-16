export interface WorkflowStage {
  id: number;
  name: string;
  role: string;
  benchmarking: string[];
}

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 1,
    name: "분석",
    role: "데이터 분석가",
    benchmarking: [
      "시장 트렌드 분석",
      "경쟁사 벤치마킹",
      "고객 행동 패턴 분석",
    ],
  },
  {
    id: 2,
    name: "전략",
    role: "마케팅 전략가",
    benchmarking: [
      "타겟 고객 정의",
      "포지셔닝 전략",
      "메시지 개발",
    ],
  },
  {
    id: 3,
    name: "실행",
    role: "캠페인 매니저",
    benchmarking: [
      "채널 선택",
      "콘텐츠 제작",
      "배포 일정 관리",
    ],
  },
  {
    id: 4,
    name: "최적화",
    role: "성과 분석가",
    benchmarking: [
      "성과 측정",
      "A/B 테스트",
      "개선안 도출",
    ],
  },
];

