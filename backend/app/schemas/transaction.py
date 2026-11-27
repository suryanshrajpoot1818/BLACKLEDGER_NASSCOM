"""
Pydantic Schemas for Blackledger Transactions
"""

from pydantic import BaseModel, Field
from typing import Optional, List

class TransactionDetail(BaseModel):
    transaction_id: str
    card_id: str
    card_tier: Optional[str] = "STANDARD"
    transaction_time: str
    transaction_date: str
    transaction_time_only: str
    transaction_hour: int
    amount: float
    merchant_category: str
    actual_fraud: int
    actual_fraud_label: str
    outlier_flag: int
    outlier_score: float
    high_amount_flag: int
    velocity_flag: int
    rapid_high_value_flag: int
    fraud_flag: int
    flag_status: str
    fraud_reason: str
    detection_classification: str

class TransactionListResponse(BaseModel):
    total_count: int
    page: int
    page_size: int
    total_pages: int
    transactions: List[TransactionDetail]

class TransactionFilterParams(BaseModel):
    search: Optional[str] = None
    card_id: Optional[str] = None
    min_amount: Optional[float] = None
    max_amount: Optional[float] = None
    date_from: Optional[str] = None
    date_to: Optional[str] = None
    actual_fraud: Optional[int] = None # 0, 1, or None for all
    flag_status: Optional[int] = None # 0, 1, or None for all
    rule_type: Optional[str] = None # 'high_amount', 'velocity', 'rapid_high', 'outlier'
    sort_by: Optional[str] = "transaction_time"
    sort_order: Optional[str] = "desc" # 'asc' or 'desc'
    page: int = 1
    page_size: int = 25
