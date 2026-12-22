
 // =========================================================
 // PHISHGUARD AI
 // Machine Learning URL Scanner
 // =========================================================

(() => {

    "use strict";

    document.addEventListener("DOMContentLoaded", () => {

        // =================================================
        // 01. DOM ELEMENTS
        // =================================================

        const $ = id => document.getElementById(id);

        const scannerForm = $("scannerForm");
        const urlInput = $("urlInput");
        const scanButton = $("scanButton");
        const inputError = $("inputError");

        const scanLoader = $("scanLoader");
        const scanStatus = $("scanStatus");
        const scanProgress = $("scanProgress");
        const progressText = $("progressText");

        const resultsSection = $("resultsSection");
        const newScanButton = $("newScanButton");

        let isScanning = false;
        let gaugeAnimation = 0;

        if (!scannerForm || !urlInput || !scanButton) {
            return;
        }


        // =================================================
        // 02. UTILITY FUNCTIONS
        // =================================================

        function setText(id, value) {

            const element = $(id);

            if (element) {
                element.textContent = value;
            }
        }

        function setHidden(id, hidden) {

            const element = $(id);

            if (element) {
                element.hidden = hidden;
            }
        }

        function showToast(message, type = "info") {

            window.PhishGuard?.showToast?.(message, type);
        }

        function refreshIcons() {

            window.PhishGuard?.refreshIcons?.();
        }

        function delay(ms) {

            return new Promise(resolve => setTimeout(resolve, ms));
        }

        function scrollToElement(element) {

            if (!element) return;

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            element.scrollIntoView({
                behavior: reducedMotion ? "instant" : "smooth",
                block: "start"
            });
        }


        // =================================================
        // 03. URL VALIDATION
        // =================================================

        function validateURL(input) {

            const rawURL = input.trim();

            if (!rawURL) {
                throw new Error("Please enter a website URL.");
            }

            if (rawURL.length > 4096) {
                throw new Error("The URL is too long.");
            }

            if (/\s/.test(rawURL)) {
                throw new Error("A URL cannot contain spaces.");
            }

            let value = rawURL;

            if (!/^[a-z][a-z0-9+.-]*:/i.test(value)) {
                value = "https://" + value;
            }

            let parsedURL;

            try {
                parsedURL = new URL(value);
            } catch {
                throw new Error("Please enter a valid website URL.");
            }

            if (!["http:", "https:"].includes(parsedURL.protocol)) {
                throw new Error(
                    "Only HTTP and HTTPS URLs are supported."
                );
            }

            if (!parsedURL.hostname) {
                throw new Error("Please enter a valid hostname.");
            }

            if (parsedURL.username || parsedURL.password) {
                throw new Error(
                    "Remove embedded credentials from the URL."
                );
            }

            return rawURL;
        }


        // =================================================
        // 04. INPUT ERROR HANDLING
        // =================================================

        function showInputError(message) {

            if (inputError) {
                inputError.textContent = message;
                inputError.hidden = false;
            }

            urlInput.setAttribute("aria-invalid", "true");

            const wrapper = urlInput.closest(".input-wrapper");

            if (wrapper) {

                wrapper.classList.add("invalid");
                wrapper.classList.remove("shake");

                void wrapper.offsetWidth;

                wrapper.classList.add("shake");
            }

            urlInput.focus();

            showToast(message, "error");
        }

        function clearInputError() {

            if (inputError) {

                inputError.hidden = true;
                inputError.textContent = "";
            }

            urlInput.removeAttribute("aria-invalid");

            urlInput.closest(".input-wrapper")
                ?.classList.remove("invalid", "shake");
        }


        // =================================================
        // 05. BACKEND COMMUNICATION
        // =================================================

        async function analyzeURL(url) {

            if (!window.PhishGuardAPI) {

                throw new Error(
                    "API module not loaded. Check api.js in index.html."
                );
            }

            const response =
                await window.PhishGuardAPI.predictURL(url);

            const parsedURL = new URL(response.url);

            const verdict = determineVerdict(response);

            return {

                // Display only the hostname for privacy.
                url: parsedURL.hostname,

                hostname: parsedURL.hostname,

                prediction: response.prediction,

                predictionCode: response.prediction_code,

                phishingProbability:
                    response.phishing_probability,

                legitimateProbability:
                    response.legitimate_probability,

                riskScore: response.risk_score,

                riskLevel: response.risk_level,

                features: response.features,

                featuresAnalyzed:
                    response.features_analyzed,

                analysisTime: response.analysis_time_ms,

                model: response.model_name,

                modelVersion: response.model_version,

                timestamp: response.timestamp,

                verdict,

                mode: "ml"
            };
        }


        // =================================================
        // 06. MACHINE LEARNING VERDICT
        // =================================================

        function determineVerdict(response) {

            if (response.prediction_code === 1) {

                return {

                    title: "Phishing Detected",

                    status: "phishing",

                    cssClass: "danger",

                    icon: "shield-alert",

                    description:
                        `The model predicts phishing with a ` +
                        `${response.phishing_probability.toFixed(2)}% ` +
                        `phishing probability estimate.`
                };
            }

            if (response.risk_score >= 25) {

                return {

                    title: "Predicted Legitimate — Use Caution",

                    status: "legitimate",

                    cssClass: "warning",

                    icon: "triangle-alert",

                    description:
                        `The model predicts legitimate, but estimates ` +
                        `a ${response.phishing_probability.toFixed(2)}% ` +
                        `phishing probability. Verify independently.`
                };
            }

            return {

                title: "Predicted Legitimate",

                status: "legitimate",

                cssClass: "safe",

                icon: "shield-check",

                description:
                    `The model estimates a ` +
                    `${response.legitimate_probability.toFixed(2)}% ` +
                    `legitimate probability. This does not guarantee safety.`
            };
        }


        // =================================================
        // 07. FEATURE DISPLAY NAMES
        // =================================================

        const featureNames = {

            length_url: "URL Length",
            length_hostname: "Hostname Length",
            length_path: "Path Length",
            ip: "IP Address Presence",

            nb_dots: "Number of Dots",
            nb_hyphens: "Number of Hyphens",
            nb_at: "Number of @ Symbols",
            nb_qm: "Number of Question Marks",
            nb_and: "Number of Ampersands",
            nb_eq: "Number of Equal Signs",
            nb_underscore: "Number of Underscores",
            nb_percent: "Number of Percent Symbols",
            nb_slash: "Number of Slashes",
            nb_colon: "Number of Colons",
            nb_comma: "Number of Commas",
            nb_semicolumn: "Number of Semicolons",
            nb_dollar: "Number of Dollar Signs",
            nb_space: "Number of Spaces",
            nb_www: "WWW Presence",

            has_https: "HTTPS Presence",
            punycode: "Punycode Presence",
            port: "Explicit Port Presence",

            ratio_digits_url: "URL Digit Ratio",
            ratio_digits_host: "Hostname Digit Ratio",

            nb_hostname_dots: "Hostname Dots",
            length_query: "Query Length",
            has_fragment: "Fragment Presence"
        };


        // =================================================
        // 08. FEATURE VALUE FORMATTING
        // =================================================

        function formatFeatureValue(key, value) {

            const binaryFeatures = [

                "ip",
                "nb_www",
                "has_https",
                "punycode",
                "port",
                "has_fragment"
            ];

            if (binaryFeatures.includes(key)) {

                return value ? "Yes" : "No";
            }

            if (key.startsWith("ratio_")) {

                return `${(value * 100).toFixed(2)}%`;
            }

            if (key.startsWith("length_")) {

                return `${value} characters`;
            }

            return String(value);
        }


        // =================================================
        // 09. FEATURE DESCRIPTIONS
        // =================================================

        function getFeatureDescription(key) {

            const descriptions = {

                length_url:
                    "Total number of characters in the URL.",

                length_hostname:
                    "Length of the website hostname.",

                length_path:
                    "Number of characters in the URL path.",

                ip:
                    "Whether an IP address is used as the hostname.",

                has_https:
                    "Whether the URL uses HTTPS. HTTPS alone does not guarantee safety.",

                punycode:
                    "Whether the hostname contains Punycode encoding.",

                port:
                    "Whether an explicit port number is present.",

                nb_www:
                    "Whether the hostname starts with www.",

                ratio_digits_url:
                    "Proportion of numerical characters in the URL.",

                ratio_digits_host:
                    "Proportion of numerical characters in the hostname.",

                length_query:
                    "Length of the URL query string.",

                has_fragment:
                    "Whether the URL contains a nonempty fragment.",

                nb_hostname_dots:
                    "Number of dots in the hostname."
            };

            return descriptions[key] ||
                "Character frequency used as a model input.";
        }


        // =================================================
        // 10. SCANNER PROGRESS ANIMATION
        // =================================================

        function updateProgress(percent, message) {

            if (scanProgress) {

                scanProgress.style.width = `${percent}%`;
            }

            if (progressText) {

                progressText.textContent = `${percent}%`;
            }

            if (scanStatus) {

                scanStatus.textContent = message;
            }
        }

        async function runScanAnimation() {

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            const stages = [

                {
                    progress: 80,
                    message: "Prediction received..."
                },

                {
                    progress: 90,
                    message: "Formatting extracted features..."
                },

                {
                    progress: 100,
                    message: "Preparing analysis report..."
                }
            ];

            for (const stage of stages) {

                updateProgress(
                    stage.progress,
                    stage.message
                );

                await delay(reducedMotion ? 20 : 300);
            }
        }


        // =================================================
        // 11. VERDICT CARD
        // =================================================

        function renderVerdict(result) {

            const verdictCard =
                document.querySelector(".verdict-card");

            const verdictIcon = $("verdictIcon");

            const classes = [

                "safe",
                "warning",
                "danger",
                "legitimate",
                "phishing"
            ];

            if (verdictCard) {

                verdictCard.classList.remove(...classes);

                verdictCard.classList.add(
                    result.verdict.cssClass
                );
            }

            if (verdictIcon) {

                verdictIcon.classList.remove(...classes);

                verdictIcon.classList.add(
                    result.verdict.cssClass
                );

                const icon = document.createElement("i");

                icon.setAttribute(
                    "data-lucide",
                    result.verdict.icon
                );

                verdictIcon.replaceChildren(icon);
            }

            setText(
                "verdictTitle",
                result.verdict.title
            );

            setText(
                "verdictDescription",
                result.verdict.description
            );

            setText("analyzedUrl", result.url);

            setText(
                "scanTimestamp",
                new Date(result.timestamp).toLocaleString()
            );
        }


        // =================================================
        // 12. ANIMATED RISK GAUGE
        // =================================================

        function renderRiskGauge(result) {

            const gaugeFill = $("gaugeFill");
            const riskScore = $("riskScore");

            const score = result.riskScore;

            const animationId = ++gaugeAnimation;

            if (gaugeFill) {

                gaugeFill.classList.remove(
                    "safe",
                    "warning",
                    "danger"
                );

                gaugeFill.classList.add(
                    result.verdict.cssClass
                );

                gaugeFill.setAttribute(
                    "stroke-dasharray",
                    "0 100"
                );

                requestAnimationFrame(() => {

                    requestAnimationFrame(() => {

                        if (animationId !== gaugeAnimation) {
                            return;
                        }

                        gaugeFill.setAttribute(
                            "stroke-dasharray",
                            `${score} 100`
                        );
                    });
                });
            }

            if (!riskScore) return;

            const reducedMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            if (reducedMotion) {

                riskScore.textContent =
                    `${score.toFixed(2)}%`;

                return;
            }

            const duration = 1000;

            const startTime = performance.now();

            function animate(currentTime) {

                if (
                    resultsSection?.hidden ||
                    animationId !== gaugeAnimation
                ) {
                    return;
                }

                const progress = Math.min(
                    (currentTime - startTime) / duration,
                    1
                );

                const easedProgress =
                    1 - Math.pow(1 - progress, 3);

                const currentScore =
                    score * easedProgress;

                riskScore.textContent =
                    `${currentScore.toFixed(2)}%`;

                if (progress < 1) {

                    requestAnimationFrame(animate);
                }
            }

            requestAnimationFrame(animate);
        }


        // =================================================
        // 13. ANALYSIS SUMMARY
        // =================================================

        function renderSummary(result) {

            setText(
                "featuresAnalyzed",
                result.featuresAnalyzed
            );

            // The model does not classify individual
            // features as suspicious.

            setText("suspiciousCount", "N/A");

            setText(
                "analysisTime",
                `${result.analysisTime.toFixed(2)} ms`
            );

            setText(
                "activeModel",
                result.model
            );
        }


        // =================================================
        // 14. FEATURE ANALYSIS TABLE
        // =================================================

        function renderFeatureTable(features) {

            const tableBody = $("featureTableBody");

            if (!tableBody) return;

            tableBody.replaceChildren();

            Object.entries(features).forEach(([key, value]) => {

                const row = document.createElement("tr");

                const nameCell =
                    document.createElement("td");

                nameCell.textContent =
                    featureNames[key] || key;

                const valueCell =
                    document.createElement("td");

                valueCell.textContent =
                    formatFeatureValue(key, value);

                const assessmentCell =
                    document.createElement("td");

                const badge =
                    document.createElement("span");

                badge.className = "assessment-badge";

                badge.textContent = "Analyzed";

                assessmentCell.appendChild(badge);

                const explanationCell =
                    document.createElement("td");

                explanationCell.textContent =
                    getFeatureDescription(key);

                row.append(
                    nameCell,
                    valueCell,
                    assessmentCell,
                    explanationCell
                );

                tableBody.appendChild(row);
            });
        }


        // =================================================
        // 15. SECURITY RECOMMENDATIONS
        // =================================================

        function renderRecommendations(result) {

            const recommendationList =
                $("recommendationList");

            if (!recommendationList) return;

            recommendationList.replaceChildren();

            let recommendations = [];

            if (result.predictionCode === 1) {

                recommendations = [

                    "Avoid opening this URL until independently verified.",

                    "Do not enter passwords or banking information.",

                    "Access the organization through its official website.",

                    "Report suspicious messages to the relevant security team."
                ];

            } else if (result.riskScore >= 25) {

                recommendations = [

                    "Verify the domain name carefully.",

                    "Confirm the identity of the sender.",

                    "Avoid downloading unexpected files.",

                    "Do not provide sensitive information until verified."
                ];

            } else {

                recommendations = [

                    "The model predicts this URL as legitimate.",

                    "Always verify a website before sharing personal information.",

                    "Remember that HTTPS alone does not guarantee legitimacy."
                ];
            }

            recommendations.push(

                "This model analyzes URL characteristics only and does not inspect website contents.",

                "Model probabilities are estimates, not guaranteed safety scores."
            );

            recommendations.forEach(message => {

                const item =
                    document.createElement("li");

                const icon =
                    document.createElement("i");

                icon.setAttribute(
                    "data-lucide",
                    "shield-check"
                );

                const text =
                    document.createElement("span");

                text.textContent = message;

                item.append(icon, text);

                recommendationList.appendChild(item);
            });
        }


        // =================================================
        // 16. DISPLAY COMPLETE RESULTS
        // =================================================

        function renderResults(result) {

            setHidden("scanLoader", true);

            setHidden("resultsSection", false);

            setHidden("demoNotice", true);

            renderVerdict(result);

            renderRiskGauge(result);

            renderSummary(result);

            renderFeatureTable(result.features);

            renderRecommendations(result);

            refreshIcons();

            scrollToElement(resultsSection);
        }


        // =================================================
        // 17. SCANNING BUTTON STATE
        // =================================================

        function setScanningState(scanning) {

            isScanning = scanning;

            scanButton.disabled = scanning;

            urlInput.readOnly = scanning;

            scannerForm.setAttribute(
                "aria-busy",
                String(scanning)
            );

            ["pasteButton", "clearButton"].forEach(id => {

                const button = $(id);

                if (button) {

                    button.disabled = scanning;
                }
            });

            document.querySelectorAll(".example-chip")
                .forEach(button => {

                    button.disabled = scanning;
                });

            scanButton.innerHTML = scanning

                ? '<i data-lucide="loader-circle"></i><span>Analyzing...</span>'

                : '<i data-lucide="scan-line"></i><span>Analyze URL</span>';

            refreshIcons();
        }


        // =================================================
        // 18. SCANNER FORM SUBMISSION
        // =================================================

        scannerForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (isScanning) return;

            clearInputError();

            let validatedURL;

            try {

                validatedURL =
                    validateURL(urlInput.value);

            } catch (error) {

                showInputError(error.message);

                return;
            }

            setScanningState(true);

            ++gaugeAnimation;

            setHidden("resultsSection", true);

            setHidden("scanLoader", false);

            updateProgress(
                15,
                "Initializing scanner..."
            );

            scrollToElement(scanLoader);

            try {

                updateProgress(
                    35,
                    "Waiting for machine learning prediction..."
                );

                // Actual backend prediction

                const result =
                    await analyzeURL(validatedURL);

                await runScanAnimation();

                renderResults(result);


                // Dispatch privacy-conscious history event

                document.dispatchEvent(

                    new CustomEvent("phishguard:scan-complete", {

                        detail: {

                            hostname: result.hostname,

                            riskScore: result.riskScore,

                            verdict: result.verdict.title,

                            status: result.verdict.cssClass,

                            timestamp: result.timestamp,

                            mode: "ml"
                        }
                    })
                );

                showToast(
                    "Machine learning analysis completed.",
                    "success"
                );

            } catch (error) {

                setHidden("scanLoader", true);

                setHidden("resultsSection", true);

                showInputError(
                    error.message ||
                    "Analysis failed. Please try again."
                );

            } finally {

                setScanningState(false);
            }
        });


        // =================================================
        // 19. NEW SCAN FUNCTIONALITY
        // =================================================

        function resetScanner() {

            if (isScanning) return;

            ++gaugeAnimation;

            urlInput.value = "";

            clearInputError();

            setHidden("scanLoader", true);

            setHidden("resultsSection", true);

            updateProgress(
                0,
                "Initializing scanner..."
            );

            setText("riskScore", "0%");

            const gaugeFill = $("gaugeFill");

            if (gaugeFill) {

                gaugeFill.setAttribute(
                    "stroke-dasharray",
                    "0 100"
                );
            }

            scrollToElement(scannerForm);

            urlInput.focus({
                preventScroll: true
            });
        }

        if (newScanButton) {

            newScanButton.addEventListener(
                "click",
                resetScanner
            );
        }


        // =================================================
        // 20. INITIALIZE SCANNER
        // =================================================

        setHidden("scanLoader", true);

        setHidden("resultsSection", true);

        console.log(
            "PhishGuard AI - ML Scanner initialized."
        );

    });

})();
