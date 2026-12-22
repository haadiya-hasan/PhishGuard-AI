# PhishGuard AI - API Schemas

from pydantic import BaseModel, Field, field_validator
from typing import Dict, List, Literal, Any

from backend.config import MAX_URL_LENGTH


# ==========================================
# Prediction Request Schema
# ==========================================

class PredictionRequest(BaseModel):

    url: str = Field(
        ...,
        min_length=1,
        max_length=MAX_URL_LENGTH,
        description="Website URL to analyze",
        examples=["https://www.google.com"]
    )

    @field_validator("url", mode="before")
    @classmethod
    def validate_url(cls, value):

        if not isinstance(value, str):
            raise ValueError("URL must be a string.")

        value = value.strip()

        if not value:
            raise ValueError("URL cannot be empty.")

        return value


# ==========================================
# Prediction Response Schema
# ==========================================

class PredictionResponse(BaseModel):

    url: str

    prediction: Literal["Legitimate", "Phishing"]

    prediction_code: Literal[0, 1]

    phishing_probability: float = Field(ge=0, le=100)

    legitimate_probability: float = Field(ge=0, le=100)

    risk_score: float = Field(ge=0, le=100)

    risk_level: Literal["Low", "Elevated", "Medium", "High"]

    features_analyzed: int

    features: Dict[str, int | float]

    analysis_time_ms: float = Field(ge=0)

    model_name: str

    model_version: str

    timestamp: str


# ==========================================
# Model Performance Schema
# ==========================================

class PerformanceMetrics(BaseModel):

    accuracy: float = Field(ge=0, le=1)

    precision: float = Field(ge=0, le=1)

    recall: float = Field(ge=0, le=1)

    f1_score: float = Field(ge=0, le=1)

    roc_auc: float = Field(ge=0, le=1)


# ==========================================
# Dataset Information Schema
# ==========================================

class DatasetInformation(BaseModel):

    dataset_name: str

    total_samples: int

    training_samples: int

    testing_samples: int


# ==========================================
# Model Information Schema
# ==========================================

class ModelInfoResponse(BaseModel):

    project_name: str

    model_name: str

    model_version: str

    model_type: str

    number_of_features: int

    hyperparameters: Dict[str, Any]

    dataset_information: DatasetInformation

    performance_metrics: PerformanceMetrics

    limitations: List[str]


# ==========================================
# Health Check Schema
# ==========================================

class HealthResponse(BaseModel):

    status: str

    application: str

    version: str

    model_loaded: bool


# ==========================================
# Error Response Schema
# ==========================================

class ErrorResponse(BaseModel):

    detail: str