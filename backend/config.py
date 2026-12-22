# PhishGuard AI - Application Configuration

from pathlib import Path

# ==========================================
# Project Paths
# ==========================================

BASE_DIR = Path(__file__).resolve().parent.parent

MODELS_DIR = BASE_DIR / "models"

MODEL_PATH = MODELS_DIR / "phishing_model.joblib"

METADATA_PATH = MODELS_DIR / "model_metadata.json"


# ==========================================
# Application Information
# ==========================================

APP_NAME = "PhishGuard AI"

APP_VERSION = "1.0.0"

APP_DESCRIPTION = (
    "An AI-powered phishing URL detection system "
    "using Machine Learning and FastAPI."
)


# ==========================================
# API Configuration
# ==========================================

API_PREFIX = "/api"

HOST = "127.0.0.1"

PORT = 8000

DEBUG = True


# ==========================================
# Model Configuration
# ==========================================

MAX_URL_LENGTH = 4096

EXPECTED_FEATURES = 27


# ==========================================
# CORS Configuration
# ==========================================

ALLOWED_ORIGINS = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:5501",
    "http://127.0.0.1:5501",
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]