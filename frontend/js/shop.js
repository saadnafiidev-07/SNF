/* =========================================================
   SNF - SHOP.JS
   Products, Shop, Filters, Wishlist and Product Details
========================================================= */

(() => {
    "use strict";

    /* =========================
       1. STORAGE KEYS
    ========================= */

    const PRODUCTS_KEY = "snf_products";
    const WISHLIST_KEY = "snf_wishlist";
    const CART_KEY = "snf_cart";

    const PRODUCTS_PER_PAGE = 8;

    let currentPage = 1;
    let filteredProducts = [];

    /* =========================
       2. DEFAULT PRODUCTS
    ========================= */

    const defaultProducts = [
        {
            id: 1,
            name: {
                en: "Wireless Headphones",
                fr: "Casque sans fil",
                ar: "سماعات لاسلكية"
            },
            description: {
                en: "High-quality wireless headphones with clear sound and comfortable design.",
                fr: "Casque sans fil de haute qualité avec un son clair et un design confortable.",
                ar: "سماعات لاسلكية بجودة عالية وصوت واضح وتصميم مريح."
            },
            category: "electronics",
            price: 299,
            oldPrice: 399,
            rating: 4.8,
            reviews: 124,
            stock: 15,
            image: "headphones.jpg",
            featured: true
        },
        {
            id: 2,
            name: {
                en: "Smart Watch",
                fr: "Montre connectée",
                ar: "ساعة ذكية"
            },
            description: {
                en: "Smart watch with fitness tracking and modern features.",
                fr: "Montre connectée avec suivi sportif et fonctionnalités modernes.",
                ar: "ساعة ذكية بتتبع النشاط الرياضي وميزات حديثة."
            },
            category: "electronics",
            price: 499,
            oldPrice: 599,
            rating: 4.7,
            reviews: 98,
            stock: 12,
            image: "smart-watch.jpg",
            featured: true
        },
        {
            id: 3,
            name: {
                en: "Casual Sneakers",
                fr: "Baskets décontractées",
                ar: "حذاء رياضي"
            },
            description: {
                en: "Comfortable everyday sneakers with a stylish design.",
                fr: "Baskets confortables pour tous les jours avec un design élégant.",
                ar: "حذاء رياضي مريح للاستعمال اليومي بتصميم أنيق."
            },
            category: "fashion",
            price: 349,
            oldPrice: 429,
            rating: 4.6,
            reviews: 76,
            stock: 20,
            image: "sneakers.jpg",
            featured: true
        },
        {
            id: 4,
            name: {
                en: "Travel Backpack",
                fr: "Sac à dos de voyage",
                ar: "حقيبة ظهر للسفر"
            },
            description: {
                en: "Spacious and durable backpack for travel and everyday use.",
                fr: "Sac à dos spacieux et résistant pour les voyages et le quotidien.",
                ar: "حقيبة ظهر واسعة ومتينة للسفر والاستعمال اليومي."
            },
            category: "accessories",
            price: 229,
            oldPrice: 279,
            rating: 4.5,
            reviews: 63,
            stock: 18,
            image: "backpack.jpg",
            featured: true
        },
        {
            id: 5,
            name: {
                en: "Modern Desk Lamp",
                fr: "Lampe de bureau moderne",
                ar: "مصباح مكتب عصري"
            },
            description: {
                en: "Minimalist desk lamp suitable for work and study.",
                fr: "Lampe de bureau minimaliste idéale pour le travail et les études.",
                ar: "مصباح مكتب بتصميم بسيط مناسب للعمل والدراسة."
            },
            category: "home",
            price: 179,
            oldPrice: 219,
            rating: 4.4,
            reviews: 45,
            stock: 10,
            image: "desk-lamp.jpg",
            featured: true
        },
        {
            id: 6,
            name: {
                en: "Bluetooth Speaker",
                fr: "Enceinte Bluetooth",
                ar: "مكبر صوت بلوتوث"
            },
            description: {
                en: "Portable Bluetooth speaker with powerful sound.",
                fr: "Enceinte Bluetooth portable avec un son puissant.",
                ar: "مكبر صوت بلوتوث محمول بصوت قوي."
            },
            category: "electronics",
            price: 259,
            oldPrice: 319,
            rating: 4.8,
            reviews: 112,
            stock: 0,
            image: "speaker.jpg",
            featured: true
        },
        {
            id: 7,
            name: {
                en: "Classic Sunglasses",
                fr: "Lunettes de soleil classiques",
                ar: "نظارات شمسية كلاسيكية"
            },
            description: {
                en: "Classic sunglasses with a lightweight frame.",
                fr: "Lunettes de soleil classiques avec une monture légère.",
                ar: "نظارات شمسية كلاسيكية بإطار خفيف."
            },
            category: "accessories",
            price: 149,
            oldPrice: 199,
            rating: 4.3,
            reviews: 39,
            stock: 25,
            image: "sunglasses.jpg",
            featured: false
        },
        {
            id: 8,
            name: {
                en: "Coffee Set",
                fr: "Service à café",
                ar: "طقم القهوة"
            },
            description: {
                en: "Elegant coffee set for your home and special occasions.",
                fr: "Service à café élégant pour votre maison et vos occasions spéciales.",
                ar: "طقم قهوة أنيق لمنزلك ومناسباتك الخاصة."
            },
            category: "home",
            price: 199,
            oldPrice: 249,
            rating: 4.6,
            reviews: 58,
            stock: 14,
            image: "coffee-set.jpg",
            featured: false
        }
    ];

    /* =========================
       3. GENERAL HELPERS
    ========================= */

    function getLanguage() {
        const savedLanguage = localStorage.getItem("snf_language");

        if (savedLanguage) {
            return savedLanguage;
        }

        return document.documentElement.lang || "en";
    }

    function getText(value) {
        if (typeof value === "string") {
            return value;
        }

        const language = getLanguage();

        return value?.[language] || value?.en || "";
    }

    function getProducts() {
        try {
            const storedProducts = localStorage.getItem(PRODUCTS_KEY);

            if (!storedProducts) {
                localStorage.setItem(
                    PRODUCTS_KEY,
                    JSON.stringify(defaultProducts)
                );

                return defaultProducts;
            }

            const products = JSON.parse(storedProducts);

            return Array.isArray(products) && products.length
                ? products
                : defaultProducts;

        } catch (error) {
            console.error("SNF: Could not read products:", error);
            return defaultProducts;
        }
    }

    function saveProducts(products) {
        localStorage.setItem(
            PRODUCTS_KEY,
            JSON.stringify(products)
        );
    }

    function getWishlist() {
        try {
            const wishlist = JSON.parse(
                localStorage.getItem(WISHLIST_KEY) || "[]"
            );

            return Array.isArray(wishlist) ? wishlist : [];

        } catch {
            return [];
        }
    }

    function saveWishlist(wishlist) {
        localStorage.setItem(
            WISHLIST_KEY,
            JSON.stringify(wishlist)
        );
    }

    function getCart() {
        try {
            const cart = JSON.parse(
                localStorage.getItem(CART_KEY) || "[]"
            );

            return Array.isArray(cart) ? cart : [];

        } catch {
            return [];
        }
    }

    function formatPrice(price) {
        return `${Number(price || 0).toFixed(2)} MAD`;
    }

    function getImagePath(image) {
        if (!image) {
            return "../assets/images/placeholder.jpg";
        }

        if (
            image.startsWith("http://") ||
            image.startsWith("https://") ||
            image.startsWith("../") ||
            image.startsWith("/")
        ) {
            return image;
        }

        return `../assets/images/products/${image}`;
    }

    function getTranslation(key, fallback) {
        return window.SNF?.translate?.(key) || fallback;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, character => {
            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entities[character];
        });
    }

    /* =========================
       4. CART FUNCTIONS
    ========================= */

    function updateCartCount() {
        const cart = getCart();

        const totalQuantity = cart.reduce(
            (total, item) => total + Number(item.quantity || 0),
            0
        );

        document.querySelectorAll("#cartCount").forEach(element => {
            element.textContent = totalQuantity;
            element.hidden = totalQuantity === 0;
        });

        window.dispatchEvent(
            new CustomEvent("snf:cartUpdated")
        );
    }

    function notify(type, message, options) {
        if (window.SNF && window.SNF.toast) {
            window.SNF.toast(type, message, options);
        } else {
            alert(message);
        }
    }

    function t3(en, fr, ar) {
        return window.SNF && window.SNF.t3 ? window.SNF.t3(en, fr, ar) : en;
    }

    function addToCart(productId, quantity = 1) {
        const products = getProducts();

        const product = products.find(
            item => Number(item.id) === Number(productId)
        );

        if (!product) {
            return;
        }

        if (Number(product.stock) <= 0) {
            notify("error", t3(
                "This product is out of stock.",
                "Ce produit est en rupture de stock.",
                "هذا المنتج غير متوفر حالياً."
            ), { title: getText(product.name) });

            return;
        }

        const cart = getCart();

        const existingItem = cart.find(
            item => Number(item.productId) === Number(productId)
        );

        const requestedQuantity = Math.max(
            1,
            Number(quantity) || 1
        );

        if (existingItem) {
            existingItem.quantity += requestedQuantity;
        } else {
            cart.push({
                productId: Number(productId),
                quantity: requestedQuantity
            });
        }

        const cartItem = cart.find(
            item => Number(item.productId) === Number(productId)
        );

        let capped = false;

        if (cartItem.quantity > product.stock) {
            cartItem.quantity = product.stock;
            capped = true;
        }

        localStorage.setItem(
            CART_KEY,
            JSON.stringify(cart)
        );

        updateCartCount();

        const cartAction = {
            label: t3("View cart", "Voir le panier", "عرض السلة"),
            href: "cart.html"
        };

        if (capped) {
            notify("warning", t3(
                `Only ${product.stock} in stock, so the quantity was adjusted.`,
                `Seulement ${product.stock} en stock : la quantité a été ajustée.`,
                `المتوفر ${product.stock} فقط، لذلك تم تعديل الكمية.`
            ), { title: getText(product.name), action: cartAction });
        } else {
            notify("success", getText(product.name), {
                title: getTranslation("product.addedToCart", "Product added to cart!"),
                action: cartAction
            });
        }
    }

    /* =========================
       5. WISHLIST FUNCTIONS
    ========================= */

    function toggleWishlist(productId) {
        let wishlist = getWishlist();

        const id = Number(productId);

        const removing = wishlist.includes(id);

        if (removing) {
            wishlist = wishlist.filter(item => item !== id);
        } else {
            wishlist.push(id);
        }

        saveWishlist(wishlist);

        if (removing) {
            notify("info", t3(
                "Removed from your wishlist.",
                "Retiré de votre liste de souhaits.",
                "تمت الإزالة من قائمة الأمنيات."
            ));
        } else {
            notify("success", t3(
                "Saved to your wishlist.",
                "Ajouté à votre liste de souhaits.",
                "تمت الإضافة إلى قائمة الأمنيات."
            ), {
                action: {
                    label: t3("View wishlist", "Voir la liste", "عرض القائمة"),
                    href: "account.html"
                }
            });
        }

        updateWishlistButtons();
        renderAccountWishlist();
    }

    function updateWishlistButtons() {
        const wishlist = getWishlist();

        document.querySelectorAll("[data-wishlist]").forEach(button => {
            const productId = Number(button.dataset.wishlist);

            const isFavorite = wishlist.includes(productId);

            button.classList.toggle("active", isFavorite);

            const icon = button.querySelector("i");

            if (icon) {
                icon.classList.toggle("fas", isFavorite);
                icon.classList.toggle("far", !isFavorite);
            }

            button.setAttribute(
                "aria-label",
                isFavorite ? "Remove from wishlist" : "Add to wishlist"
            );
        });
    }

    /* =========================
       6. PRODUCT CARD
    ========================= */

    function createProductCard(product) {
        const wishlist = getWishlist();

        const isFavorite = wishlist.includes(Number(product.id));

        const isOutOfStock = Number(product.stock) <= 0;

        const oldPriceHTML = product.oldPrice
            ? `<span class="old-price">${formatPrice(product.oldPrice)}</span>`
            : "";

        const stockLabel = isOutOfStock
            ? getTranslation("product.outOfStock", "Out of stock")
            : getTranslation("product.inStock", "In stock");

        return `
            <article class="product-card">

                <div class="product-image">

                    <a href="product.html?id=${encodeURIComponent(product.id)}">
                        <img
                            src="${escapeHTML(getImagePath(product.image))}"
                            alt="${escapeHTML(getText(product.name))}"
                            loading="lazy"
                            onerror="this.onerror=null;this.src='../assets/images/placeholder.jpg';"
                        >
                    </a>

                    ${product.oldPrice ? `
                        <span class="product-badge">
                            ${getTranslation("product.sale", "Sale")}
                        </span>
                    ` : ""}

                    <button
                        type="button"
                        class="wishlist-btn ${isFavorite ? "active" : ""}"
                        data-wishlist="${product.id}"
                        aria-label="Add to wishlist"
                    >
                        <i class="${isFavorite ? "fas" : "far"} fa-heart"></i>
                    </button>

                </div>

                <div class="product-info">

                    <span class="product-category">
                        ${escapeHTML(product.category)}
                    </span>

                    <h3 class="product-name">
                        <a href="product.html?id=${encodeURIComponent(product.id)}">
                            ${escapeHTML(getText(product.name))}
                        </a>
                    </h3>

                    <div class="product-rating">
                        <span class="stars">★</span>
                        <span>${Number(product.rating || 0).toFixed(1)}</span>
                        <small>(${Number(product.reviews || 0)})</small>
                    </div>

                    <div class="product-price">
                        <strong>${formatPrice(product.price)}</strong>
                        ${oldPriceHTML}
                    </div>

                    <div class="product-stock">
                        ${escapeHTML(stockLabel)}
                    </div>

                    <button
                        type="button"
                        class="add-to-cart-btn"
                        data-add-cart="${product.id}"
                        ${isOutOfStock ? "disabled" : ""}
                    >
                        <i class="fas fa-shopping-cart"></i>
                        ${getTranslation("product.addToCart", "Add to Cart")}
                    </button>

                </div>

            </article>
        `;
    }

    /* =========================
       7. PRODUCT BUTTON EVENTS
    ========================= */

    function initProductButtons() {
        document.querySelectorAll("[data-add-cart]").forEach(button => {
            if (button.dataset.snfBound === "true") {
                return;
            }

            button.dataset.snfBound = "true";

            button.addEventListener("click", () => {
                addToCart(button.dataset.addCart);
            });
        });

        document.querySelectorAll("[data-wishlist]").forEach(button => {
            if (button.dataset.snfBound === "true") {
                return;
            }

            button.dataset.snfBound = "true";

            button.addEventListener("click", () => {
                toggleWishlist(button.dataset.wishlist);
            });
        });
    }

    /* =========================
       8. FEATURED PRODUCTS
    ========================= */

    function initFeaturedProducts() {
        const container = document.getElementById("featuredProducts");

        if (!container) {
            return;
        }

        const products = getProducts();

        const featured = products
            .filter(product => product.featured)
            .slice(0, 4);

        container.innerHTML = featured
            .map(createProductCard)
            .join("");

        initProductButtons();
    }

    /* =========================
       9. SHOP PAGE
    ========================= */

    function initShop() {
        const container = document.getElementById("shopProducts");

        if (!container) {
            return;
        }

        const searchInput = document.getElementById("shopSearch");
        const sortSelect = document.getElementById("sortProducts");
        const countElement = document.getElementById("productsCount");
        const emptyState = document.getElementById("shopEmptyState");
        const pagination = document.getElementById("shopPagination");

        function getSelectedCategory() {
            return document.querySelector(
                'input[name="category"]:checked'
            )?.value || "all";
        }

        function getSelectedRating() {
            const rating = document.querySelector(
                'input[name="rating"]:checked'
            );

            return Number(rating?.value || 0);
        }

        function getMaxPrice() {
            const priceFilter = document.getElementById("priceFilter");

            return priceFilter
                ? Number(priceFilter.value)
                : Infinity;
        }

        function getInStockOnly() {
            return document.getElementById("inStockFilter")?.checked || false;
        }

        function filterProducts() {
            const products = getProducts();

            const search = searchInput?.value
                .trim()
                .toLowerCase() || "";

            const category = getSelectedCategory();
            const rating = getSelectedRating();
            const maxPrice = getMaxPrice();
            const inStockOnly = getInStockOnly();

            filteredProducts = products.filter(product => {
                const productName = getText(product.name).toLowerCase();

                const productDescription = getText(
                    product.description
                ).toLowerCase();

                const matchesSearch =
                    productName.includes(search) ||
                    productDescription.includes(search) ||
                    product.category.toLowerCase().includes(search);

                const matchesCategory =
                    category === "all" ||
                    product.category === category;

                const matchesRating =
                    Number(product.rating) >= rating;

                const matchesPrice =
                    Number(product.price) <= maxPrice;

                const matchesStock =
                    !inStockOnly || Number(product.stock) > 0;

                return (
                    matchesSearch &&
                    matchesCategory &&
                    matchesRating &&
                    matchesPrice &&
                    matchesStock
                );
            });

            sortProducts();
        }

        function sortProducts() {
            const sortValue = sortSelect?.value || "default";

            if (sortValue === "price-low") {
                filteredProducts.sort((a, b) => a.price - b.price);
            }

            if (sortValue === "price-high") {
                filteredProducts.sort((a, b) => b.price - a.price);
            }

            if (sortValue === "rating") {
                filteredProducts.sort((a, b) => b.rating - a.rating);
            }

            if (sortValue === "name") {
                filteredProducts.sort((a, b) =>
                    getText(a.name).localeCompare(getText(b.name))
                );
            }

            render();
        }

        function renderPagination(totalPages) {
            if (!pagination) {
                return;
            }

            if (totalPages <= 1) {
                pagination.innerHTML = "";
                return;
            }

            let html = `
                <button
                    type="button"
                    id="prevPage"
                    ${currentPage === 1 ? "disabled" : ""}
                >
                    &laquo;
                </button>
            `;

            for (let page = 1; page <= totalPages; page++) {
                html += `
                    <button
                        type="button"
                        class="${page === currentPage ? "active" : ""}"
                        data-page="${page}"
                    >
                        ${page}
                    </button>
                `;
            }

            html += `
                <button
                    type="button"
                    id="nextPage"
                    ${currentPage === totalPages ? "disabled" : ""}
                >
                    &raquo;
                </button>
            `;

            pagination.innerHTML = html;

            pagination.querySelectorAll("[data-page]").forEach(button => {
                button.addEventListener("click", () => {
                    currentPage = Number(button.dataset.page);
                    render();
                });
            });

            document.getElementById("prevPage")?.addEventListener(
                "click",
                () => {
                    if (currentPage > 1) {
                        currentPage--;
                        render();
                    }
                }
            );

            document.getElementById("nextPage")?.addEventListener(
                "click",
                () => {
                    if (currentPage < totalPages) {
                        currentPage++;
                        render();
                    }
                }
            );
        }

        function render() {
            const totalProducts = filteredProducts.length;

            const totalPages = Math.ceil(
                totalProducts / PRODUCTS_PER_PAGE
            );

            if (currentPage > totalPages && totalPages > 0) {
                currentPage = totalPages;
            }

            const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;

            const visibleProducts = filteredProducts.slice(
                startIndex,
                startIndex + PRODUCTS_PER_PAGE
            );

            container.innerHTML = visibleProducts
                .map(createProductCard)
                .join("");

            if (countElement) {
                countElement.textContent = totalProducts;
            }

            if (emptyState) {
                emptyState.hidden = totalProducts !== 0;
            }

            container.hidden = totalProducts === 0;

            renderPagination(totalPages);
            initProductButtons();
            updateActiveFilters();
        }

        function updateActiveFilters() {
            const activeFilters = document.getElementById("activeFilters");

            if (!activeFilters) {
                return;
            }

            const labels = [];

            const category = getSelectedCategory();

            if (category !== "all") {
                labels.push(category);
            }

            if (getSelectedRating() > 0) {
                labels.push(`${getSelectedRating()}+ ★`);
            }

            if (getInStockOnly()) {
                labels.push(
                    getTranslation("shop.inStock", "In stock")
                );
            }

            if (searchInput?.value.trim()) {
                labels.push(searchInput.value.trim());
            }

            activeFilters.innerHTML = labels.map(label => `
                <span class="active-filter">
                    ${escapeHTML(label)}
                </span>
            `).join("");
        }

        function updatePriceLabel() {
            const priceFilter = document.getElementById("priceFilter");
            const priceValue = document.getElementById("priceValue");

            if (priceFilter && priceValue) {
                priceValue.textContent = formatPrice(priceFilter.value);
            }
        }

        function resetFilters() {
            if (searchInput) {
                searchInput.value = "";
            }

            document.querySelectorAll('input[name="category"]').forEach(input => {
                input.checked = input.value === "all";
            });

            document.querySelectorAll('input[name="rating"]').forEach(input => {
                input.checked = input.value === "0";
            });

            const priceFilter = document.getElementById("priceFilter");

            if (priceFilter) {
                priceFilter.value = priceFilter.max || 1000;
            }

            const inStockFilter = document.getElementById("inStockFilter");

            if (inStockFilter) {
                inStockFilter.checked = false;
            }

            if (sortSelect) {
                sortSelect.value = "default";
            }

            currentPage = 1;

            updatePriceLabel();
            filterProducts();
        }

        searchInput?.addEventListener("input", () => {
            currentPage = 1;
            filterProducts();
        });

        sortSelect?.addEventListener("change", () => {
            currentPage = 1;
            sortProducts();
        });

        document.querySelectorAll(
            'input[name="category"], input[name="rating"]'
        ).forEach(input => {
            input.addEventListener("change", () => {
                currentPage = 1;
                filterProducts();
            });
        });

        document.getElementById("priceFilter")?.addEventListener(
            "input",
            () => {
                updatePriceLabel();
                currentPage = 1;
                filterProducts();
            }
        );

        document.getElementById("inStockFilter")?.addEventListener(
            "change",
            () => {
                currentPage = 1;
                filterProducts();
            }
        );

        document.getElementById("clearFilters")?.addEventListener(
            "click",
            resetFilters
        );

        document.getElementById("resetSearch")?.addEventListener(
            "click",
            resetFilters
        );

        updatePriceLabel();

        filterProducts();

        // Keep the render function available for language updates.
        window.SNF = window.SNF || {};
        window.SNF.renderShop = render;
    }

    /* =========================
       10. PRODUCT DETAILS PAGE
    ========================= */

    function initProductDetails() {
        const detailsContainer = document.getElementById("productDetails");

        if (!detailsContainer) {
            return;
        }

        const params = new URLSearchParams(window.location.search);

        const productId = Number(params.get("id"));

        const product = getProducts().find(
            item => Number(item.id) === productId
        );

        if (!product) {
            detailsContainer.innerHTML = `
                <div class="empty-state">
                    <h2>${getTranslation(
                        "product.notFound",
                        "Product not found"
                    )}</h2>

                    <a href="shop.html" class="btn btn-primary">
                        ${getTranslation("shop.backToShop", "Back to Shop")}
                    </a>
                </div>
            `;

            return;
        }

        const nameElement = document.getElementById("productName");
        const categoryElement = document.getElementById("productCategory");
        const priceElement = document.getElementById("productPrice");
        const oldPriceElement = document.getElementById("productOldPrice");
        const descriptionElement = document.getElementById("productDescription");
        const ratingElement = document.getElementById("productRating");
        const reviewCountElement = document.getElementById("reviewCount");
        const imageElement = document.getElementById("productImage");
        const stockElement = document.getElementById("productStock");

        if (nameElement) {
            nameElement.textContent = getText(product.name);
        }

        if (categoryElement) {
            categoryElement.textContent = product.category;
        }

        const categoryLabel = document.getElementById("productCategoryLabel");
        const skuElement = document.getElementById("productSku");

        if (categoryLabel) {
            categoryLabel.textContent = product.category;
        }

        if (skuElement) {
            skuElement.textContent = `SNF-${String(product.id).padStart(3, "0")}`;
        }

        if (priceElement) {
            priceElement.textContent = formatPrice(product.price);
        }

        if (oldPriceElement) {
            oldPriceElement.textContent = product.oldPrice
                ? formatPrice(product.oldPrice)
                : "";

            oldPriceElement.hidden = !product.oldPrice;
        }

        if (descriptionElement) {
            descriptionElement.textContent = getText(product.description);
        }

        if (ratingElement) {
            ratingElement.textContent = Number(product.rating).toFixed(1);
        }

        if (reviewCountElement) {
            reviewCountElement.textContent = `(${product.reviews || 0})`;
        }

        if (imageElement) {
            imageElement.src = getImagePath(product.image);
            imageElement.alt = getText(product.name);

            imageElement.onerror = () => {
                imageElement.onerror = null;
                imageElement.src = "../assets/images/placeholder.jpg";
            };
        }

        if (stockElement) {
            stockElement.classList.toggle("out-of-stock", Number(product.stock) <= 0);
            stockElement.textContent = Number(product.stock) > 0
                ? getTranslation("product.inStock", "In stock")
                : getTranslation("product.outOfStock", "Out of stock");
        }

        const quantityInput = document.getElementById("productQuantity");

        const addButton = document.getElementById("addToCartBtn");
        const buyButton = document.getElementById("buyNowBtn");

        const wishlistButton = document.getElementById("productWishlist");

        if (addButton && addButton.dataset.snfBound !== "true") {
            addButton.dataset.snfBound = "true";

            addButton.disabled = Number(product.stock) <= 0;

            addButton.addEventListener("click", () => {
                const quantity = Math.max(
                    1,
                    Number(quantityInput?.value || 1)
                );

                addToCart(product.id, quantity);
            });
        }

        if (buyButton && buyButton.dataset.snfBound !== "true") {
            buyButton.dataset.snfBound = "true";

            buyButton.disabled = Number(product.stock) <= 0;

            buyButton.addEventListener("click", () => {
                const quantity = Math.max(
                    1,
                    Number(quantityInput?.value || 1)
                );

                addToCart(product.id, quantity);

                window.location.href = "cart.html";
            });
        }

        if (wishlistButton && wishlistButton.dataset.snfBound !== "true") {
            wishlistButton.dataset.snfBound = "true";

            wishlistButton.addEventListener("click", () => {
                toggleWishlist(product.id);
            });
        }

        const thumbnails = document.getElementById("productThumbnails");

        if (thumbnails) {
            thumbnails.innerHTML = `
                <img
                    src="${escapeHTML(getImagePath(product.image))}"
                    alt="${escapeHTML(getText(product.name))}"
                    class="active"
                >
            `;
        }

        const fullDescription = document.getElementById(
            "fullProductDescription"
        );

        if (fullDescription) {
            fullDescription.textContent = getText(product.description);
        }

        const relatedContainer = document.getElementById("relatedProducts");

        if (relatedContainer) {
            const related = getProducts()
                .filter(item =>
                    item.id !== product.id &&
                    item.category === product.category
                )
                .slice(0, 4);

            relatedContainer.innerHTML = related
                .map(createProductCard)
                .join("");

            initProductButtons();
        }
    }

    /* =========================
       11. ACCOUNT WISHLIST
    ========================= */

    function renderAccountWishlist() {
        const container = document.getElementById("accountWishlist");

        if (!container) {
            return;
        }

        const wishlist = getWishlist();

        const products = getProducts().filter(product =>
            wishlist.includes(Number(product.id))
        );

        if (products.length === 0) {
            container.innerHTML = `
                <p class="empty-state">
                    ${getTranslation(
                        "account.emptyWishlist",
                        "Your wishlist is empty."
                    )}
                </p>
            `;

            return;
        }

        container.innerHTML = products
            .map(createProductCard)
            .join("");

        initProductButtons();
    }

    function initAccountWishlist() {
        renderAccountWishlist();
    }

    /* =========================
       12. LANGUAGE CHANGE
    ========================= */

    document.addEventListener("snf:languageChanged", () => {
        initFeaturedProducts();

        window.SNF?.renderShop?.();

        initProductDetails();

        initAccountWishlist();
    });

    /* =========================
       13. INITIALIZATION
    ========================= */

    function init() {
        // Make sure products exist before cart.js reads them.
        if (!localStorage.getItem(PRODUCTS_KEY)) {
            saveProducts(defaultProducts);
        }

        initFeaturedProducts();
        initShop();
        initProductDetails();
        initAccountWishlist();
        updateCartCount();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

    /* =========================
       14. PUBLIC SNF METHODS
    ========================= */

    window.SNF = window.SNF || {};

    window.SNF.getProducts = getProducts;
    window.SNF.addToCart = addToCart;
    window.SNF.toggleWishlist = toggleWishlist;
    window.SNF.getWishlist = getWishlist;
    window.SNF.renderFeaturedProducts = initFeaturedProducts;
    window.SNF.renderProductDetails = initProductDetails;
    window.SNF.renderAccountWishlist = renderAccountWishlist;

})();