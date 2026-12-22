
// PhishGuard AI - API Communication

(() => {
    "use strict";

    // ==========================================
    // API Configuration
    // ==========================================

    const API_BASE_URL =
        window.PHISHGUARD_API_BASE_URL ||
        "http://127.0.0.1:8000/api";


    // ==========================================
    // Generic API Request
    // ==========================================

    async function request(endpoint, options = {}) {

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 15000);

        try {

            const response = await fetch(
                `${API_BASE_URL}${endpoint}`,
                {
                    ...options,
                    signal: controller.signal
                }
            );

            const data = await response.json();

            if (!response.ok) {

                const message =
                    typeof data.detail === "string"
                        ? data.detail
                        : "Request validation failed.";

                throw new Error(message);
            }

            return data;

        } catch (error) {

            if (error.name === "AbortError") {
                throw new Error(
                    "Request timed out. Please try again."
                );
            }

            if (error instanceof TypeError) {
                throw new Error(
                    "Unable to connect to the PhishGuard AI backend."
                );
            }

            throw error;

        } finally {

            clearTimeout(timeout);

        }
    }


    // ==========================================
    // Health Check
    // ==========================================

    async function checkHealth() {

        return request("/health");

    }


    // ==========================================
    // URL Prediction
    // ==========================================

    async function predictURL(url) {

        return request("/predict", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({ url })

        });

    }


    // ==========================================
    // Model Information
    // ==========================================

    async function getModelInfo() {

        return request("/model-info");

    }


    // ==========================================
    // Export API Functions
    // ==========================================

    window.PhishGuardAPI = {

        checkHealth,
        predictURL,
        getModelInfo

    };

})();
