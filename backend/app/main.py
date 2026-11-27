"""
BLACKLEDGER — Main Application Server
=====================================
Entrypoint for the FastAPI REST Backend
"""

import os
import sys

# Ensure root directory is on PYTHONPATH
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
if ROOT_DIR not in sys.path:
    sys.path.insert(0, ROOT_DIR)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from dotenv import load_dotenv

load_dotenv()

from backend.app.routes.api import router as api_router
from backend.app.database.connection import db_manager
from backend.app.services.fraud_service import fraud_service

app = FastAPI(
    title="BLACKLEDGER API",
    description="Credit Card Fraud Detection & Financial Intelligence Platform API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS
origins = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["*"], # Permissive in dev for local network
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router)

# Mount Frontend Static Assets
DIST_DIR = os.path.join(ROOT_DIR, "frontend", "dist")
ASSETS_DIR = os.path.join(DIST_DIR, "assets")

if os.path.exists(ASSETS_DIR):
    app.mount("/assets", StaticFiles(directory=ASSETS_DIR), name="assets")

@app.on_event("startup")
def startup_event():
    print("=" * 70)
    print("  BLACKLEDGER FINANCIAL INTELLIGENCE PLATFORM — BACKEND ONLINE")
    print(f"  Database Mode: {db_manager.mode}")
    print(f"  Active Dataset: {fraud_service.active_dataset_name}")
    print(f"  Loaded Records: {len(fraud_service.current_dataframe) if fraud_service.current_dataframe is not None else 0}")
    print(f"  Frontend Dist Available: {os.path.exists(DIST_DIR)}")
    print("=" * 70)

# SPA fallback: serve frontend index.html for all non-API paths
@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    index_file = os.path.join(DIST_DIR, "index.html")
    file_path = os.path.join(DIST_DIR, full_path)
    if full_path and os.path.isfile(file_path):
        return FileResponse(file_path)
    if os.path.exists(index_file):
        return FileResponse(index_file)
    return {
        "status": "ONLINE",
        "platform": "BLACKLEDGER Financial Intelligence Platform",
        "interactive_docs": "/docs",
        "api_health": "/api/health"
    }

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "127.0.0.1")
    uvicorn.run("backend.app.main:app", host=host, port=port, reload=True)
