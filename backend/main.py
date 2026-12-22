
# PhishGuard AI - FastAPI Backend

import os

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.config import (
    APP_NAME,
    APP_VERSION,
    APP_DESCRIPTION,
    API_PREFIX,
    ALLOWED_ORIGINS
)

from backend.predictor import (
    predict_url,
    get_model_info
)

from backend.schemas import (
    PredictionRequest,
    PredictionResponse,
    ModelInfoResponse,
    HealthResponse,
    ErrorResponse
)


# ==========================================
# Initialize FastAPI Application
# ==========================================

app = FastAPI(
    title=APP_NAME,
    description=APP_DESCRIPTION,
    version=APP_VERSION,
    debug=os.getenv("DEBUG", "false").lower() == "true",
    docs_url="/docs",
    redoc_url="/redoc"
)


# ==========================================
# Configure CORS Middleware
# ==========================================

# Add your deployed frontend URL through
# the FRONTEND_URL environment variable on Render.

frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = ALLOWED_ORIGINS.copy()

if frontend_url:
    allowed_origins.extend(
        origin.strip()
        for origin in frontend_url.split(",")
        if origin.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================
# Root Endpoint
# ==========================================

@app.get("/", tags=["General"])
def home():

    return {
        "application": APP_NAME,
        "version": APP_VERSION,
        "message": "Welcome to the PhishGuard AI API",
        "status": "Online",
        "documentation": "/docs"
    }


# ==========================================
# Health Check Endpoint
# ==========================================

@app.get(
    f"{API_PREFIX}/health",
    response_model=HealthResponse,
    tags=["General"]
)
def health_check():

    return {
        "status": "healthy",
        "application": APP_NAME,
        "version": APP_VERSION,
        "model_loaded": True
    }


# ==========================================
# Phishing Prediction Endpoint
# ==========================================

@app.post(
    f"{API_PREFIX}/predict",
    response_model=PredictionResponse,
    responses={
        400: {"model": ErrorResponse},
        500: {"model": ErrorResponse}
    },
    tags=["Prediction"]
)
def predict(request: PredictionRequest):

    try:

        result = predict_url(request.url)

        return result

    except ValueError:

        raise HTTPException(
            status_code=400,
            detail="Invalid URL. Please enter a valid HTTP or HTTPS URL."
        )

    except Exception:

        raise HTTPException(
            status_code=500,
            detail="An internal error occurred during URL analysis."
        )


# ==========================================
# Model Information Endpoint
# ==========================================

@app.get(
    f"{API_PREFIX}/model-info",
    response_model=ModelInfoResponse,
    tags=["Model Information"]
)
def model_information():

    return get_model_info()
