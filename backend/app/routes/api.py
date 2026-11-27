"""
BLACKLEDGER API Router
======================
Exposes full RESTful endpoints for dashboard interactions, data exploration,
fraud engine tuning, and academic reporting.
"""

import os
import io
import pandas as pd
from fastapi import APIRouter, UploadFile, File, Form, Query, HTTPException, Response
from fastapi.responses import PlainTextResponse, StreamingResponse
from typing import Optional, Dict, Any

from backend.app.services.fraud_service import fraud_service
from backend.app.services.transaction_service import transaction_service
from backend.app.services.analytics_service import analytics_service
from backend.app.schemas.transaction import TransactionFilterParams, TransactionListResponse
from backend.app.schemas.analytics import ExecutiveKPISummary, FraudPatternsResponse, DataQualityResponse
from python.fraud_detection import FraudEngineConfig

router = APIRouter(prefix="/api")

@router.get("/health")
def health_check():
    from backend.app.database.connection import db_manager
    return {
        "status": "HEALTHY",
        "platform": "BLACKLEDGER Financial Intelligence",
        "database": db_manager.get_status(),
        "active_dataset": fraud_service.active_dataset_name,
        "total_records_loaded": len(fraud_service.current_dataframe) if fraud_service.current_dataframe is not None else 0
    }

@router.get("/dataset/summary")
def get_dataset_summary():
    return {
        "active_dataset_name": fraud_service.active_dataset_name,
        "total_records": len(fraud_service.current_dataframe) if fraud_service.current_dataframe is not None else 0,
        "summary": fraud_service.current_summary,
        "config": fraud_service.current_config.to_dict(),
    }

@router.post("/dataset/upload")
async def upload_dataset(file: UploadFile = File(...)):
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Invalid file format. Only CSV datasets are accepted.")
    
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV file: {str(e)}")

    if len(df) == 0:
        raise HTTPException(status_code=400, detail="Uploaded CSV contains 0 rows.")

    result = fraud_service.process_raw_dataset(df, dataset_name=file.filename)
    return result

@router.post("/analysis/clean")
def run_cleaning_pipeline():
    if fraud_service.current_dataframe is None:
        raise HTTPException(status_code=400, detail="No dataset loaded to clean.")
    return {
        "status": "SUCCESS",
        "data_quality_score": fraud_service.data_quality_summary.get("data_quality_score", 0.0),
        "audit": fraud_service.data_quality_summary
    }

@router.post("/fraud/detect")
def run_fraud_detection(
    high_amount_threshold: Optional[float] = Form(None),
    velocity_count: Optional[int] = Form(None),
    velocity_window_seconds: Optional[int] = Form(None),
    rapid_high_count: Optional[int] = Form(None),
    rapid_high_window_seconds: Optional[int] = Form(None),
    rapid_high_min_amount: Optional[float] = Form(None),
    iqr_multiplier: Optional[float] = Form(None),
):
    if fraud_service.current_dataframe is None:
        raise HTTPException(status_code=400, detail="No dataset currently loaded.")

    # Update config with provided parameters or preserve existing
    cfg = fraud_service.current_config
    if high_amount_threshold is not None:
        cfg.high_amount_threshold = high_amount_threshold
    if velocity_count is not None:
        cfg.velocity_count = velocity_count
    if velocity_window_seconds is not None:
        cfg.velocity_window_seconds = velocity_window_seconds
    if rapid_high_count is not None:
        cfg.rapid_high_count = rapid_high_count
    if rapid_high_window_seconds is not None:
        cfg.rapid_high_window_seconds = rapid_high_window_seconds
    if rapid_high_min_amount is not None:
        cfg.rapid_high_min_amount = rapid_high_min_amount
    if iqr_multiplier is not None:
        cfg.iqr_multiplier = iqr_multiplier

    result = fraud_service.process_raw_dataset(
        fraud_service.current_dataframe, 
        dataset_name=fraud_service.active_dataset_name, 
        config=cfg
    )
    return result

@router.get("/transactions", response_model=TransactionListResponse)
def get_transactions(
    search: Optional[str] = Query(None),
    card_id: Optional[str] = Query(None),
    min_amount: Optional[float] = Query(None),
    max_amount: Optional[float] = Query(None),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    actual_fraud: Optional[int] = Query(None),
    flag_status: Optional[int] = Query(None),
    rule_type: Optional[str] = Query(None),
    sort_by: Optional[str] = Query("transaction_time"),
    sort_order: Optional[str] = Query("desc"),
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=200),
):
    params = TransactionFilterParams(
        search=search,
        card_id=card_id,
        min_amount=min_amount,
        max_amount=max_amount,
        date_from=date_from,
        date_to=date_to,
        actual_fraud=actual_fraud,
        flag_status=flag_status,
        rule_type=rule_type,
        sort_by=sort_by,
        sort_order=sort_order,
        page=page,
        page_size=page_size
    )
    return transaction_service.get_paginated_transactions(params)

@router.get("/transactions/{transaction_id}")
def get_transaction_detail(transaction_id: str):
    detail = transaction_service.get_transaction_detail(transaction_id)
    if not detail:
        raise HTTPException(status_code=404, detail=f"Transaction '{transaction_id}' not found.")
    return detail

@router.get("/fraud/summary", response_model=ExecutiveKPISummary)
def get_fraud_summary():
    return fraud_service.get_summary_kpis()

@router.get("/fraud/performance")
def get_fraud_performance():
    return fraud_service.get_performance_report()

@router.get("/fraud/patterns")
def get_fraud_patterns():
    return analytics_service.get_fraud_patterns()

@router.get("/fraud/velocity")
def get_velocity_insights():
    return analytics_service.get_velocity_insights()

@router.get("/data-quality")
def get_data_quality():
    summary = fraud_service.data_quality_summary
    return {
        "data_quality_score": summary.get("data_quality_score", 0.0),
        "status": "PASSED" if summary.get("data_quality_score", 0.0) >= 85.0 else "WARNING",
        "before": summary.get("before", {}),
        "after": summary.get("after", {}),
        "rejected_count": summary.get("rejected_count", 0),
        "metrics": summary.get("metrics", {}),
    }

@router.get("/reports/export")
def export_filtered_csv(
    search: Optional[str] = Query(None),
    card_id: Optional[str] = Query(None),
    min_amount: Optional[float] = Query(None),
    max_amount: Optional[float] = Query(None),
    actual_fraud: Optional[int] = Query(None),
    flag_status: Optional[int] = Query(None),
    rule_type: Optional[str] = Query(None),
):
    params = TransactionFilterParams(
        search=search,
        card_id=card_id,
        min_amount=min_amount,
        max_amount=max_amount,
        actual_fraud=actual_fraud,
        flag_status=flag_status,
        rule_type=rule_type,
        page=1,
        page_size=1000000
    )
    csv_data = transaction_service.export_csv(params)
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=blackledger_transactions.csv"}
    )

@router.get("/reports/data-quality-markdown", response_class=PlainTextResponse)
def get_data_quality_report_markdown():
    from python.data_quality import generate_data_quality_report
    return generate_data_quality_report(fraud_service.data_quality_summary)
