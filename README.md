# PhishGuard AI

**Think before you click.**

PhishGuard AI is a machine-learning-powered phishing URL detection system. It analyzes characteristics extracted from a submitted URL and uses a trained **Random Forest Classifier** to estimate whether the URL is legitimate or potentially phishing.

The project includes a browser-based interface, a FastAPI backend, a trained model, model metadata, and automated API tests.

## Features

- Scan a URL and receive a **Legitimate** or **Phishing** prediction.
- View phishing and legitimate probability estimates.
- View a risk score and risk level (Low, Elevated, Medium, or High).
- Inspect the URL features analyzed by the model.
- View model information and evaluation metrics through the API.
- Use the interface's scan history and theme controls.
- Access interactive API documentation through Swagger UI and ReDoc.

## Tech stack

| Area | Technologies |
|---|---|
| Machine learning | Python, scikit-learn, pandas, NumPy |
| Model persistence | Joblib |
| Backend API | FastAPI, Pydantic, Uvicorn |
| Frontend | HTML, CSS, JavaScript |
| Testing | pytest, HTTPX, FastAPI TestClient |

## Project structure

```text
PhishGuard AI/
├── assets/
│   └── logo.svg
├── backend/
│   ├── config.py
│   ├── feature_extractor.py
│   ├── main.py
│   ├── predictor.py
│   └── schemas.py
├── css/
│   ├── animations.css
│   ├── responsive.css
│   └── style.css
├── data/
│   └── dataset_phishing.csv
├── js/
│   ├── api.js
│   ├── history.js
│   ├── scanner.js
│   ├── script.js
│   └── theme.js
├── models/
│   ├── model_metadata.json
│   └── phishing_model.joblib
├── templates/
│   └── index.html
├── tests/
│   └── test_api.py
├── PhishGuard_AI_Final.ipynb
├── requirements.txt
└── README.md
```

## Getting started locally

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd "PhishGuard AI"
```

### 2. Create and activate a virtual environment

**Windows (PowerShell):**

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
```

**macOS / Linux:**

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### 4. Start the FastAPI backend

Run this command from the project root (the folder containing `backend/`):

```bash
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

The API will be available at:

- API root: `http://127.0.0.1:8000/`
- Health check: `http://127.0.0.1:8000/api/health`
- Swagger documentation: `http://127.0.0.1:8000/docs`
- ReDoc documentation: `http://127.0.0.1:8000/redoc`

### 5. Open the frontend

In a second terminal, from the project root, serve the project directory with a local static web server:

```bash
python -m http.server 5500
```

Then open:

```text
http://127.0.0.1:5500/templates/
```

The frontend currently points to the local API at `http://127.0.0.1:8000/api`. Keep the backend running while using the scanner locally.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | API welcome and status |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/predict` | Analyze a URL |
| `GET` | `/api/model-info` | Model details and evaluation metrics |
| `GET` | `/docs` | Swagger UI |
| `GET` | `/redoc` | ReDoc documentation |

### Example prediction request

```http
POST /api/predict
Content-Type: application/json

{
  "url": "https://example.com"
}
```

The prediction response includes the normalized URL, prediction, prediction code, phishing and legitimate probabilities, risk score, risk level, analyzed features, analysis time, model name/version, and timestamp.

## Model information

The included model is a **Random Forest Classifier** using 27 URL-based features. The metadata bundled with the project reports the following evaluation results:

| Metric | Value |
|---|---:|
| Accuracy | 86.34% |
| Precision | 83.47% |
| Recall | 87.83% |
| F1-score | 85.60% |
| ROC-AUC | 93.39% |

These are the metrics recorded in the project's model metadata. Results on new or real-world URLs may differ.

## Run the tests

From the project root, with the virtual environment activated:

```bash
pytest -v
```

## Deployment notes

The backend and frontend are currently configured for local development. Before deploying, update the API base URL in `js/api.js` from the local address to the public HTTPS URL of the deployed FastAPI backend:

```javascript
const API_BASE_URL = "https://YOUR-BACKEND-DOMAIN/api";
```

The FastAPI CORS allowlist in `backend/config.py` must also include the deployed frontend's origin. Configure the production host and port according to the hosting provider. The frontend should be hosted as a static site, while the FastAPI backend should be deployed as a Python web service.

The trained model file (`models/phishing_model.joblib`) is part of the application and must be present in the deployed backend. It is approximately 40 MB, so check the hosting provider's file-size and build limits.

## Important limitations

- Detection is based on URL characteristics; the system does not visit or inspect the website's page content.
- A prediction is an estimate, not a guarantee that a website is safe or malicious.
- False positives and false negatives are possible.
- Do not use the risk score as the sole basis for security decisions.

## Disclaimer

PhishGuard AI is an educational machine-learning project intended to demonstrate URL-based phishing detection. It is not a substitute for professional cybersecurity tools, browser protections, or security review. Avoid opening suspicious URLs just to test them.

## License

No license has been specified yet. Unless a license is added to this repository, the project is not automatically open source for reuse.
