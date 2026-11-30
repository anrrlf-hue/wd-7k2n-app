/** Stored customer result types only. */
export type PaidExtraAnswers = Record<string, string | number>;

export interface PaidDirection {
  title: string;
  detail: string;
}

export interface PaidFinanceResult {
  question: string;
  conclusion: string;
  reasons: string[];
  directions: PaidDirection[];
  firstAction: string;
  details: string[];
  /** 선택한 다른 고민도 함께 검토했다는 짧은 결과. 주 결론과 혼동하지 않는다. */
  concernSummary?: PaidDirection[];
  check30: {
    action: string;
    checkpoints: string[];
  };
}