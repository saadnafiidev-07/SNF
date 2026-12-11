/* =========================================================
   SNF - CART & CHECKOUT JAVASCRIPT
   Shopping Cart / Coupon / Checkout / Orders
========================================================= */

"use strict";

(() => {
    const CART_KEY = "snf_cart";
    const PRODUCTS_KEY = "snf_products";
    const ORDERS_KEY = "snf_orders";
    const USER_KEY = "snf_current_user";
    const COUPON_KEY = "snf_coupon";

    const SHIPPING_COST = 40;
    const FREE_SHIPPING_LIMIT = 500;

    const read = (key, fallback) => {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.error("SNF storage error:", error);
            return fallback;
        }
    };

    const save = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));

        if (key === CART_KEY) {
            window.dispatchEvent(new CustomEvent("snf:cartUpdated"));
        }
    };

    const getCart = () => read(CART_KEY, []);

    const getProducts = () => read(PRODUCTS_KEY, []);

    const getLanguage = () => localStorage.getItem("snf_language") || "en";

    const getText = (en, fr, ar) => {
        const language = getLanguage();

        if (language === "fr") return fr;
        if (language === "ar") return ar;

        return en;
    };

    const formatPrice = (price) => {
        return `${Number(price).toFixed(2)} MAD`;
    };

    const getProduct = (productId) => {
        return getProducts().find((product) => {
            return Number(product.id) === Number(productId);
        });
    };

    const getProductName = (product) => {
        const language = getLanguage();

        // Current SNF product records store names as { en, fr, ar }.
        if (product.name && typeof product.name === "object") {
            return product.name[language] || product.name.en || "Product";
        }

        // Backward compatibility with older product records.
        if (language === "fr") {
            return product.nameFr || product.name || "Produit";
        }

        if (language === "ar") {
            return product.nameAr || product.name || "منتج";
        }

        return product.name || "Product";
    };

    const getProductImagePath = (image) => {
        if (!image) return "../assets/images/placeholder.jpg";

        if (/^(https?:)?\/\//i.test(image) || image.startsWith("../")) {
            return image;
        }

        return `../assets/images/products/${image}`;
    };

    const notifyCartUpdated = () => {
        window.dispatchEvent(new CustomEvent("snf:cartUpdated"));
    };

    /* =========================
       1. CART CALCULATIONS
    ========================= */

    function calculateCart() {
        const cart = getCart();

        const subtotal = cart.reduce((total, item) => {
            const product = getProduct(item.productId);

            if (!product) return total;

            return total + Number(product.price) * Number(item.quantity);
        }, 0);

        const coupon = read(COUPON_KEY, null);

        let discount = 0;

        if (coupon && coupon.code === "SNF10") {
            discount = subtotal * 0.10;
        }

        const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT
            ? 0
            : SHIPPING_COST;

        const total = Math.max(0, subtotal - discount + shipping);

        return {
            subtotal,
            discount,
            shipping,
            total
        };
    }

    /* =========================
       2. CART ITEM ELEMENT
    ========================= */

    function createCartItem(item) {
        const product = getProduct(item.productId);

        if (!product) return null;

        const wrapper = document.createElement("article");
        wrapper.className = "cart-item";
        wrapper.dataset.productId = product.id;

        const image = document.createElement("img");
        image.src = getProductImagePath(product.image);
        image.alt = getProductName(product);
        image.loading = "lazy";

        image.onerror = () => {
            image.onerror = null;
            image.src = "../assets/images/placeholder.jpg";
        };

        const info = document.createElement("div");

        const name = document.createElement("h3");
        name.textContent = getProductName(product);

        const unitPrice = document.createElement("p");
        unitPrice.textContent = formatPrice(product.price);

        const lineTotal = document.createElement("p");
        lineTotal.className = "cart-item-price";
        lineTotal.textContent = formatPrice(product.price * item.quantity);

        info.append(name, unitPrice, lineTotal);

        const actions = document.createElement("div");
        actions.className = "cart-item-actions";

        const quantityLabel = document.createElement("label");
        quantityLabel.textContent = getText("Quantity", "Quantité", "الكمية");

        const quantity = document.createElement("input");
        quantity.type = "number";
        quantity.min = "1";
        quantity.max = String(product.stock);
        quantity.value = String(item.quantity);
        quantity.setAttribute("aria-label", getText("Quantity", "Quantité", "الكمية"));

        quantity.addEventListener("change", () => {
            updateQuantity(product.id, quantity.value);
        });

        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "cart-remove";
        removeButton.setAttribute("aria-label", getText("Remove item", "Supprimer", "حذف"));
        removeButton.innerHTML = '<i class="fas fa-trash"></i>';

        removeButton.addEventListener("click", () => {
            removeFromCart(product.id);
        });

        actions.append(quantityLabel, quantity, removeButton);
        wrapper.append(image, info, actions);

        return wrapper;
    }

    /* =========================
       3. RENDER CART
    ========================= */

    function renderCart() {
        const container = document.getElementById("cartItems");

        if (!container) return;

        const cart = getCart();

        container.replaceChildren();

        const validCart = cart.filter((item) => getProduct(item.productId));

        if (validCart.length !== cart.length) {
            save(CART_KEY, validCart);
        }

        if (!validCart.length) {
            const empty = document.createElement("div");
            empty.className = "empty-state";

            const icon = document.createElement("i");
            icon.className = "fas fa-shopping-bag";

            const heading = document.createElement("h3");
            heading.textContent = getText(
                "Your cart is empty",
                "Votre panier est vide",
                "سلة التسوق فارغة"
            );

            const description = document.createElement("p");
            description.textContent = getText(
                "Discover our products and add your favourites.",
                "Découvrez nos produits et ajoutez vos favoris.",
                "اكتشف منتجاتنا وأضف ما يعجبك إلى سلتك."
            );

            const link = document.createElement("a");
            link.href = "shop.html";
            link.className = "btn btn-primary";
            link.textContent = getText("Continue Shopping", "Continuer vos achats", "مواصلة التسوق");

            empty.append(icon, heading, description, link);
            container.appendChild(empty);
        } else {
            validCart.forEach((item) => {
                const element = createCartItem(item);

                if (element) {
                    container.appendChild(element);
                }
            });
        }

        renderCartSummary();

        const checkoutButton = document.getElementById("checkoutButton");

        if (checkoutButton) {
            checkoutButton.disabled = validCart.length === 0;
        }

        notifyCartUpdated();
    }

    /* =========================
       4. CART SUMMARY
    ========================= */

    function renderCartSummary() {
        const totals = calculateCart();

        const subtotal = document.getElementById("cartSubtotal");
        const shipping = document.getElementById("cartShipping");
        const discount = document.getElementById("cartDiscount");
        const total = document.getElementById("cartTotal");

        if (subtotal) subtotal.textContent = formatPrice(totals.subtotal);
        if (shipping) shipping.textContent = formatPrice(totals.shipping);
        if (discount) discount.textContent = `-${formatPrice(totals.discount)}`;
        if (total) total.textContent = formatPrice(totals.total);

        const message = document.getElementById("couponMessage");

        if (message && read(COUPON_KEY, null)) {
            message.textContent = getText(
                "Coupon SNF10 applied: 10% discount.",
                "Code SNF10 appliqué : réduction de 10 %.",
                "تم تطبيق رمز SNF10: خصم 10٪."
            );

            message.className = "success";
        }
    }

    /* =========================
       5. UPDATE QUANTITY
    ========================= */

    function notify(type, message, options) {
        if (window.SNF && window.SNF.toast) {
            window.SNF.toast(type, message, options);
        } else {
            alert(message);
        }
    }

    function updateQuantity(productId, newQuantity) {
        const cart = getCart();
        const product = getProduct(productId);

        if (!product) return;

        const quantity = Math.floor(Number(newQuantity));

        if (!Number.isFinite(quantity) || quantity < 1) {
            return renderCart();
        }

        if (quantity > product.stock) {
            notify("warning", getText(
                `Only ${product.stock} available for this product.`,
                `Seulement ${product.stock} disponible(s) pour ce produit.`,
                `المتوفر ${product.stock} فقط من هذا المنتج.`
            ), { title: getProductName(product) });

            return renderCart();
        }

        const item = cart.find((entry) => {
            return Number(entry.productId) === Number(productId);
        });

        if (!item) return;

        item.quantity = quantity;

        save(CART_KEY, cart);
        renderCart();
    }

    /* =========================
       6. REMOVE PRODUCT
    ========================= */

    function removeFromCart(productId) {
        const removed = getProduct(productId);

        notify("info", removed ? getProductName(removed) : "", {
            title: getText("Removed from cart", "Retiré du panier", "تمت الإزالة من السلة")
        });

        const updatedCart = getCart().filter((item) => {
            return Number(item.productId) !== Number(productId);
        });

        save(CART_KEY, updatedCart);
        renderCart();
    }

    /* =========================
       7. CLEAR CART
    ========================= */

    function clearCart() {
        if (getCart().length) {
            notify("info", getText(
                "Your cart is now empty.",
                "Votre panier est maintenant vide.",
                "أصبحت سلتك فارغة."
            ), { title: getText("Cart cleared", "Panier vidé", "تم إفراغ السلة") });
        }

        save(CART_KEY, []);
        localStorage.removeItem(COUPON_KEY);
        renderCart();
    }

    /* =========================
       8. COUPON
    ========================= */

    function initCoupon() {
        const button = document.getElementById("applyCoupon");
        const input = document.getElementById("couponCode");

        if (!button || !input) return;

        const apply = () => {
            const code = input.value.trim().toUpperCase();

            if (!code) {
                notify("warning", getText(
                    "Enter a coupon code first.",
                    "Saisissez d'abord un code promo.",
                    "أدخل رمز الخصم أولاً."
                ));
                input.focus();
                return;
            }

            if (code === "SNF10") {
                save(COUPON_KEY, {
                    code: "SNF10",
                    discount: 10
                });

                notify("success", getText(
                    "Coupon applied. You saved 10%.",
                    "Code appliqué. Vous économisez 10 %.",
                    "تم تطبيق الرمز. وفّرت 10٪."
                ), { title: "SNF10" });

                renderCartSummary();
            } else {
                localStorage.removeItem(COUPON_KEY);

                notify("error", getText(
                    "This coupon code is not valid.",
                    "Ce code promo n'est pas valide.",
                    "رمز الخصم هذا غير صالح."
                ));

                renderCartSummary();
            }
        };

        button.addEventListener("click", apply);

        input.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                event.preventDefault();
                apply();
            }
        });
    }

    /* =========================
       9. CHECKOUT SUMMARY
    ========================= */

    function renderCheckout() {
        const container = document.getElementById("checkoutItems");

        if (!container) return;

        const cart = getCart();

        container.replaceChildren();

        cart.forEach((item) => {
            const product = getProduct(item.productId);

            if (!product) return;

            const row = document.createElement("div");
            row.className = "checkout-item";

            const name = document.createElement("span");
            name.textContent = `${getProductName(product)} × ${item.quantity}`;

            const price = document.createElement("strong");
            price.textContent = formatPrice(product.price * item.quantity);

            row.append(name, price);
            container.appendChild(row);
        });

        const totals = calculateCart();

        const subtotal = document.getElementById("checkoutSubtotal");
        const shipping = document.getElementById("checkoutShipping");
        const total = document.getElementById("checkoutTotal");

        if (subtotal) subtotal.textContent = formatPrice(totals.subtotal);
        if (shipping) shipping.textContent = formatPrice(totals.shipping);
        if (total) total.textContent = formatPrice(totals.total);
    }

    /* =========================
       10. CHECKOUT VALIDATION
    ========================= */

    function initCheckout() {
        const form = document.getElementById("checkoutForm");

        if (!form) return;

        const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
        const cardFields = document.getElementById("cardPaymentFields");

        function updatePaymentFields() {
            if (!cardFields) return;

            const selected = document.querySelector('input[name="paymentMethod"]:checked');
            const isCard = selected?.value === "card";

            cardFields.hidden = !isCard;

            cardFields.querySelectorAll("input").forEach((input) => {
                input.required = isCard;
            });
        }

        paymentRadios.forEach((radio) => {
            radio.addEventListener("change", updatePaymentFields);
        });

        updatePaymentFields();

        document.getElementById("cancelOrderBtn")?.addEventListener("click", async () => {
            const hasCart = getCart().length > 0;

            const confirmed = await window.SNF.confirm({
                title: getText("Cancel this order?", "Annuler cette commande ?", "هل تريد إلغاء هذا الطلب؟"),
                message: hasCart
                    ? getText(
                        "The details you entered will be cleared. Your cart stays as it is.",
                        "Les informations saisies seront effacées. Votre panier est conservé.",
                        "سيتم مسح البيانات التي أدخلتها. ستبقى سلتك كما هي."
                    )
                    : getText(
                        "The details you entered will be cleared.",
                        "Les informations saisies seront effacées.",
                        "سيتم مسح البيانات التي أدخلتها."
                    ),
                confirmLabel: getText("Yes, cancel order", "Oui, annuler", "نعم، إلغاء الطلب"),
                cancelLabel: getText("Keep checking out", "Continuer ma commande", "متابعة الطلب"),
                tone: "warning"
            });

            if (!confirmed) return;

            form.reset();
            updatePaymentFields();

            window.SNF.flash("info", getText(
                "Your order was cancelled. Your cart is still saved.",
                "Votre commande a été annulée. Votre panier est conservé.",
                "تم إلغاء طلبك. سلتك ما زالت محفوظة."
            ), { title: getText("Order cancelled", "Commande annulée", "تم إلغاء الطلب") });

            window.location.href = hasCart ? "cart.html" : "shop.html";
        });

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const message = document.getElementById("checkoutMessage");
            const cart = getCart();

            if (!cart.length) {
                showCheckoutMessage(
                    message,
                    getText(
                        "Your cart is empty.",
                        "Votre panier est vide.",
                        "سلة التسوق فارغة."
                    ),
                    "error"
                );
                return;
            }

            const firstName = document.getElementById("firstName")?.value.trim() || "";
            const lastName = document.getElementById("lastName")?.value.trim() || "";
            const email = document.getElementById("checkoutEmail")?.value.trim() || "";
            const phone = document.getElementById("phone")?.value.trim() || "";
            const address = document.getElementById("address")?.value.trim() || "";
            const city = document.getElementById("city")?.value.trim() || "";
            const postalCode = document.getElementById("postalCode")?.value.trim() || "";
            const country = document.getElementById("country")?.value.trim() || "";
            const terms = document.getElementById("acceptTerms");
            const payment = document.querySelector('input[name="paymentMethod"]:checked');

            if (!firstName || !lastName || !email || !phone || !address || !city || !country) {
                showCheckoutMessage(
                    message,
                    getText(
                        "Please complete all required fields.",
                        "Veuillez remplir tous les champs obligatoires.",
                        "يرجى ملء جميع الحقول المطلوبة."
                    ),
                    "error"
                );
                return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showCheckoutMessage(
                    message,
                    getText(
                        "Please enter a valid email address.",
                        "Veuillez saisir un e-mail valide.",
                        "يرجى إدخال بريد إلكتروني صحيح."
                    ),
                    "error"
                );
                return;
            }

            if (terms && !terms.checked) {
                showCheckoutMessage(
                    message,
                    getText(
                        "Please accept the terms and conditions.",
                        "Veuillez accepter les conditions générales.",
                        "يرجى الموافقة على الشروط والأحكام."
                    ),
                    "error"
                );
                return;
            }

            if (!payment) {
                showCheckoutMessage(
                    message,
                    getText(
                        "Please select a payment method.",
                        "Veuillez choisir un mode de paiement.",
                        "يرجى اختيار طريقة الدفع."
                    ),
                    "error"
                );
                return;
            }

            if (payment.value === "card") {
                const cardName = document.getElementById("cardName")?.value.trim() || "";
                const cardNumber = document.getElementById("cardNumber")?.value.replace(/\s/g, "") || "";
                const cardExpiry = document.getElementById("cardExpiry")?.value.trim() || "";
                const cardCvv = document.getElementById("cardCvv")?.value.trim() || "";

                if (!cardName || !cardNumber || !cardExpiry || !cardCvv) {
                    showCheckoutMessage(
                        message,
                        getText(
                            "Please complete the card details.",
                            "Veuillez compléter les informations de la carte.",
                            "يرجى إكمال معلومات البطاقة."
                        ),
                        "error"
                    );
                    return;
                }

                if (!/^\d{12,19}$/.test(cardNumber) || !/^\d{3,4}$/.test(cardCvv)) {
                    if (!/^\d{12,19}$/.test(cardNumber)) window.SNF.setInvalid(document.getElementById("cardNumber"));
                    if (!/^\d{3,4}$/.test(cardCvv)) window.SNF.setInvalid(document.getElementById("cardCvv"));

                    showCheckoutMessage(
                        message,
                        getText(
                            "Please check your card details.",
                            "Veuillez vérifier les informations de votre carte.",
                            "يرجى التحقق من معلومات البطاقة."
                        ),
                        "error"
                    );
                    return;
                }
            }

            // Demo checkout only. No real payment is processed.
            const totals = calculateCart();

            const order = {
                id: `SNF-${Date.now()}`,
                createdAt: new Date().toISOString(),
                customer: {
                    firstName,
                    lastName,
                    email,
                    phone,
                    address,
                    city,
                    postalCode,
                    country
                },
                items: cart.map((item) => {
                    const product = getProduct(item.productId);

                    return {
                        productId: item.productId,
                        name: product ? getProductName(product) : "Product",
                        price: product ? product.price : 0,
                        quantity: item.quantity
                    };
                }),
                subtotal: totals.subtotal,
                shipping: totals.shipping,
                discount: totals.discount,
                total: totals.total,
                paymentMethod: payment.value,
                status: "Pending"
            };

            const orders = read(ORDERS_KEY, []);
            orders.push(order);
            save(ORDERS_KEY, orders);

            // Clear cart after saving the demo order.
            save(CART_KEY, []);
            localStorage.removeItem(COUPON_KEY);

            const signedIn = Boolean(read(USER_KEY, null));

            if (window.SNF && window.SNF.flash) {
                window.SNF.flash("success", getText(
                    `Your demo order ${order.id} has been placed.`,
                    `Votre commande démo ${order.id} a été enregistrée.`,
                    `تم تسجيل طلبك التجريبي ${order.id}.`
                ), {
                    title: getText("Order confirmed", "Commande confirmée", "تم تأكيد الطلب"),
                    duration: 8000,
                    action: signedIn
                        ? {
                            label: getText("View my orders", "Voir mes commandes", "عرض طلباتي"),
                            href: "account.html"
                        }
                        : null
                });
            }

            form.reset();
            renderCheckout();

            setTimeout(() => {
                window.location.href = signedIn ? "account.html" : "shop.html";
            }, 400);
        });
    }

    function showCheckoutMessage(element, text, type) {
        notify(type, text);

        if (element) {
            element.textContent = "";
            element.className = "";
        }

    }

    /* =========================
       11. ACCOUNT ORDERS
    ========================= */

    function renderAccountOrders() {
        const container = document.getElementById("accountOrders");

        if (!container) return;

        const user = read(USER_KEY, null);
        const orders = read(ORDERS_KEY, []);

        container.replaceChildren();

        const userOrders = user
            ? orders.filter((order) => order.customer.email.toLowerCase() === user.email.toLowerCase())
            : orders;

        if (!userOrders.length) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = getText(
                "You have no orders yet.",
                "Vous n'avez pas encore de commandes.",
                "ليست لديك أي طلبات حالياً."
            );

            container.appendChild(empty);
            return;
        }

        userOrders.slice().reverse().forEach((order) => {
            const card = document.createElement("article");
            card.className = "order-card";

            const title = document.createElement("h3");
            title.textContent = order.id;

            const date = document.createElement("p");
            date.textContent = new Date(order.createdAt).toLocaleDateString();

            const total = document.createElement("p");
            total.textContent = `${getText("Total", "Total", "المجموع")}: ${formatPrice(order.total)}`;

            const status = document.createElement("p");
            status.textContent = `${getText("Status", "Statut", "الحالة")}: ${order.status}`;

            const items = document.createElement("p");
            items.textContent = order.items
                .map((item) => `${item.name} × ${item.quantity}`)
                .join(", ");

            card.append(title, date, items, total, status);
            container.appendChild(card);
        });
    }

    /* =========================
       12. INITIALIZE
    ========================= */

    function showAdvice() {
        if (document.getElementById("cartItems")) {
            const totals = calculateCart();

            if (totals.subtotal > 0 && totals.subtotal < FREE_SHIPPING_LIMIT) {
                const missing = formatPrice(FREE_SHIPPING_LIMIT - totals.subtotal);

                notify("info", getText(
                    `Add ${missing} more to get free shipping.`,
                    `Ajoutez ${missing} pour profiter de la livraison gratuite.`,
                    `أضف ${missing} للحصول على شحن مجاني.`
                ), { title: getText("Free shipping", "Livraison gratuite", "شحن مجاني") });
            }
        }

        if (document.getElementById("checkoutForm") && !read(USER_KEY, null)) {
            notify("info", getText(
                "Sign in so this order shows up in your account.",
                "Connectez-vous pour retrouver cette commande dans votre compte.",
                "سجّل الدخول لتظهر هذه الطلبية في حسابك."
            ), {
                title: getText("Have an account?", "Vous avez un compte ?", "لديك حساب؟"),
                action: {
                    label: getText("Log in", "Se connecter", "تسجيل الدخول"),
                    href: "login.html?redirect=checkout.html"
                }
            });
        }
    }

    function init() {
        renderCart();
        showAdvice();
        initCoupon();
        renderCheckout();
        initCheckout();
        renderAccountOrders();

        document.getElementById("clearCart")?.addEventListener("click", () => {
            clearCart();
        });

        document.addEventListener("snf:languageChanged", () => {
            renderCart();
            renderCheckout();
            renderAccountOrders();
        });
    }

    document.addEventListener("DOMContentLoaded", init);

    // Functions available to other SNF scripts if needed.
    window.SNF = window.SNF || {};
    window.SNF.renderCart = renderCart;
    window.SNF.calculateCart = calculateCart;
    window.SNF.updateCartQuantity = updateQuantity;
    window.SNF.removeFromCart = removeFromCart;

})();