# PhishGuard AI - Automated API Testing

import pytest

from fastapi.testclient import TestClient

from backend.main import app
from backend.config import EXPECTED_FEATURES


client = TestClient(app)


# ==========================================
# General Endpoint Tests
# ==========================================

def test_home():

    response = client.get("/")

    assert response.status_code == 200
    assert response.json()["application"] == "PhishGuard AI"


def test_health_check():

    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json()["status"] == "healthy"
    assert response.json()["model_loaded"] is True


# ==========================================
# Model Information Tests
# ==========================================

def test_model_information():

    response = client.get("/api/model-info")

    assert response.status_code == 200

    data = response.json()

    assert data["model_name"] == "Random Forest Classifier"
    assert data["number_of_features"] == EXPECTED_FEATURES
    assert "performance_metrics" in data
    assert "dataset_information" in data


def test_model_performance():

    response = client.get("/api/model-info")

    assert response.status_code == 200

    metrics = response.json()["performance_metrics"]

    for metric in [
        "accuracy",
        "precision",
        "recall",
        "f1_score",
        "roc_auc"
    ]:

        assert 0 <= metrics[metric] <= 1


# ==========================================
# Valid URL Prediction Tests
# ==========================================

@pytest.mark.parametrize("url", [

    "https://www.google.com",
    "https://github.com",
    "www.wikipedia.org",
    "http://secure-login.example.invalid/verify",
    "http://192.0.2.1/login"

])
def test_valid_url_prediction(url):

    response = client.post(
        "/api/predict",
        json={"url": url}
    )

    assert response.status_code == 200

    data = response.json()

    assert data["prediction"] in ["Legitimate", "Phishing"]

    assert data["prediction_code"] in [0, 1]

    assert 0 <= data["risk_score"] <= 100

    assert data["features_analyzed"] == EXPECTED_FEATURES

    assert len(data["features"]) == EXPECTED_FEATURES

    assert data["risk_level"] in [
        "Low", "Elevated", "Medium", "High"
    ]

    assert data["analysis_time_ms"] >= 0


# ==========================================
# Probability Validation Test
# ==========================================

def test_prediction_probabilities():

    response = client.post(
        "/api/predict",
        json={"url": "https://www.google.com"}
    )

    assert response.status_code == 200

    data = response.json()

    phishing = data["phishing_probability"]
    legitimate = data["legitimate_probability"]

    assert 0 <= phishing <= 100
    assert 0 <= legitimate <= 100

    assert phishing + legitimate == pytest.approx(
        100, abs=0.02
    )

    assert data["risk_score"] == phishing


# ==========================================
# URL Normalization Test
# ==========================================

def test_url_normalization():

    response = client.post(
        "/api/predict",
        json={"url": "www.google.com"}
    )

    assert response.status_code == 200

    assert response.json()["url"] == "https://www.google.com"


# ==========================================
# Invalid URL Tests
# ==========================================

@pytest.mark.parametrize("url", [

    "not a valid url",
    "ftp://example.com",
    "https://",
    "https://user:password@example.com",
    "https://example.com:99999"

])
def test_invalid_url(url):

    response = client.post(
        "/api/predict",
        json={"url": url}
    )

    assert response.status_code == 400


# ==========================================
# Request Validation Tests
# ==========================================

@pytest.mark.parametrize("payload", [

    {"url": ""},
    {"url": "   "},
    {"url": None},
    {"url": 12345},
    {},
    {"url": "a" * 4097}

])
def test_invalid_request(payload):

    response = client.post(
        "/api/predict",
        json=payload
    )

    assert response.status_code == 422


# ==========================================
# API Documentation Tests
# ==========================================

def test_swagger_documentation():

    response = client.get("/docs")

    assert response.status_code == 200


def test_redoc_documentation():

    response = client.get("/redoc")

    assert response.status_code == 200


def test_openapi_schema():

    response = client.get("/openapi.json")

    assert response.status_code == 200

    assert "/api/predict" in response.json()["paths"]