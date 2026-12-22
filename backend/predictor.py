# PhishGuard AI - Prediction Engine

import json
import time
import joblib
import pandas as pd

from datetime import datetime, timezone

from backend.config import (
    MODEL_PATH,
    METADATA_PATH,
    EXPECTED_FEATURES
)

from backend.feature_extractor import (
    normalize_url,
    extract_url_features
)


# ==========================================
# Load Model and Metadata
# ==========================================

if not MODEL_PATH.exists():
    raise FileNotFoundError("Trained model not found.")

if not METADATA_PATH.exists():
    raise FileNotFoundError("Model metadata not found.")

model = joblib.load(MODEL_PATH)

with open(METADATA_PATH, "r", encoding="utf-8") as file:
    metadata = json.load(file)


# ==========================================
# Model Configuration
# ==========================================

FEATURE_NAMES = metadata["feature_names"]

CLASS_LABELS = metadata["class_labels"]

MODEL_NAME = metadata["model_name"]

MODEL_VERSION = metadata["model_version"]


# ==========================================
# Verify Model Compatibility
# ==========================================

if len(FEATURE_NAMES) != EXPECTED_FEATURES:
    raise ValueError("Incorrect number of metadata features.")

if model.n_features_in_ != EXPECTED_FEATURES:
    raise ValueError("Model feature count mismatch.")

if list(model.feature_names_in_) != FEATURE_NAMES:
    raise ValueError("Model feature order mismatch.")

if set(model.classes_) != {0, 1}:
    raise ValueError("Unexpected model classes.")


# ==========================================
# URL Prediction Function
# ==========================================

def predict_url(url):

    start_time = time.perf_counter()

    # Normalize and validate URL

    normalized_url = normalize_url(url)

    if normalized_url is None:
        raise ValueError("Invalid URL")

    # Extract URL features

    features = extract_url_features(normalized_url)

    # Convert features into a DataFrame

    input_df = pd.DataFrame([features])

    # Maintain the original feature order

    input_df = input_df[FEATURE_NAMES]

    # Generate model prediction

    prediction = int(model.predict(input_df)[0])

    # Generate probability scores

    probabilities = model.predict_proba(input_df)[0]

    probability_map = dict(
        zip(model.classes_, probabilities)
    )

    phishing_probability = float(probability_map[1])

    legitimate_probability = float(probability_map[0])

    # Calculate model risk score

    risk_score = round(phishing_probability * 100, 2)

    # Determine risk level

    if risk_score >= 75:
        risk_level = "High"

    elif risk_score >= 50:
        risk_level = "Medium"

    elif risk_score >= 25:
        risk_level = "Elevated"

    else:
        risk_level = "Low"

    # Calculate prediction time

    analysis_time = round(
        (time.perf_counter() - start_time) * 1000,
        2
    )

    # Return structured prediction results

    return {

        "url": normalized_url,

        "prediction": CLASS_LABELS[str(prediction)],

        "prediction_code": prediction,

        "phishing_probability": round(
            phishing_probability * 100, 2
        ),

        "legitimate_probability": round(
            legitimate_probability * 100, 2
        ),

        "risk_score": risk_score,

        "risk_level": risk_level,

        "features_analyzed": len(features),

        "features": features,

        "analysis_time_ms": analysis_time,

        "model_name": MODEL_NAME,

        "model_version": MODEL_VERSION,

        "timestamp": datetime.now(
            timezone.utc
        ).isoformat()

    }


# ==========================================
# Model Information Function
# ==========================================

def get_model_info():

    return {

        "project_name": metadata["project_name"],

        "model_name": MODEL_NAME,

        "model_version": MODEL_VERSION,

        "model_type": metadata["model_type"],

        "number_of_features": EXPECTED_FEATURES,

        "hyperparameters": metadata["hyperparameters"],

        "dataset_information": metadata["dataset_information"],

        "performance_metrics": metadata["performance_metrics"],

        "limitations": metadata["limitations"]

    }