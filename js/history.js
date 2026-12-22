// =========================================================
// PHISHGUARD AI
// Scan History Management - ML Integrated Version
// =========================================================

(() => {

    "use strict";

    document.addEventListener("DOMContentLoaded", () => {

        // =================================================
        // 01. CONFIGURATION
        // =================================================

        const STORAGE_KEY = "phishguard_scan_history";
        const PREFERENCE_KEY = "phishguard_save_history";

        const MAX_HISTORY = 50;

        let scanHistory = [];


        // =================================================
        // 02. DOM ELEMENTS
        // =================================================

        const historyEmpty =
            document.getElementById("historyEmpty");

        const historyTable =
            document.getElementById("historyTable");

        const historyTableBody =
            document.getElementById("historyTableBody");

        const clearHistoryButton =
            document.getElementById("clearHistoryButton");

        const saveHistoryCheckbox =
            document.getElementById("saveHistory");


        if (!historyTableBody || !historyTable || !historyEmpty) {

            console.warn("PhishGuard: History elements not found.");

            return;
        }


        // =================================================
        // 03. UTILITY FUNCTIONS
        // =================================================

        function showToast(message, type = "info") {

            window.PhishGuard?.showToast?.(message, type);
        }


        function refreshIcons() {

            window.PhishGuard?.refreshIcons?.();
        }


        function generateID() {

            if (window.crypto?.randomUUID) {

                return window.crypto.randomUUID();
            }

            return Date.now().toString(36) +
                Math.random().toString(36).slice(2, 10);
        }


        // =================================================
        // 04. LOCAL STORAGE HELPERS
        // =================================================

        function getStorage(key) {

            try {

                return localStorage.getItem(key);

            } catch (error) {

                console.warn("LocalStorage unavailable:", error);

                return null;
            }
        }


        function setStorage(key, value) {

            try {

                localStorage.setItem(key, value);

                return true;

            } catch (error) {

                console.warn("Unable to save history:", error);

                return false;
            }
        }


        function removeStorage(key) {

            try {

                localStorage.removeItem(key);

                return true;

            } catch (error) {

                console.warn("Unable to remove history:", error);

                return false;
            }
        }


        // =================================================
        // 05. VALIDATE HISTORY RECORD
        // =================================================

        function isValidRecord(record) {

            return (

                record !== null &&

                typeof record === "object" &&

                typeof record.id === "string" &&

                typeof record.hostname === "string" &&

                record.hostname.length > 0 &&

                record.hostname.length <= 255 &&

                !/[\s/?#@]/.test(record.hostname) &&

                typeof record.riskScore === "number" &&

                Number.isFinite(record.riskScore) &&

                record.riskScore >= 0 &&

                record.riskScore <= 100 &&

                typeof record.verdict === "string" &&

                ["safe", "warning", "danger"].includes(
                    record.status
                ) &&

                typeof record.timestamp === "string" &&

                !Number.isNaN(
                    Date.parse(record.timestamp)
                ) &&

                ["demo", "ml"].includes(record.mode)

            );
        }


        // =================================================
        // 06. LOAD SAVED PREFERENCE
        // =================================================

        function loadPreference() {

            const preference = getStorage(PREFERENCE_KEY);

            if (saveHistoryCheckbox) {

                saveHistoryCheckbox.checked =
                    preference === "true";
            }
        }


        // =================================================
        // 07. LOAD SCAN HISTORY
        // =================================================

        function loadHistory() {

            // Only load persistent records if enabled

            if (!saveHistoryCheckbox?.checked) {

                scanHistory = [];

                removeStorage(STORAGE_KEY);

                return;
            }


            const storedHistory = getStorage(STORAGE_KEY);

            if (!storedHistory) {

                scanHistory = [];

                return;
            }


            try {

                const parsedHistory =
                    JSON.parse(storedHistory);

                if (!Array.isArray(parsedHistory)) {

                    throw new Error("Invalid history format.");
                }


                scanHistory = parsedHistory

                    .filter(isValidRecord)

                    .sort((a, b) => {

                        return Date.parse(b.timestamp) -
                            Date.parse(a.timestamp);
                    })

                    .slice(0, MAX_HISTORY);

            } catch (error) {

                console.warn("Invalid scan history:", error);

                scanHistory = [];

                removeStorage(STORAGE_KEY);
            }
        }


        // =================================================
        // 08. SAVE SCAN HISTORY
        // =================================================

        function saveHistory() {

            if (!saveHistoryCheckbox?.checked) {

                return true;
            }


            const saved = setStorage(

                STORAGE_KEY,

                JSON.stringify(scanHistory)

            );


            if (!saved) {

                showToast(
                    "History could not be saved permanently.",
                    "warning"
                );
            }

            return saved;
        }


        // =================================================
        // 09. FORMAT DATE & TIME
        // =================================================

        function formatDate(timestamp) {

            const date = new Date(timestamp);

            if (Number.isNaN(date.getTime())) {

                return "Unknown date";
            }


            return new Intl.DateTimeFormat("en-IN", {

                day: "2-digit",

                month: "short",

                year: "numeric",

                hour: "2-digit",

                minute: "2-digit",

                hour12: true

            }).format(date);
        }


        // =================================================
        // 10. GET VERDICT BADGE CLASS
        // =================================================

        function getBadgeClass(status) {

            const classes = {

                safe: "legitimate",

                warning: "warning",

                danger: "phishing"

            };

            return classes[status] || "warning";
        }


        // =================================================
        // 11. CREATE HISTORY TABLE ROW
        // =================================================

        function createHistoryRow(record) {

            const row = document.createElement("tr");

            row.dataset.id = record.id;


            // ---------------------------------------------
            // Website Column
            // ---------------------------------------------

            const websiteCell =
                document.createElement("td");

            const websiteName =
                document.createElement("span");

            websiteName.className = "history-url";

            websiteName.textContent = record.hostname;

            websiteName.title = record.hostname;

            websiteCell.appendChild(websiteName);


            // ---------------------------------------------
            // Verdict Column
            // ---------------------------------------------

            const verdictCell =
                document.createElement("td");

            const verdictBadge =
                document.createElement("span");

            verdictBadge.className =
                `verdict-badge ${getBadgeClass(record.status)}`;


            // Distinguish actual ML predictions from demo results

            verdictBadge.textContent = record.mode === "ml"
                ? record.verdict
                : `${record.verdict} (Demo)`;


            verdictBadge.title = record.mode === "ml"
                ? "Machine learning prediction, not a guaranteed safety assessment"
                : "Demonstration result, not an ML prediction";


            verdictCell.appendChild(verdictBadge);


            // ---------------------------------------------
            // Risk Score Column
            // ---------------------------------------------

            const riskCell =
                document.createElement("td");

            const riskBadge =
                document.createElement("span");

            riskBadge.className =
                `result-badge ${record.status}`;


            // Consistent decimal formatting

            riskBadge.textContent =
                `${record.riskScore.toFixed(2)}%`;


            riskBadge.title = record.mode === "ml"
                ? "Estimated phishing probability from the ML model"
                : "Illustrative demonstration score";


            riskCell.appendChild(riskBadge);


            // ---------------------------------------------
            // Date Column
            // ---------------------------------------------

            const dateCell =
                document.createElement("td");

            dateCell.textContent =
                formatDate(record.timestamp);


            // ---------------------------------------------
            // Action Column
            // ---------------------------------------------

            const actionCell =
                document.createElement("td");

            const deleteButton =
                document.createElement("button");

            deleteButton.type = "button";

            deleteButton.className = "history-action";

            deleteButton.dataset.action = "delete";

            deleteButton.dataset.id = record.id;

            deleteButton.title = "Delete record";


            deleteButton.setAttribute(

                "aria-label",

                `Delete scan record for ${record.hostname}`

            );


            const deleteIcon =
                document.createElement("i");

            deleteIcon.setAttribute(
                "data-lucide",
                "trash-2"
            );


            deleteButton.appendChild(deleteIcon);

            actionCell.appendChild(deleteButton);


            // Add all columns to the row

            row.append(

                websiteCell,

                verdictCell,

                riskCell,

                dateCell,

                actionCell

            );


            return row;
        }


        // =================================================
        // 12. RENDER HISTORY TABLE
        // =================================================

        function renderHistory() {

            historyTableBody.replaceChildren();

            const hasHistory = scanHistory.length > 0;


            // Toggle empty state and history table

            historyEmpty.hidden = hasHistory;

            historyTable.hidden = !hasHistory;


            if (clearHistoryButton) {

                clearHistoryButton.disabled = !hasHistory;
            }


            if (!hasHistory) return;


            const fragment =
                document.createDocumentFragment();


            scanHistory.forEach(record => {

                const row = createHistoryRow(record);

                fragment.appendChild(row);
            });


            historyTableBody.appendChild(fragment);

            refreshIcons();
        }


        // =================================================
        // 13. ADD NEW SCAN RECORD
        // =================================================

        function addHistoryRecord(scanResult) {

            if (!scanResult) return;


            // Store only hostname for privacy.
            // Complete URLs and query parameters are not stored.

            const record = {

                id: generateID(),

                hostname: scanResult.hostname,

                riskScore: scanResult.riskScore,

                verdict: scanResult.verdict,

                status: scanResult.status,

                timestamp: scanResult.timestamp,

                mode: scanResult.mode

            };


            if (!isValidRecord(record)) {

                console.warn("Invalid scan history record.");

                return;
            }


            // Add newest record first

            scanHistory.unshift(record);


            // Limit history to 50 records

            scanHistory = scanHistory.slice(0, MAX_HISTORY);


            // Save only when persistence is enabled

            saveHistory();

            renderHistory();


            console.log(
                "PhishGuard AI - Scan history updated."
            );
        }


        // =================================================
        // 14. DELETE INDIVIDUAL RECORD
        // =================================================

        function deleteHistoryRecord(recordID) {

            const previousLength = scanHistory.length;


            scanHistory = scanHistory.filter(record => {

                return record.id !== recordID;
            });


            if (scanHistory.length === previousLength) {

                return;
            }


            const saved = saveHistory();

            renderHistory();


            if (saved) {

                showToast(
                    "Scan record deleted.",
                    "success"
                );
            }
        }


        // =================================================
        // 15. CLEAR ALL HISTORY
        // =================================================

        function clearHistory() {

            if (scanHistory.length === 0) return;


            const confirmed = window.confirm(

                "Are you sure you want to clear all scan history? " +

                "This action cannot be undone."

            );


            if (!confirmed) return;


            scanHistory = [];

            const removed = removeStorage(STORAGE_KEY);

            renderHistory();


            if (removed) {

                showToast(
                    "Scan history cleared successfully.",
                    "success"
                );

            } else {

                showToast(
                    "Session history cleared, but stored history could not be removed.",
                    "warning"
                );
            }
        }


        // =================================================
        // 16. HISTORY STORAGE PREFERENCE
        // =================================================

        if (saveHistoryCheckbox) {

            saveHistoryCheckbox.addEventListener(

                "change",

                () => {

                    const enabled =
                        saveHistoryCheckbox.checked;


                    if (enabled) {

                        const preferenceSaved = setStorage(

                            PREFERENCE_KEY,

                            "true"

                        );


                        const historySaved =
                            preferenceSaved && saveHistory();


                        if (historySaved) {

                            showToast(
                                "Persistent scan history enabled.",
                                "success"
                            );

                        } else {

                            saveHistoryCheckbox.checked = false;

                            removeStorage(PREFERENCE_KEY);

                            removeStorage(STORAGE_KEY);

                            showToast(
                                "Persistent storage is unavailable.",
                                "warning"
                            );
                        }

                    } else {

                        const preferenceRemoved =
                            removeStorage(PREFERENCE_KEY);

                        const historyRemoved =
                            removeStorage(STORAGE_KEY);


                        if (preferenceRemoved && historyRemoved) {

                            showToast(
                                "Persistent history disabled. Stored records removed.",
                                "info"
                            );

                        } else {

                            showToast(
                                "Unable to remove all saved data. Check browser storage settings.",
                                "warning"
                            );
                        }
                    }


                    // Session history remains visible

                    renderHistory();

                }

            );
        }


        // =================================================
        // 17. DELETE BUTTON EVENT DELEGATION
        // =================================================

        historyTableBody.addEventListener(

            "click",

            event => {

                const button = event.target.closest(

                    '[data-action="delete"]'

                );


                if (!button) return;


                const recordID = button.dataset.id;


                if (recordID) {

                    deleteHistoryRecord(recordID);
                }
            }

        );


        // =================================================
        // 18. CLEAR HISTORY BUTTON
        // =================================================

        if (clearHistoryButton) {

            clearHistoryButton.addEventListener(

                "click",

                clearHistory

            );
        }


        // =================================================
        // 19. LISTEN FOR COMPLETED ML SCANS
        // =================================================

        document.addEventListener(

            "phishguard:scan-complete",

            event => {

                addHistoryRecord(event.detail);
            }

        );


        // =================================================
        // 20. INITIALIZE HISTORY
        // =================================================

        loadPreference();

        loadHistory();

        renderHistory();


        console.log(

            "PhishGuard AI - ML History initialized successfully."

        );

    });

})();