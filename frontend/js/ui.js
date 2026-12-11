/* =========================================================
   SNF - SHARED UI
   Toast notifications · Flash messages · Inline form validation
   Exposes: SNF.toast, SNF.flash, SNF.t3, SNF.setInvalid, SNF.clearInvalid
========================================================= */

"use strict";

(() => {
    window.SNF = window.SNF || {};

    /* =========================
       1. LANGUAGE HELPER
    ========================= */

    const t3 = (en, fr, ar) => {
        const lang = document.documentElement.lang;
        return lang === "fr" ? fr : lang === "ar" ? ar : en;
    };

    window.SNF.t3 = t3;

    /* =========================
       2. TOASTS
    ========================= */

    const MAX_TOASTS = 4;

    const ICONS = {
        success: "fa-circle-check",
        error: "fa-circle-xmark",
        warning: "fa-triangle-exclamation",
        info: "fa-circle-info"
    };

    const titles = () => ({
        success: t3("Success", "Succès", "تمت العملية"),
        error: t3("Something went wrong", "Une erreur est survenue", "حدث خطأ"),
        warning: t3("Warning", "Attention", "تنبيه"),
        info: t3("Good to know", "À savoir", "للعلم")
    });

    let region = null;

    function getRegion() {
        if (region && region.isConnected) return region;

        region = document.createElement("div");
        region.className = "toast-region";
        region.setAttribute("role", "region");
        region.setAttribute("aria-label", t3("Notifications", "Notifications", "الإشعارات"));
        document.body.appendChild(region);

        return region;
    }

    function dismiss(toast) {
        if (!toast || toast.dataset.leaving === "true") return;

        toast.dataset.leaving = "true";
        clearTimeout(toast._timer);
        toast.classList.add("is-leaving");

        const remove = () => toast.remove();

        toast.addEventListener("animationend", remove, { once: true });
        setTimeout(remove, 400);
    }

    function toast(type, message, options = {}) {
        if (!message) return null;

        const kind = ICONS[type] ? type : "info";
        const host = getRegion();

        // Replace an identical toast instead of stacking duplicates.
        host.querySelectorAll(".toast").forEach((item) => {
            if (item.dataset.key === `${kind}|${message}`) item.remove();
        });

        while (host.children.length >= MAX_TOASTS) {
            host.firstElementChild.remove();
        }

        const duration = options.duration
            || (kind === "error" || kind === "warning" ? 6500 : 4500);

        const el = document.createElement("div");
        el.className = `toast toast-${kind}`;
        el.dataset.key = `${kind}|${message}`;
        el.setAttribute("role", kind === "error" || kind === "warning" ? "alert" : "status");
        el.style.setProperty("--toast-duration", `${duration}ms`);

        const icon = document.createElement("span");
        icon.className = "toast-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = `<i class="fas ${ICONS[kind]}"></i>`;

        const body = document.createElement("div");
        body.className = "toast-body";

        const title = document.createElement("p");
        title.className = "toast-title";
        title.textContent = options.title || titles()[kind];

        const text = document.createElement("p");
        text.className = "toast-message";
        text.textContent = message;

        body.append(title, text);

        if (options.action && options.action.href) {
            const action = document.createElement("a");
            action.className = "toast-action";
            action.href = options.action.href;
            action.textContent = options.action.label || "";
            body.appendChild(action);
        }

        const close = document.createElement("button");
        close.type = "button";
        close.className = "toast-close";
        close.setAttribute("aria-label", t3("Close notification", "Fermer la notification", "إغلاق الإشعار"));
        close.innerHTML = '<i class="fas fa-xmark" aria-hidden="true"></i>';
        close.addEventListener("click", () => dismiss(el));

        const progress = document.createElement("span");
        progress.className = "toast-progress";
        progress.setAttribute("aria-hidden", "true");

        el.append(icon, body, close, progress);
        host.appendChild(el);

        // Auto-dismiss, paused while the user hovers or focuses the toast.
        let remaining = duration;
        let startedAt = Date.now();

        const start = () => {
            startedAt = Date.now();
            el._timer = setTimeout(() => dismiss(el), remaining);
        };

        const pause = () => {
            clearTimeout(el._timer);
            remaining -= Date.now() - startedAt;
        };

        el.addEventListener("mouseenter", pause);
        el.addEventListener("mouseleave", start);
        el.addEventListener("focusin", pause);
        el.addEventListener("focusout", start);

        start();

        return el;
    }

    window.SNF.toast = toast;

    /* =========================
       2b. CONFIRM DIALOG
       SNF.confirm({ title, message, confirmLabel, cancelLabel, tone })
       resolves to true / false. Uses the native <dialog> element.
    ========================= */

    window.SNF.confirm = (options = {}) => new Promise((resolve) => {
        const message = options.message || "";

        if (typeof HTMLDialogElement === "undefined") {
            resolve(window.confirm(message || options.title || ""));
            return;
        }

        const tone = ICONS[options.tone] ? options.tone : "warning";

        const dialog = document.createElement("dialog");
        dialog.className = `confirm-dialog confirm-${tone}`;
        dialog.setAttribute("aria-labelledby", "confirmTitle");

        const icon = document.createElement("span");
        icon.className = "confirm-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.innerHTML = `<i class="fas ${options.icon || ICONS[tone]}"></i>`;

        const title = document.createElement("h2");
        title.id = "confirmTitle";
        title.className = "confirm-title";
        title.textContent = options.title || t3("Are you sure?", "Êtes-vous sûr ?", "هل أنت متأكد؟");

        const text = document.createElement("p");
        text.className = "confirm-message";
        text.textContent = message;

        const actions = document.createElement("div");
        actions.className = "confirm-actions";

        const cancel = document.createElement("button");
        cancel.type = "button";
        cancel.className = "btn btn-ghost";
        cancel.textContent = options.cancelLabel || t3("Go back", "Retour", "رجوع");

        const confirm = document.createElement("button");
        confirm.type = "button";
        confirm.className = tone === "error" || tone === "warning" ? "btn btn-danger" : "btn btn-primary";
        confirm.textContent = options.confirmLabel || t3("Confirm", "Confirmer", "تأكيد");

        actions.append(cancel, confirm);
        dialog.append(icon, title, text, actions);
        document.body.appendChild(dialog);

        let settled = false;

        const finish = (value) => {
            if (settled) return;

            settled = true;
            dialog.close();
            dialog.remove();
            resolve(value);
        };

        cancel.addEventListener("click", () => finish(false));
        confirm.addEventListener("click", () => finish(true));
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            finish(false);
        });
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) finish(false);
        });

        dialog.showModal();
        cancel.focus();
    });

    /* =========================
       3. FLASH (toast that survives a page change)
    ========================= */

    const FLASH_KEY = "snf_flash";

    window.SNF.flash = (type, message, options = {}) => {
        try {
            const queue = JSON.parse(sessionStorage.getItem(FLASH_KEY) || "[]");

            queue.push({ type, message, options });
            sessionStorage.setItem(FLASH_KEY, JSON.stringify(queue));
        } catch (error) {
            toast(type, message, options);
        }
    };

    function showFlash() {
        try {
            const raw = sessionStorage.getItem(FLASH_KEY);

            if (!raw) return;

            sessionStorage.removeItem(FLASH_KEY);

            JSON.parse(raw).forEach(({ type, message, options }) => {
                toast(type, message, options || {});
            });
        } catch (error) {
            sessionStorage.removeItem(FLASH_KEY);
        }
    }

    /* =========================
       4. INLINE FORM VALIDATION
       Forms with the "novalidate" attribute are checked here, so
       errors look the same everywhere instead of browser bubbles.
    ========================= */

    const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function clearInvalid(input) {
        if (!input) return;

        input.classList.remove("is-invalid");
        input.removeAttribute("aria-invalid");
        input.closest(".checkbox-label")?.classList.remove("is-invalid");

        const errorId = input.getAttribute("aria-describedby");

        if (errorId && errorId.endsWith("-error")) {
            document.getElementById(errorId)?.remove();
            input.removeAttribute("aria-describedby");
        }
    }

    function setInvalid(input, message) {
        if (!input) return;

        clearInvalid(input);

        input.classList.add("is-invalid");
        input.setAttribute("aria-invalid", "true");

        const label = input.closest(".checkbox-label");

        if (label) label.classList.add("is-invalid");

        if (!message) return;

        if (!input.id) {
            input.id = `field-${Math.random().toString(36).slice(2, 8)}`;
        }

        const error = document.createElement("p");
        error.className = "field-error";
        error.id = `${input.id}-error`;
        error.textContent = message;

        const anchor = label || input.closest(".password-field") || input;

        anchor.insertAdjacentElement("afterend", error);
        input.setAttribute("aria-describedby", error.id);
    }

    window.SNF.setInvalid = setInvalid;
    window.SNF.clearInvalid = clearInvalid;

    function checkForm(form) {
        let firstInvalid = null;

        form.querySelectorAll("input, select, textarea").forEach((field) => {
            if (field.disabled || field.type === "hidden" || field.type === "radio") return;
            if (field.closest("[hidden]")) return;

            clearInvalid(field);

            const value = (field.value || "").trim();
            let message = "";

            if (field.type === "checkbox") {
                if (field.required && !field.checked) {
                    message = t3(
                        "Please accept to continue.",
                        "Veuillez accepter pour continuer.",
                        "يرجى الموافقة للمتابعة."
                    );
                }
            } else if (field.required && !value) {
                message = t3(
                    "This field is required.",
                    "Ce champ est obligatoire.",
                    "هذا الحقل مطلوب."
                );
            } else if (value && field.type === "email" && !EMAIL_PATTERN.test(value)) {
                message = t3(
                    "Enter a valid email address.",
                    "Saisissez une adresse e-mail valide.",
                    "أدخل بريداً إلكترونياً صحيحاً."
                );
            } else if (value && field.minLength > 0 && value.length < field.minLength) {
                message = t3(
                    `Use at least ${field.minLength} characters.`,
                    `Utilisez au moins ${field.minLength} caractères.`,
                    `استخدم ${field.minLength} أحرف على الأقل.`
                );
            }

            if (message) {
                setInvalid(field, message);
                firstInvalid = firstInvalid || field;
            }
        });

        return firstInvalid;
    }

    document.addEventListener("submit", (event) => {
        const form = event.target;

        if (!(form instanceof HTMLFormElement) || !form.noValidate) return;

        const firstInvalid = checkForm(form);

        if (!firstInvalid) return;

        event.preventDefault();
        event.stopImmediatePropagation();

        toast("error", t3(
            "Please check the highlighted fields.",
            "Veuillez vérifier les champs en surbrillance.",
            "يرجى التحقق من الحقول المحددة."
        ));

        firstInvalid.focus();
    }, true);

    ["input", "change"].forEach((type) => {
        document.addEventListener(type, (event) => {
            if (event.target.classList?.contains("is-invalid")) {
                clearInvalid(event.target);
            }
        }, true);
    });

    /* =========================
       5. INIT
    ========================= */

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", showFlash);
    } else {
        showFlash();
    }
})();