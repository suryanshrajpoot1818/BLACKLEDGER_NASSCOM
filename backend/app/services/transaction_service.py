"""
BLACKLEDGER — Transaction Explorer Service
==========================================
Manages multi-criteria filtering, sorting, pagination, CSV exports,
and transaction-level deep dive investigation data.
"""

import pandas as pd
import numpy as np
from typing import Dict, Any, List, Optional
import io
from backend.app.services.fraud_service import fraud_service
from backend.app.schemas.transaction import TransactionDetail, TransactionListResponse, TransactionFilterParams

class TransactionService:
    _instance = None

    @classmethod
    def get_instance(cls):
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def _get_active_df(self) -> Optional[pd.DataFrame]:
        return fraud_service.current_dataframe

    def filter_transactions(self, params: TransactionFilterParams) -> pd.DataFrame:
        df = self._get_active_df()
        if df is None or len(df) == 0:
            return pd.DataFrame()

        filtered = df.copy()
        amount_col = "Amount" if "Amount" in filtered.columns else ("amount" if "amount" in filtered.columns else "amount")
        label_col = "Class" if "Class" in filtered.columns else ("actual_fraud" if "actual_fraud" in filtered.columns else "actual_fraud")

        # 1. Search (transaction_id, card_id, merchant_category)
        if params.search:
            q = params.search.lower()
            mask = (
                filtered["transaction_id"].astype(str).str.lower().str.contains(q, na=False) |
                filtered["card_id"].astype(str).str.lower().str.contains(q, na=False) |
                (filtered["merchant_category"].astype(str).str.lower().str.contains(q, na=False) if "merchant_category" in filtered.columns else False)
            )
            filtered = filtered[mask]

        # 2. Card ID filter
        if params.card_id:
            filtered = filtered[filtered["card_id"].astype(str).str.lower() == params.card_id.lower()]

        # 3. Amount range
        if params.min_amount is not None:
            filtered = filtered[filtered[amount_col] >= params.min_amount]
        if params.max_amount is not None:
            filtered = filtered[filtered[amount_col] <= params.max_amount]

        # 4. Date range
        date_col = "transaction_date" if "transaction_date" in filtered.columns else None
        if date_col:
            if params.date_from:
                filtered = filtered[filtered[date_col] >= params.date_from]
            if params.date_to:
                filtered = filtered[filtered[date_col] <= params.date_to]

        # 5. Actual fraud status
        if params.actual_fraud is not None:
            filtered = filtered[filtered[label_col] == params.actual_fraud]

        # 6. Flagged status
        if params.flag_status is not None:
            filtered = filtered[filtered["fraud_flag"] == params.flag_status]

        # 7. Detection rule filter
        if params.rule_type:
            rule = params.rule_type.lower()
            if rule == "high_amount" and "high_amount_flag" in filtered.columns:
                filtered = filtered[filtered["high_amount_flag"] == 1]
            elif rule == "velocity" and "velocity_flag" in filtered.columns:
                filtered = filtered[filtered["velocity_flag"] == 1]
            elif rule == "rapid_high" and "rapid_high_value_flag" in filtered.columns:
                filtered = filtered[filtered["rapid_high_value_flag"] == 1]
            elif rule == "outlier" and "outlier_flag" in filtered.columns:
                filtered = filtered[filtered["outlier_flag"] == 1]

        # 8. Sorting
        sort_col = params.sort_by
        if sort_col in filtered.columns:
            ascending = (params.sort_order.lower() == "asc")
            filtered = filtered.sort_values(by=sort_col, ascending=ascending)
        elif sort_col == "amount" and amount_col in filtered.columns:
            ascending = (params.sort_order.lower() == "asc")
            filtered = filtered.sort_values(by=amount_col, ascending=ascending)

        return filtered

    def get_paginated_transactions(self, params: TransactionFilterParams) -> TransactionListResponse:
        filtered = self.filter_transactions(params)
        total_count = len(filtered)
        if total_count == 0:
            return TransactionListResponse(
                total_count=0,
                page=params.page,
                page_size=params.page_size,
                total_pages=0,
                transactions=[]
            )

        page = max(1, params.page)
        size = max(1, params.page_size)
        total_pages = int(np.ceil(total_count / size))
        start_idx = (page - 1) * size
        end_idx = start_idx + size

        page_df = filtered.iloc[start_idx:end_idx]
        tx_list = self._df_to_detail_list(page_df)

        return TransactionListResponse(
            total_count=total_count,
            page=page,
            page_size=size,
            total_pages=total_pages,
            transactions=tx_list
        )

    def get_transaction_detail(self, transaction_id: str) -> Optional[Dict[str, Any]]:
        df = self._get_active_df()
        if df is None:
            return None

        match = df[df["transaction_id"].astype(str) == str(transaction_id)]
        if match.empty:
            return None

        row = match.iloc[0]
        card_id = row.get("card_id", "CARD-UNASSIGNED")
        
        # Historical card activity for investigation panel
        card_history = []
        if card_id != "CARD-UNASSIGNED":
            card_txs = df[df["card_id"] == card_id].sort_values("transaction_timestamp", ascending=False).head(15)
            card_history = self._df_to_detail_list(card_txs)

        detail = self._row_to_detail(row)
        return {
            "transaction": detail,
            "card_history": card_history,
            "card_id": card_id,
            "total_card_transactions": int((df["card_id"] == card_id).sum()),
            "total_card_fraud_count": int(((df["card_id"] == card_id) & (df["fraud_flag"] == 1)).sum()),
        }

    def export_csv(self, params: TransactionFilterParams) -> str:
        filtered = self.filter_transactions(params)
        return filtered.to_csv(index=False)

    def _row_to_detail(self, row) -> TransactionDetail:
        amount_col = "Amount" if "Amount" in row else ("amount" if "amount" in row else "amount")
        label_col = "Class" if "Class" in row else ("actual_fraud" if "actual_fraud" in row else "actual_fraud")
        
        act = int(row.get(label_col, -1))
        flg = int(row.get("fraud_flag", 0))
        
        label_str = "Actual Fraud" if act == 1 else ("Actual Legitimate" if act == 0 else "Unlabelled")
        
        if act == 1 and flg == 1:
            classification = "True Positive (TP)"
        elif act == 0 and flg == 1:
            classification = "False Positive (FP)"
        elif act == 0 and flg == 0:
            classification = "True Negative (TN)"
        elif act == 1 and flg == 0:
            classification = "False Negative (FN)"
        else:
            classification = "Unlabelled"

        return TransactionDetail(
            transaction_id=str(row.get("transaction_id", "")),
            card_id=str(row.get("card_id", "CARD-UNASSIGNED")),
            card_tier=str(row.get("card_tier", "STANDARD")),
            transaction_time=str(row.get("transaction_timestamp", "")),
            transaction_date=str(row.get("transaction_date", "")),
            transaction_time_only=str(row.get("transaction_time_only", "")),
            transaction_hour=int(row.get("transaction_hour", 0)),
            amount=round(float(row.get(amount_col, 0.0)), 2),
            merchant_category=str(row.get("merchant_category", "retail")),
            actual_fraud=act,
            actual_fraud_label=label_str,
            outlier_flag=int(row.get("outlier_flag", 0)),
            outlier_score=round(float(row.get("outlier_score", 0.0)), 2),
            high_amount_flag=int(row.get("high_amount_flag", 0)),
            velocity_flag=int(row.get("velocity_flag", 0)),
            rapid_high_value_flag=int(row.get("rapid_high_value_flag", 0)),
            fraud_flag=flg,
            flag_status="Flagged" if flg == 1 else "Not Flagged",
            fraud_reason=str(row.get("fraud_reason", "Legitimate")),
            detection_classification=classification,
        )

    def _df_to_detail_list(self, df: pd.DataFrame) -> List[TransactionDetail]:
        return [self._row_to_detail(row) for _, row in df.iterrows()]

Tuple_DF = pd.DataFrame
transaction_service = TransactionService.get_instance()
