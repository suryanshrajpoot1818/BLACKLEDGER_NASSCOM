export interface Transaction {
  transaction_id: string;
  card_id: string;
  card_tier?: string;
  transaction_time: string;
  transaction_date: string;
  transaction_time_only: string;
  transaction_hour: number;
  amount: number;
  merchant_category: string;
  actual_fraud: number;
  actual_fraud_label: string;
  outlier_flag: number;
  outlier_score: number;
  high_amount_flag: number;
  velocity_flag: number;
  rapid_high_value_flag: number;
  fraud_flag: number;
  flag_status: string;
  fraud_reason: string;
  detection_classification: string;
}

export interface TransactionResponse {
  total_count: number;
  page: number;
  page_size: number;
  total_pages: number;
  transactions: Transaction[];
}

export interface ExecutiveKPIs {
  total_transactions: number;
  actual_fraud_count: number;
  flagged_transactions: number;
  legitimate_count: number;
  fraud_rate_pct: number;
  flag_rate_pct: number;
  precision: number;
  recall: number;
  f1_score: number;
  total_gross_amount: number;
  total_outliers: number;
  rule1_high_amount_triggers: number;
  rule2_velocity_triggers: number;
  rule3_rapid_high_triggers: number;
}

export interface ConfusionMatrixData {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface RuleComparisonData {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
  precision: number;
  recall: number;
  f1_score: number;
  false_positive_rate: number;
  specificity: number;
  sample_size: number;
}

export interface PerformanceReport {
  has_labels: boolean;
  total_dataset_records: number;
  labeled_records_evaluated: number;
  label_coverage_pct: number;
  combined_model: RuleComparisonData;
  rule_comparison: Record<string, RuleComparisonData>;
  confusion_matrix: ConfusionMatrixData;
}

export interface HourlyDistributionItem {
  hour: number;
  hour_label: string;
  total_transactions: number;
  actual_fraud: number;
  flagged_fraud: number;
  fraud_rate_pct: number;
}

export interface AmountBucketItem {
  bucket: string;
  total_count: number;
  fraud_count: number;
  flagged_count: number;
  avg_amount: number;
  fraud_pct: number;
}

export interface FraudPatterns {
  hourly_distribution: HourlyDistributionItem[];
  amount_distribution: AmountBucketItem[];
  rule_breakdown: {
    high_amount: number;
    velocity: number;
    rapid_high_value: number;
    outlier: number;
    multi_rule: number;
  };
  daily_trend: Array<{
    date: string;
    total_transactions: number;
    actual_fraud: number;
    flagged_fraud: number;
    gross_amount: number;
  }>;
}

export interface DataQualityReport {
  data_quality_score: number;
  status: string;
  before: Record<string, any>;
  after: Record<string, any>;
  rejected_count: number;
  metrics: {
    completeness_pct: number;
    validity_pct: number;
    uniqueness_pct: number;
    consistency_pct: number;
  };
}

export interface VelocityInsights {
  high_velocity_cards: Array<{
    card_id: string;
    max_rolling_count_2min: number;
    total_card_txns: number;
    flagged_count: number;
    total_spend: number;
  }>;
  max_velocity_detected: number;
  velocity_rule_threshold: number;
  velocity_window_seconds: number;
}
