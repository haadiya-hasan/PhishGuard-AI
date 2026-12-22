
// =========================================================
// PHISHGUARD AI
// Theme Management System
// =========================================================

(() => {

    "use strict";


    // =====================================================
    // 01. CONFIGURATION
    // =====================================================

    const STORAGE_KEY = "phishguard_theme";

    const root = document.documentElement;

    const systemTheme = window.matchMedia(
        "(prefers-color-scheme: dark)"
    );


    // =====================================================
    // 02. LOCAL STORAGE HELPERS
    // =====================================================

    function getSavedTheme() {

        try {

            const theme = localStorage.getItem(STORAGE_KEY);

            return ["dark", "light"].includes(theme)
                ? theme
                : null;

        } catch (error) {

            console.warn("Unable to access theme preference.");

            return null;

        }

    }


    function saveTheme(theme) {

        try {

            localStorage.setItem(STORAGE_KEY, theme);

            return true;

        } catch (error) {

            console.warn("Unable to save theme preference.");

            return false;

        }

    }


    // =====================================================
    // 03. DETECT SYSTEM THEME
    // =====================================================

    function getSystemTheme() {

        return systemTheme.matches ? "dark" : "light";

    }


    // =====================================================
    // 04. INITIAL THEME
    // =====================================================

    let preferredTheme = getSavedTheme();

    let currentTheme = preferredTheme || getSystemTheme();

    // Apply theme before initializing other controls
    root.setAttribute("data-theme", currentTheme);


    // =====================================================
    // 05. UPDATE THEME ICON
    // =====================================================

    function updateThemeIcon(theme) {

        const themeToggle =
            document.getElementById("themeToggle");

        if (!themeToggle) return;

        const isDark = theme === "dark";

        // Display the icon for the opposite theme
        themeToggle.innerHTML = isDark

            ? '<i data-lucide="sun"></i>'

            : '<i data-lucide="moon"></i>';


        // Update accessibility attributes
        const label = isDark

            ? "Switch to light mode"

            : "Switch to dark mode";

        themeToggle.setAttribute("aria-label", label);

        themeToggle.setAttribute("title", label);


        // Refresh Lucide icons
        if (window.lucide?.createIcons) {

            window.lucide.createIcons();

        }

    }


    // =====================================================
    // 06. UPDATE BROWSER THEME COLOR
    // =====================================================

    function updateBrowserColor(theme) {

        let themeColor = document.querySelector(
            'meta[name="theme-color"]'
        );

        // Create theme-color meta tag if missing
        if (!themeColor) {

            themeColor = document.createElement("meta");

            themeColor.name = "theme-color";

            document.head.appendChild(themeColor);

        }

        themeColor.content = theme === "dark"

            ? "#080d17"

            : "#f8fafc";

    }


    // =====================================================
    // 07. APPLY THEME
    // =====================================================

    function applyTheme(theme, persist = false) {

        // Accept only supported themes
        if (!["dark", "light"].includes(theme)) {

            return;

        }

        currentTheme = theme;


        // Update HTML theme attribute
        root.setAttribute("data-theme", theme);


        // Update native browser controls
        root.style.colorScheme = theme;


        // Update theme toggle icon
        updateThemeIcon(theme);


        // Update mobile browser toolbar color
        updateBrowserColor(theme);


        // Save preference if requested
        if (persist) {

            preferredTheme = theme;

            const saved = saveTheme(theme);

            if (!saved) {

                window.PhishGuard?.showToast?.(

                    "Theme changed, but preference could not be saved.",

                    "warning"

                );

            }

        }


        // Notify other JavaScript modules
        document.dispatchEvent(

            new CustomEvent("phishguard:theme-changed", {

                detail: {

                    theme: theme

                }

            })

        );

    }


    // =====================================================
    // 08. TOGGLE THEME
    // =====================================================

    function toggleTheme() {

        const newTheme = currentTheme === "dark"

            ? "light"

            : "dark";

        applyTheme(newTheme, true);

    }


    // =====================================================
    // 09. RESET TO SYSTEM THEME
    // =====================================================

    function resetTheme() {

        preferredTheme = null;

        try {

            localStorage.removeItem(STORAGE_KEY);

        } catch (error) {

            console.warn("Unable to remove theme preference.");

        }

        applyTheme(getSystemTheme());

    }


    // =====================================================
    // 10. SYSTEM THEME CHANGE DETECTION
    // =====================================================

    function handleSystemThemeChange(event) {

        // Follow system theme only when the user
        // has not selected a manual preference
        if (preferredTheme === null) {

            applyTheme(event.matches ? "dark" : "light");

        }

    }


    if (typeof systemTheme.addEventListener === "function") {

        systemTheme.addEventListener(

            "change",

            handleSystemThemeChange

        );

    } else if (typeof systemTheme.addListener === "function") {

        // Compatibility with older browsers
        systemTheme.addListener(handleSystemThemeChange);

    }


    // =====================================================
    // 11. SYNCHRONIZE THEME ACROSS BROWSER TABS
    // =====================================================

    window.addEventListener("storage", event => {

        if (event.key !== STORAGE_KEY && event.key !== null) {

            return;

        }

        preferredTheme = getSavedTheme();

        applyTheme(preferredTheme || getSystemTheme());

    });


    // =====================================================
    // 12. SHARED THEME UTILITIES
    // =====================================================

    window.PhishGuard = Object.assign(

        window.PhishGuard || {},

        {

            theme: {

                get: () => currentTheme,

                set: theme => applyTheme(theme, true),

                toggle: toggleTheme,

                reset: resetTheme

            }

        }

    );


    // =====================================================
    // 13. INITIALIZE THEME
    // =====================================================

    document.addEventListener("DOMContentLoaded", () => {

        const themeToggle =
            document.getElementById("themeToggle");


        // Apply initial theme
        applyTheme(currentTheme);


        // Attach theme toggle event
        if (themeToggle) {

            themeToggle.addEventListener("click", event => {

                event.preventDefault();

                toggleTheme();

            });

        }

        console.log(

            `PhishGuard AI - ${currentTheme} theme initialized.`

        );

    });

})();
