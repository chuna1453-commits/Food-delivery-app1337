(() => {
    const USERS_KEY = "foody_users_v1";
    const SESSION_KEY = "foody_session_v1";
    let firebaseSyncWarningShown = false;

    function getStorage() {
        try {
            return window.localStorage;
        } catch (_error) {
            return null;
        }
    }

    function safeParse(value, fallback) {
        try {
            return JSON.parse(value);
        } catch (_error) {
            return fallback;
        }
    }

    function normalizeEmail(email) {
        return String(email || "").trim().toLowerCase();
    }

    function getUsers() {
        const storage = getStorage();
        const users = safeParse(storage?.getItem(USERS_KEY), []);
        return Array.isArray(users) ? users : [];
    }

    function saveUsers(users) {
        const storage = getStorage();
        if (!storage) {
            throw new Error("Browser storage is unavailable. Try again in a regular browser tab.");
        }
        storage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function withTimeout(promise, ms = 2500) {
        return Promise.race([
            promise,
            new Promise((_, reject) => {
                window.setTimeout(() => reject(new Error("Timed out")), ms);
            }),
        ]);
    }

    function getDb() {
        return window.FoodyFirebase?.db || null;
    }

    function getFirebaseState() {
        return window.FoodyFirebase?.state || "local";
    }

    async function getUserByEmail(email) {
        const normalizedEmail = normalizeEmail(email);
        const localUser = getUsers().find((entry) => normalizeEmail(entry.email) === normalizedEmail) || null;
        if (localUser) return localUser;

        const db = getDb();
        if (db) {
            try {
                const snapshot = await withTimeout(db.collection("users").doc(normalizedEmail).get());
                return snapshot.exists ? snapshot.data() : null;
            } catch (_error) {
                console.warn("Falling back to local auth lookup.");
            }
        }

        return null;
    }

    async function saveUser(user) {
        const users = getUsers();
        const normalizedEmail = normalizeEmail(user.email);
        const filteredUsers = users.filter((entry) => normalizeEmail(entry.email) !== normalizedEmail);
        filteredUsers.push(user);
        saveUsers(filteredUsers);

        const db = getDb();
        if (db) {
            try {
                await withTimeout(db.collection("users").doc(normalizedEmail).set(user));
                return;
            } catch (_error) {
                console.warn("Falling back to local auth storage.");
            }
        }
    }

    async function syncLocalUsersToFirebase() {
        const db = getDb();
        if (!db) return;

        const users = getUsers();
        for (const user of users) {
            try {
                await withTimeout(db.collection("users").doc(normalizeEmail(user.email)).set(user), 2500);
            } catch (error) {
                if (!firebaseSyncWarningShown) {
                    firebaseSyncWarningShown = true;
                    console.warn(
                        "Firebase sync skipped. Auth still works locally. Check Firestore rules/network.",
                        error
                    );
                }
                return;
            }
        }
    }

    function getSession() {
        const storage = getStorage();
        const session = safeParse(storage?.getItem(SESSION_KEY), null);
        if (!session || typeof session !== "object") return null;
        return session.email ? session : null;
    }

    function setSession(session) {
        const storage = getStorage();
        if (!storage) {
            throw new Error("Browser storage is unavailable. Try again in a regular browser tab.");
        }
        storage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    function logout() {
        const storage = getStorage();
        storage?.removeItem(SESSION_KEY);
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "").trim());
    }

    function requirePassword(password) {
        if (String(password || "").length < 6) {
            throw new Error("Password must be at least 6 characters.");
        }
    }

    function toHex(buffer) {
        return Array.from(new Uint8Array(buffer))
            .map((byte) => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    async function hashPassword(password) {
        const value = String(password || "");
        if (window.crypto?.subtle?.digest) {
            const bytes = new TextEncoder().encode(value);
            const digest = await window.crypto.subtle.digest("SHA-256", bytes);
            return `sha256:${toHex(digest)}`;
        }
        return `plain:${value}`;
    }

    async function register({ name, email, password }) {
        const fullName = String(name || "").trim();
        const normalizedEmail = normalizeEmail(email);

        if (!fullName) throw new Error("Full name is required.");
        if (!isValidEmail(normalizedEmail)) throw new Error("Enter a valid email.");
        requirePassword(password);

        const existingUser = await getUserByEmail(normalizedEmail);
        if (existingUser) throw new Error("Account already exists. Please login.");

        const user = {
            id: `user_${Date.now()}`,
            name: fullName,
            email: normalizedEmail,
            passwordHash: await hashPassword(password),
            createdAt: new Date().toISOString(),
        };

        await saveUser(user);
        return user;
    }

    async function login(email, password) {
        const normalizedEmail = normalizeEmail(email);

        if (!isValidEmail(normalizedEmail)) throw new Error("Enter a valid email.");
        if (!password) throw new Error("Password is required.");

        const user = await getUserByEmail(normalizedEmail);
        if (!user) throw new Error("Account not found. Please sign up.");

        const passwordHash = await hashPassword(password);
        if (user.passwordHash !== passwordHash) {
            throw new Error("Incorrect password.");
        }

        const session = {
            name: user.name,
            email: user.email,
            loggedInAt: new Date().toISOString(),
        };

        setSession(session);
        return session;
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

    function setupLoginPage() {
        const form = document.getElementById("authLoginForm");
        if (!form) return;
        if (form.dataset.bound === "true") return;
        form.dataset.bound = "true";

        const message = document.getElementById("authLoginMessage");
        const params = new URLSearchParams(window.location.search);
        const email = params.get("email");
        const emailField = form.querySelector('input[name="email"]');
        const passwordField = form.querySelector('input[name="password"]');

        if (emailField && email) {
            emailField.value = email;
        }

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            setMessage(message, "", "info");
            const submitButton = form.querySelector('button[type="submit"]');

            try {
                setButtonState(submitButton, "Logging in...", true);
                await login(emailField?.value || "", passwordField?.value || "");
                setMessage(message, "Login successful. Redirecting...", "success");
                window.location.href = getNextUrl("../index.html");
            } catch (error) {
                setMessage(message, error instanceof Error ? error.message : "Login failed.", "error");
            } finally {
                setButtonState(submitButton, "Logging in...", false);
            }
        });
    }

    function setupSignupPage() {
        const form = document.getElementById("authSignupForm");
        if (!form) return;
        if (form.dataset.bound === "true") return;
        form.dataset.bound = "true";

        const message = document.getElementById("authSignupMessage");
        const nameField = form.querySelector('input[name="name"]');
        const emailField = form.querySelector('input[name="email"]');
        const passwordField = form.querySelector('input[name="password"]');
        const confirmField = form.querySelector('input[name="confirm_password"]');

        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            setMessage(message, "", "info");
            const submitButton = form.querySelector('button[type="submit"]');

            if (!(nameField?.value || "").trim()) {
                setMessage(message, "Full name is required.", "error");
                return;
            }

            if (!isValidEmail(emailField?.value || "")) {
                setMessage(message, "Enter a valid email.", "error");
                return;
            }

            if ((passwordField?.value || "") !== (confirmField?.value || "")) {
                setMessage(message, "Passwords do not match.", "error");
                return;
            }

            try {
                setButtonState(submitButton, "Creating account...", true);
                const user = await register({
                    name: nameField?.value || "",
                    email: emailField?.value || "",
                    password: passwordField?.value || "",
                });
                setSession({
                    name: user.name,
                    email: user.email,
                    loggedInAt: new Date().toISOString(),
                });
                setMessage(message, "Signup successful. Redirecting...", "success");
                window.location.href = getNextUrl("../index.html");
            } catch (error) {
                setMessage(message, error instanceof Error ? error.message : "Signup failed.", "error");
            } finally {
                setButtonState(submitButton, "Creating account...", false);
            }
        });
    }

    window.FoodyAuth = {
        getDb,
        getFirebaseState,
        getSession,
        login,
        logout,
        register,
        syncLocalUsersToFirebase,
        setupLoginPage,
        setupSignupPage,
    };

    function initAuthPages() {
        try {
            setupLoginPage();
            setupSignupPage();
            syncLocalUsersToFirebase();
        } catch (error) {
            console.error("Auth page initialization failed.", error);
            const loginMessage = document.getElementById("authLoginMessage");
            const signupMessage = document.getElementById("authSignupMessage");
            const fallbackMessage =
                error instanceof Error ? error.message : "Auth is temporarily unavailable.";
            setMessage(loginMessage, fallbackMessage, "error");
            setMessage(signupMessage, fallbackMessage, "error");
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initAuthPages);
    } else {
        initAuthPages();
    }
})();
