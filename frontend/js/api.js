/* =========================================================
   SNF - API LAYER
   Account methods that talk to the PHP backend.

   Two modes, chosen automatically:
   - server : the PHP backend answers (XAMPP / any PHP host).
   - demo   : no backend (GitHub Pages, opened from a folder, ...).
              Accounts then live in this browser's localStorage.

   Every method resolves to { ok, code, user?, errors? } and never throws.
   Exposes: SNF.auth
========================================================= */

"use strict";

(() => {
    window.SNF = window.SNF || {};

    const API_BASE = "../../backend/api";

    const KEYS = {
        users: "snf_users",
        current: "snf_current_user",
        addresses: "snf_addresses",
        mode: "snf_backend_mode"
    };

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const PHONE_PATTERN = /^[0-9+()\-\s]{6,30}$/;

    const t3 = (en, fr, ar) => (window.SNF.t3 ? window.SNF.t3(en, fr, ar) : en);

    /* =========================
       1. STORAGE
    ========================= */

    const read = (key, fallback) => {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            return fallback;
        }
    };

    const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

    const getCurrent = () => read(KEYS.current, null);

    function setCurrent(user) {
        if (user) {
            write(KEYS.current, user);
        } else {
            localStorage.removeItem(KEYS.current);
        }

        window.dispatchEvent(new CustomEvent("snf:authChanged"));
    }

    const publicUser = (user) => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone || ""
    });

    /* =========================
       2. SERVER CALLS
    ========================= */

    let mode = null;

    try {
        mode = sessionStorage.getItem(KEYS.mode);
    } catch (error) {
        mode = null;
    }

    function setMode(value) {
        mode = value;

        try {
            sessionStorage.setItem(KEYS.mode, value);
        } catch (error) {
            /* private mode: keep it in memory only */
        }
    }

    /**
     * Returns null when there is no backend (demo mode),
     * otherwise { ok, code, data, errors, status }.
     */
    async function call(path, method = "GET", body = null) {
        if (mode === "demo") return null;

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6000);

        try {
            const response = await fetch(`${API_BASE}/${path}`, {
                method,
                credentials: "same-origin",
                headers: body
                    ? { "Content-Type": "application/json", Accept: "application/json" }
                    : { Accept: "application/json" },
                body: body ? JSON.stringify(body) : undefined,
                signal: controller.signal
            });

            // A 404 page, PHP source shown as text, ... means "no backend here".
            if (!(response.headers.get("content-type") || "").includes("application/json")) {
                setMode("demo");
                return null;
            }

            const payload = await response.json();

            setMode("server");

            return payload.success
                ? { ok: true, code: payload.code, data: payload.data || {} }
                : {
                    ok: false,
                    code: payload.code || "SERVER_ERROR",
                    errors: payload.errors || {},
                    status: response.status
                };
        } catch (error) {
            // The server answered before, so do not silently fall back to demo data.
            if (mode === "server") {
                return { ok: false, code: "NETWORK_ERROR", errors: {}, status: 0 };
            }

            setMode("demo");
            return null;
        } finally {
            clearTimeout(timer);
        }
    }

    const failure = (code, errors = {}) => ({ ok: false, code, errors });

    /* =========================
       3. SHARED VALIDATION (demo mode mirrors the PHP rules)
    ========================= */

    function validateProfile(data) {
        const errors = {};

        if (!data.firstName || data.firstName.length > 60) errors.firstName = "REQUIRED";
        if (!data.lastName || data.lastName.length > 60) errors.lastName = "REQUIRED";

        if (!data.email || data.email.length > 190 || !EMAIL_PATTERN.test(data.email)) {
            errors.email = "INVALID_EMAIL";
        }

        if (data.phone && !PHONE_PATTERN.test(data.phone)) errors.phone = "INVALID_PHONE";

        return errors;
    }

    function validatePassword(password, confirm, field = "password") {
        const errors = {};

        if (password.length < 8) errors[field] = "PASSWORD_TOO_SHORT";
        else if (password.length > 72) errors[field] = "PASSWORD_TOO_LONG";

        if (typeof confirm === "string" && confirm !== password) {
            errors.confirmPassword = "PASSWORD_MISMATCH";
        }

        return errors;
    }

    function clean(data) {
        return {
            firstName: String(data.firstName || "").trim(),
            lastName: String(data.lastName || "").trim(),
            email: String(data.email || "").trim().toLowerCase(),
            phone: String(data.phone || "").trim()
        };
    }

    /* =========================
       4. AUTH METHODS
    ========================= */

    async function register(data) {
        const profile = clean(data);
        const password = String(data.password || "");
        const body = { ...profile, password, confirmPassword: data.confirmPassword };

        const server = await call("auth/register.php", "POST", body);

        if (server) return server;

        // ----- demo mode -----
        const errors = {
            ...validateProfile(profile),
            ...validatePassword(password, data.confirmPassword)
        };

        if (Object.keys(errors).length) return failure("VALIDATION_ERROR", errors);

        const users = read(KEYS.users, []);

        if (users.some((user) => user.email === profile.email)) {
            return failure("EMAIL_EXISTS", { email: "EMAIL_EXISTS" });
        }

        const user = {
            id: Date.now(),
            ...profile,
            // Demo mode only. The PHP backend stores a bcrypt hash instead.
            password,
            createdAt: new Date().toISOString()
        };

        users.push(user);
        write(KEYS.users, users);

        return { ok: true, code: "REGISTERED", user: publicUser(user) };
    }

    async function login(data) {
        const email = String(data.email || "").trim().toLowerCase();
        const password = String(data.password || "");

        const server = await call("auth/login.php", "POST", { email, password });

        if (server) {
            if (server.ok) {
                server.user = server.data.user;
                setCurrent(server.user);
            }

            return server;
        }

        // ----- demo mode -----
        const user = read(KEYS.users, []).find((item) => {
            return item.email === email && item.password === password;
        });

        if (!user) return failure("INVALID_CREDENTIALS");

        setCurrent(publicUser(user));

        return { ok: true, code: "LOGGED_IN", user: publicUser(user) };
    }

    async function logout() {
        await call("auth/logout.php", "POST", {});

        setCurrent(null);

        return { ok: true, code: "LOGGED_OUT" };
    }

    /** Asks the server who is logged in (nothing to do in demo mode). */
    async function sync() {
        const server = await call("auth/me.php");

        if (server && server.ok) {
            const user = server.data.user;

            if (JSON.stringify(user) !== JSON.stringify(getCurrent())) {
                setCurrent(user);
            }
        }

        return getCurrent();
    }

    async function updateProfile(data) {
        const profile = clean(data);

        const server = await call("auth/update-profile.php", "POST", profile);

        if (server) {
            if (server.ok) {
                server.user = server.data.user;
                setCurrent(server.user);
            }

            return server;
        }

        // ----- demo mode -----
        const current = getCurrent();

        if (!current) return failure("NOT_AUTHENTICATED");

        const errors = validateProfile(profile);

        if (Object.keys(errors).length) return failure("VALIDATION_ERROR", errors);

        const users = read(KEYS.users, []);

        if (users.some((user) => user.email === profile.email && user.id !== current.id)) {
            return failure("EMAIL_EXISTS", { email: "EMAIL_EXISTS" });
        }

        const index = users.findIndex((user) => user.id === current.id);

        if (index === -1) return failure("NOT_AUTHENTICATED");

        users[index] = { ...users[index], ...profile };
        write(KEYS.users, users);

        const user = publicUser(users[index]);

        setCurrent(user);

        return { ok: true, code: "PROFILE_UPDATED", user };
    }

    async function changePassword(data) {
        const currentPassword = String(data.currentPassword || "");
        const newPassword = String(data.newPassword || "");

        const server = await call("auth/change-password.php", "POST", {
            currentPassword,
            newPassword,
            confirmPassword: data.confirmPassword
        });

        if (server) return server;

        // ----- demo mode -----
        const current = getCurrent();

        if (!current) return failure("NOT_AUTHENTICATED");

        const errors = validatePassword(newPassword, data.confirmPassword, "newPassword");

        if (!currentPassword) errors.currentPassword = "REQUIRED";

        if (Object.keys(errors).length) return failure("VALIDATION_ERROR", errors);

        const users = read(KEYS.users, []);
        const index = users.findIndex((user) => user.id === current.id);

        if (index === -1 || users[index].password !== currentPassword) {
            return failure("WRONG_PASSWORD", { currentPassword: "WRONG_PASSWORD" });
        }

        users[index].password = newPassword;
        write(KEYS.users, users);

        return { ok: true, code: "PASSWORD_CHANGED" };
    }

    async function deleteAccount(data) {
        const password = String(data.password || "");

        const server = await call("auth/delete-account.php", "POST", { password });

        if (server) {
            if (server.ok) setCurrent(null);

            return server;
        }

        // ----- demo mode -----
        const current = getCurrent();

        if (!current) return failure("NOT_AUTHENTICATED");

        if (!password) return failure("VALIDATION_ERROR", { password: "REQUIRED" });

        const users = read(KEYS.users, []);
        const user = users.find((item) => item.id === current.id);

        if (!user || user.password !== password) {
            return failure("WRONG_PASSWORD", { password: "WRONG_PASSWORD" });
        }

        write(KEYS.users, users.filter((item) => item.id !== current.id));

        const addresses = read(KEYS.addresses, {});

        delete addresses[current.id];
        write(KEYS.addresses, addresses);

        setCurrent(null);

        return { ok: true, code: "ACCOUNT_DELETED" };
    }

    /* =========================
       5. MESSAGES (EN / FR / AR)
    ========================= */

    function describe(result) {
        const messages = {
            VALIDATION_ERROR: t3(
                "Please check the highlighted fields.",
                "Veuillez vérifier les champs en surbrillance.",
                "يرجى التحقق من الحقول المحددة."
            ),
            EMAIL_EXISTS: t3(
                "This email is already registered.",
                "Cet e-mail est déjà utilisé.",
                "هذا البريد مسجّل بالفعل."
            ),
            INVALID_CREDENTIALS: t3(
                "Incorrect email or password.",
                "E-mail ou mot de passe incorrect.",
                "البريد الإلكتروني أو كلمة المرور غير صحيحة."
            ),
            TOO_MANY_ATTEMPTS: t3(
                "Too many failed attempts. Please try again in a few minutes.",
                "Trop de tentatives échouées. Réessayez dans quelques minutes.",
                "محاولات فاشلة كثيرة. أعد المحاولة بعد بضع دقائق."
            ),
            WRONG_PASSWORD: t3(
                "The password is incorrect.",
                "Le mot de passe est incorrect.",
                "كلمة المرور غير صحيحة."
            ),
            NOT_AUTHENTICATED: t3(
                "Your session has expired. Please log in again.",
                "Votre session a expiré. Veuillez vous reconnecter.",
                "انتهت جلستك. يرجى تسجيل الدخول من جديد."
            ),
            NETWORK_ERROR: t3(
                "Cannot reach the server. Check your connection.",
                "Serveur injoignable. Vérifiez votre connexion.",
                "تعذر الوصول إلى الخادم. تحقق من اتصالك."
            ),
            SERVER_ERROR: t3(
                "Something went wrong on the server. Please try again.",
                "Une erreur est survenue sur le serveur. Réessayez.",
                "حدث خطأ في الخادم. حاول مرة أخرى."
            )
        };

        return messages[result.code] || messages.SERVER_ERROR;
    }

    function fieldMessage(code) {
        const messages = {
            REQUIRED: t3("This field is required.", "Ce champ est obligatoire.", "هذا الحقل مطلوب."),
            INVALID_EMAIL: t3(
                "Enter a valid email address.",
                "Saisissez une adresse e-mail valide.",
                "أدخل بريداً إلكترونياً صحيحاً."
            ),
            INVALID_PHONE: t3(
                "Enter a valid phone number.",
                "Saisissez un numéro de téléphone valide.",
                "أدخل رقم هاتف صحيحاً."
            ),
            PASSWORD_TOO_SHORT: t3(
                "Use at least 8 characters.",
                "Utilisez au moins 8 caractères.",
                "استخدم 8 أحرف على الأقل."
            ),
            PASSWORD_TOO_LONG: t3(
                "Use at most 72 characters.",
                "Utilisez 72 caractères maximum.",
                "استخدم 72 حرفاً كحد أقصى."
            ),
            PASSWORD_MISMATCH: t3(
                "Passwords do not match.",
                "Les mots de passe ne correspondent pas.",
                "كلمتا المرور غير متطابقتين."
            ),
            EMAIL_EXISTS: t3(
                "This email is already registered.",
                "Cet e-mail est déjà utilisé.",
                "هذا البريد مسجّل بالفعل."
            ),
            WRONG_PASSWORD: t3(
                "The password is incorrect.",
                "Le mot de passe est incorrect.",
                "كلمة المرور غير صحيحة."
            )
        };

        return messages[code] || "";
    }

    /**
     * Marks the fields the server complained about.
     * map = { serverField: "inputId" }. Returns the first input marked.
     */
    function showFieldErrors(result, map) {
        let first = null;

        Object.entries(result.errors || {}).forEach(([field, code]) => {
            if (code === "OK" || !map[field]) return;

            const input = document.getElementById(map[field]);

            if (!input) return;

            window.SNF.setInvalid(input, fieldMessage(code));
            first = first || input;
        });

        return first;
    }

    window.SNF.auth = {
        mode: () => mode,
        sync,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        deleteAccount,
        describe,
        showFieldErrors
    };
})();