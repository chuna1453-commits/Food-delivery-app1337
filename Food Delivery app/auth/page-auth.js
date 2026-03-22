(() => {
    function setMessage(node, message, type) {
        if (!node) return;
        node.textContent = message;
        node.dataset.type = type || "info";
        node.style.display = message ? "block" : "none";
    }

    function setButtonState(button, label, disabled) {
        if (!button) return;
        if (!button.dataset.defaultLabel) {
            button.dataset.defaultLabel = button.textContent || "";
        }
        button.textContent = disabled ? label : button.dataset.defaultLabel;
        button.disabled = disabled;
    }

    function getNextUrl(fallback) {
        const params = new URLSearchParams(window.location.search);
        const next = params.get("next");
        if (!next) return fallback;

        try {
            const url = new URL(next, window.location.href);
            if (url.origin !== window.location.origin) return fallback;
            return `${url.pathname}${url.search}${url.hash}`;
        } catch (_error) {
            return fallback;
        }
    }

    function bindLoginPage() {
        const form = document.getElementById("authLoginForm");
        if (!form || form.dataset.pageBound === "true") return;
        form.dataset.pageBound = "true";

        const message = document.getElementById("authLoginMessage");
        const emailField = form.querySelector('input[name="email"]');
        const passwordField = form.querySelector('input[name="password"]');

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const auth = window.FoodyAuth;
            const submitButton = form.querySelector('button[type="submit"]');
            setMessage(message, "", "info");

            if (!auth?.login) {
                setMessage(message, "Login is unavailable right now. Reload the page and try again.", "error");
                return;
            }

            try {
                setButtonState(submitButton, "Logging in...", true);
                await auth.login(emailField?.value || "", passwordField?.value || "");
                setMessage(message, "Login successful. Redirecting...", "success");
                window.location.href = getNextUrl("../index.html");
            } catch (error) {
                setMessage(message, error instanceof Error ? error.message : "Login failed.", "error");
            } finally {
                setButtonState(submitButton, "Logging in...", false);
            }
        });
    }

    function bindSignupPage() {
        const form = document.getElementById("authSignupForm");
        if (!form || form.dataset.pageBound === "true") return;
        form.dataset.pageBound = "true";

        const message = document.getElementById("authSignupMessage");
        const nameField = form.querySelector('input[name="name"]');
        const emailField = form.querySelector('input[name="email"]');
        const passwordField = form.querySelector('input[name="password"]');
        const confirmField = form.querySelector('input[name="confirm_password"]');

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            const auth = window.FoodyAuth;
            const submitButton = form.querySelector('button[type="submit"]');
            setMessage(message, "", "info");

            if (!auth?.register || !auth?.login) {
                setMessage(message, "Signup is unavailable right now. Reload the page and try again.", "error");
                return;
            }

            if ((passwordField?.value || "") !== (confirmField?.value || "")) {
                setMessage(message, "Passwords do not match.", "error");
                return;
            }

            try {
                setButtonState(submitButton, "Creating account...", true);
                const user = await auth.register({
                    name: nameField?.value || "",
                    email: emailField?.value || "",
                    password: passwordField?.value || "",
                });
                await auth.login(user.email, passwordField?.value || "");
                setMessage(message, "Signup successful. Redirecting...", "success");
                window.location.href = getNextUrl("../index.html");
            } catch (error) {
                setMessage(message, error instanceof Error ? error.message : "Signup failed.", "error");
            } finally {
                setButtonState(submitButton, "Creating account...", false);
            }
        });
    }

    function init() {
        bindLoginPage();
        bindSignupPage();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
