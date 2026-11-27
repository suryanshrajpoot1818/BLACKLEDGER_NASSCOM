"""
Pydantic Schemas for Analytics, KPIs, and Performance Evaluation
"""

from pydantic import BaseModel
from typing import Dict, Any, List, Optional

class ExecutiveKPISummary(BaseModel):
    total_transactions: int
    actual_fraud_count: int
    flagged_transactions: int
    legitimate_count: int
    fraud_rate_pct: float
    flag_rate_pct: float
    precision: float
    recall: float
    f1_score: float
    total_gross_amount: float
    total_outliers: int
    rule1_high_amount_triggers: int
    rule2_velocity_triggers: int
    rule3_rapid_high_triggers: int

class ConfusionMatrix(BaseModel):
    tp: int
    fp: int
    tn: int
    fn: int

class RuleMetric(BaseModel):
    tp: int
    fp: int
    tn: int
    fn: int
    precision: float
    recall: float
    f1_score: float
    false_positive_rate: float
    specificity: float
    sample_size: int

class PerformanceReport(BaseModel):
    has_labels: bool
    total_dataset_records: int
    labeled_records_evaluated: int
    label_coverage_pct: float
    combined_model: RuleMetric
    rule_comparison: Dict[str, RuleMetric]
    confusion_matrix: ConfusionMatrix

class HourlyDistribution(BaseModel):
    hour: int
    total_transactions: int
    actual_fraud: int
    flagged_fraud: int
    fraud_rate_pct: float

class AmountBucketDistribution(BaseModel):
    bucket: str
    total_count: int
    fraud_count: int
    flagged_count: int
    avg_amount: float

class FraudPatternsResponse(BaseModel):
    hourly_distribution: List[HourlyDistribution]
    amount_distribution: List[AmountBucketDistribution]
    rule_breakdown: Dict[str, int]
    daily_trend: List[Dict[str, Any]]

class DataQualityResponse(BaseModel):
    data_quality_score: float
    status: str
    before: Dict[str, Any]
    after: Dict[str, Any]
    rejected_count: int
    metrics: Dict[str, float]
