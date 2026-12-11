/* =========================================================
   SNF - MAIN JAVASCRIPT
   Language / Theme / Navigation / Authentication / Account
========================================================= */

"use strict";

(() => {
    /* =========================
       1. STORAGE HELPERS
    ========================= */

    const STORAGE = {
        language: "snf_language",
        theme: "snf_theme",
        users: "snf_users",
        currentUser: "snf_current_user",
        addresses: "snf_addresses"
    };

    const readStorage = (key, fallback) => {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.error(`SNF storage error (${key}):`, error);
            return fallback;
        }
    };

    const writeStorage = (key, value) => {
        localStorage.setItem(key, JSON.stringify(value));
    };

    const getCurrentUser = () => readStorage(STORAGE.currentUser, null);

    const getUsers = () => readStorage(STORAGE.users, []);

    const saveUsers = (users) => writeStorage(STORAGE.users, users);

    /* =========================
       2. TRANSLATIONS
    ========================= */

    const translations = {
        en: {
            "nav.home": "Home",
            "nav.shop": "Shop",
            "nav.categories": "Categories",
            "nav.about": "About",
            "nav.contact": "Contact",

            "shop.title": "Explore Our Collection",
            "shop.description": "Discover quality products selected just for you.",
            "shop.filters": "Filters",
            "shop.clear": "Clear All",
            "shop.categories": "Categories",
            "shop.allCategories": "All Products",
            "shop.price": "Price Range",
            "shop.rating": "Customer Rating",
            "shop.allRatings": "All Ratings",
            "shop.availability": "Availability",
            "shop.inStock": "In Stock Only",
            "shop.showing": "Showing",
            "shop.products": "products",
            "shop.searchPlaceholder": "Search products...",
            "shop.sortDefault": "Default Sorting",
            "shop.sortPriceLow": "Price: Low to High",
            "shop.sortPriceHigh": "Price: High to Low",
            "shop.sortName": "Name: A to Z",
            "shop.sortRating": "Highest Rated",
            "shop.sortNewest": "Newest First",
            "shop.loading": "Loading Products...",
            "shop.noProducts": "No Products Found",
            "shop.noProductsDesc": "Try changing your search or filters.",
            "shop.reset": "Reset Filters",

            "categories.electronics": "Electronics",
            "categories.fashion": "Fashion",
            "categories.home": "Home & Living",
            "categories.accessories": "Accessories",

            "footer.description": "Your destination for quality products and a better shopping experience.",
            "footer.quickLinks": "Quick Links",
            "footer.customerService": "Customer Service",
            "footer.myAccount": "My Account",
            "footer.myCart": "My Cart",
            "footer.checkout": "Checkout",
            "footer.contact": "Contact Us",
            "footer.rights": "All Rights Reserved.",

            "auth.login": "Welcome Back",
            "auth.loginDescription": "Sign in to continue to your account.",
            "auth.register": "Create Account",
            "auth.registerDescription": "Join SNF and enjoy your shopping experience.",
            "auth.firstName": "First Name",
            "auth.lastName": "Last Name",
            "auth.email": "Email Address",
            "auth.phone": "Phone Number",
            "auth.password": "Password",
            "auth.confirmPassword": "Confirm Password",
            "auth.remember": "Remember me",
            "auth.forgot": "Forgot password?",
            "auth.loginButton": "Sign In",
            "auth.registerButton": "Create Account",
            "auth.noAccount": "Don't have an account?",
            "auth.haveAccount": "Already have an account?",
            "auth.registerLink": "Create one",
            "auth.loginLink": "Sign in",
            "auth.terms": "I agree to the Terms and Conditions",

            "account.profile": "My Profile",
            "account.orders": "My Orders",
            "account.addresses": "My Addresses",
            "account.wishlist": "My Wishlist",
            "account.security": "Security",
            "account.logout": "Logout",

            "common.required": "Please fill in all required fields.",
            "common.invalidEmail": "Please enter a valid email address.",
            "common.passwordLength": "Password must contain at least 8 characters.",
            "common.passwordMismatch": "Passwords do not match.",
            "common.emailExists": "An account with this email already exists.",
            "common.registerSuccess": "Account created successfully. You can now sign in.",
            "common.loginError": "Incorrect email or password.",
            "common.loginSuccess": "You are now signed in.",
            "common.logoutSuccess": "You have been signed out.",
            "common.saved": "Changes saved successfully.",
            "common.error": "Something went wrong. Please try again."
        },

        fr: {
            "nav.home": "Accueil",
            "nav.shop": "Boutique",
            "nav.categories": "Catégories",
            "nav.about": "À propos",
            "nav.contact": "Contact",

            "shop.title": "Découvrez notre collection",
            "shop.description": "Découvrez des produits de qualité sélectionnés pour vous.",
            "shop.filters": "Filtres",
            "shop.clear": "Tout effacer",
            "shop.categories": "Catégories",
            "shop.allCategories": "Tous les produits",
            "shop.price": "Fourchette de prix",
            "shop.rating": "Avis des clients",
            "shop.allRatings": "Toutes les notes",
            "shop.availability": "Disponibilité",
            "shop.inStock": "En stock uniquement",
            "shop.showing": "Affichage de",
            "shop.products": "produits",
            "shop.searchPlaceholder": "Rechercher des produits...",
            "shop.sortDefault": "Tri par défaut",
            "shop.sortPriceLow": "Prix : croissant",
            "shop.sortPriceHigh": "Prix : décroissant",
            "shop.sortName": "Nom : A à Z",
            "shop.sortRating": "Meilleures notes",
            "shop.sortNewest": "Plus récents",
            "shop.loading": "Chargement des produits...",
            "shop.noProducts": "Aucun produit trouvé",
            "shop.noProductsDesc": "Essayez de modifier votre recherche ou vos filtres.",
            "shop.reset": "Réinitialiser les filtres",

            "categories.electronics": "Électronique",
            "categories.fashion": "Mode",
            "categories.home": "Maison et décoration",
            "categories.accessories": "Accessoires",

            "footer.description": "Votre destination pour des produits de qualité et une meilleure expérience d'achat.",
            "footer.quickLinks": "Liens rapides",
            "footer.customerService": "Service client",
            "footer.myAccount": "Mon compte",
            "footer.myCart": "Mon panier",
            "footer.checkout": "Paiement",
            "footer.contact": "Contactez-nous",
            "footer.rights": "Tous droits réservés.",

            "auth.login": "Bon retour",
            "auth.loginDescription": "Connectez-vous pour accéder à votre compte.",
            "auth.register": "Créer un compte",
            "auth.registerDescription": "Rejoignez SNF et profitez de votre expérience d'achat.",
            "auth.firstName": "Prénom",
            "auth.lastName": "Nom",
            "auth.email": "Adresse e-mail",
            "auth.phone": "Téléphone",
            "auth.password": "Mot de passe",
            "auth.confirmPassword": "Confirmer le mot de passe",
            "auth.remember": "Se souvenir de moi",
            "auth.forgot": "Mot de passe oublié ?",
            "auth.loginButton": "Se connecter",
            "auth.registerButton": "Créer un compte",
            "auth.noAccount": "Vous n'avez pas de compte ?",
            "auth.haveAccount": "Vous avez déjà un compte ?",
            "auth.registerLink": "Créer un compte",
            "auth.loginLink": "Se connecter",
            "auth.terms": "J'accepte les conditions générales",

            "account.profile": "Mon profil",
            "account.orders": "Mes commandes",
            "account.addresses": "Mes adresses",
            "account.wishlist": "Mes favoris",
            "account.security": "Sécurité",
            "account.logout": "Déconnexion",

            "common.required": "Veuillez remplir tous les champs obligatoires.",
            "common.invalidEmail": "Veuillez saisir une adresse e-mail valide.",
            "common.passwordLength": "Le mot de passe doit contenir au moins 8 caractères.",
            "common.passwordMismatch": "Les mots de passe ne correspondent pas.",
            "common.emailExists": "Un compte avec cet e-mail existe déjà.",
            "common.registerSuccess": "Compte créé avec succès. Vous pouvez vous connecter.",
            "common.loginError": "E-mail ou mot de passe incorrect.",
            "common.loginSuccess": "Vous êtes maintenant connecté.",
            "common.logoutSuccess": "Vous êtes déconnecté.",
            "common.saved": "Modifications enregistrées.",
            "common.error": "Une erreur est survenue. Veuillez réessayer."
        },

        ar: {
            "nav.home": "الرئيسية",
            "nav.shop": "المتجر",
            "nav.categories": "الأصناف",
            "nav.about": "من نحن",
            "nav.contact": "اتصل بنا",

            "shop.title": "اكتشف مجموعتنا",
            "shop.description": "اكتشف منتجات عالية الجودة تم اختيارها من أجلك.",
            "shop.filters": "التصفية",
            "shop.clear": "مسح الكل",
            "shop.categories": "الأصناف",
            "shop.allCategories": "جميع المنتجات",
            "shop.price": "نطاق السعر",
            "shop.rating": "تقييم العملاء",
            "shop.allRatings": "جميع التقييمات",
            "shop.availability": "التوفر",
            "shop.inStock": "المتوفر فقط",
            "shop.showing": "عرض",
            "shop.products": "منتجات",
            "shop.searchPlaceholder": "ابحث عن المنتجات...",
            "shop.sortDefault": "الترتيب الافتراضي",
            "shop.sortPriceLow": "السعر: من الأقل إلى الأعلى",
            "shop.sortPriceHigh": "السعر: من الأعلى إلى الأقل",
            "shop.sortName": "الاسم: أ إلى ي",
            "shop.sortRating": "الأعلى تقييماً",
            "shop.sortNewest": "الأحدث أولاً",
            "shop.loading": "جاري تحميل المنتجات...",
            "shop.noProducts": "لم يتم العثور على منتجات",
            "shop.noProductsDesc": "حاول تغيير البحث أو عوامل التصفية.",
            "shop.reset": "إعادة ضبط التصفية",

            "categories.electronics": "الإلكترونيات",
            "categories.fashion": "الأزياء",
            "categories.home": "المنزل والديكور",
            "categories.accessories": "الإكسسوارات",

            "footer.description": "وجهتك للحصول على منتجات عالية الجودة وتجربة تسوق أفضل.",
            "footer.quickLinks": "روابط سريعة",
            "footer.customerService": "خدمة العملاء",
            "footer.myAccount": "حسابي",
            "footer.myCart": "سلتي",
            "footer.checkout": "إتمام الطلب",
            "footer.contact": "اتصل بنا",
            "footer.rights": "جميع الحقوق محفوظة.",

            "auth.login": "مرحباً بعودتك",
            "auth.loginDescription": "سجل الدخول للمتابعة إلى حسابك.",
            "auth.register": "إنشاء حساب",
            "auth.registerDescription": "انضم إلى SNF واستمتع بتجربة التسوق.",
            "auth.firstName": "الاسم الشخصي",
            "auth.lastName": "الاسم العائلي",
            "auth.email": "البريد الإلكتروني",
            "auth.phone": "رقم الهاتف",
            "auth.password": "كلمة المرور",
            "auth.confirmPassword": "تأكيد كلمة المرور",
            "auth.remember": "تذكرني",
            "auth.forgot": "نسيت كلمة المرور؟",
            "auth.loginButton": "تسجيل الدخول",
            "auth.registerButton": "إنشاء حساب",
            "auth.noAccount": "ليس لديك حساب؟",
            "auth.haveAccount": "لديك حساب بالفعل؟",
            "auth.registerLink": "أنشئ حساباً",
            "auth.loginLink": "سجل الدخول",
            "auth.terms": "أوافق على الشروط والأحكام",

            "account.profile": "ملفي الشخصي",
            "account.orders": "طلباتي",
            "account.addresses": "عناويني",
            "account.wishlist": "قائمة المفضلة",
            "account.security": "الأمان",
            "account.logout": "تسجيل الخروج",

            "common.required": "يرجى ملء جميع الحقول المطلوبة.",
            "common.invalidEmail": "يرجى إدخال بريد إلكتروني صحيح.",
            "common.passwordLength": "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.",
            "common.passwordMismatch": "كلمتا المرور غير متطابقتين.",
            "common.emailExists": "يوجد حساب مسجل بهذا البريد الإلكتروني.",
            "common.registerSuccess": "تم إنشاء الحساب بنجاح. يمكنك تسجيل الدخول الآن.",
            "common.loginError": "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
            "common.loginSuccess": "تم تسجيل الدخول بنجاح.",
            "common.logoutSuccess": "تم تسجيل الخروج.",
            "common.saved": "تم حفظ التغييرات بنجاح.",
            "common.error": "حدث خطأ. يرجى المحاولة مرة أخرى."
        }
    };



    /* Additional page translations: Home, Cart, Checkout, Product and Account */
    Object.assign(translations.en, {
        "account.addAddress": "Add Address",
        "account.addressLabel": "Address Label",
        "account.confirmPassword": "Confirm New Password",
        "account.currentPassword": "Current Password",
        "account.description": "Manage your profile, orders and preferences.",
        "account.emptyWishlist": "Your wishlist is empty.",
        "account.newPassword": "New Password",
        "account.noOrders": "You have no orders yet.",
        "account.profileInfo": "Update your personal information.",
        "account.saveChanges": "Save Changes",
        "account.title": "My Account",
        "account.updatePassword": "Update Password",
        "cart.apply": "Apply",
        "cart.checkout": "Proceed to Checkout",
        "cart.clear": "Clear Cart",
        "cart.continueShopping": "Continue Shopping",
        "cart.coupon": "Coupon Code",
        "cart.description": "Review the items in your shopping bag.",
        "cart.discount": "Discount",
        "cart.empty": "Your cart is empty",
        "cart.emptyDesc": "Discover our products and add your favorites.",
        "cart.secure": "Secure checkout",
        "cart.shipping": "Shipping",
        "cart.subtotal": "Subtotal",
        "cart.summary": "Order Summary",
        "cart.title": "Shopping Cart",
        "cart.total": "Total",
        "categories.badge": "Shop by category",
        "categories.description": "Explore our carefully selected collections.",
        "categories.title": "Browse Categories",
        "checkout.acceptTerms": "I agree to the terms and conditions",
        "checkout.card": "Credit / Debit Card",
        "checkout.cardName": "Name on Card",
        "checkout.cardNumber": "Card Number",
        "checkout.cash": "Cash on Delivery",
        "checkout.contactInfo": "Contact Information",
        "checkout.description": "Complete your details to place your order.",
        "checkout.expiry": "Expiry Date",
        "checkout.notes": "Order Notes (optional)",
        "checkout.orderSummary": "Your Order",
        "checkout.payment": "Payment Method",
        "checkout.placeOrder": "Place Order",
        "checkout.shippingAddress": "Shipping Address",
        "checkout.title": "Checkout",
        "common.explore": "Explore",
        "common.loading": "Loading...",
        "featured.badge": "Handpicked for you",
        "featured.description": "Discover our most popular products.",
        "featured.title": "Featured Products",
        "featured.viewAll": "View All Products",
        "footer.account": "My Account",
        "footer.cart": "Shopping Cart",
        "footer.location": "Casablanca, Morocco",
        "form.address": "Address",
        "form.city": "City",
        "form.country": "Country",
        "form.email": "Email Address",
        "form.firstName": "First Name",
        "form.lastName": "Last Name",
        "form.password": "Password",
        "form.phone": "Phone Number",
        "form.postalCode": "Postal Code",
        "hero.badge": "Discover the SNF experience",
        "hero.customers": "Happy Customers",
        "hero.description": "Find quality products, everyday essentials and smart choices — all in one place.",
        "hero.explore": "Explore Collection",
        "hero.products": "Products",
        "hero.rating": "Customer Rating",
        "hero.shop": "Shop Now",
        "hero.title": "A Better Way to Shop",
        "login.createAccount": "Create an Account",
        "login.description": "Sign in to access your account and orders.",
        "login.forgot": "Forgot Password?",
        "login.noAccount": "Don't have an account?",
        "login.remember": "Remember Me",
        "login.submit": "Sign In",
        "login.title": "Welcome Back",
        "newsletter.button": "Subscribe",
        "newsletter.description": "Get updates about new arrivals and special offers.",
        "newsletter.title": "Join Our Newsletter",
        "product.addToCart": "Add to Cart",
        "product.buyNow": "Buy Now",
        "product.category": "Category",
        "product.color": "Color",
        "product.details": "Product Details",
        "product.quantity": "Quantity",
        "product.related": "Related Products",
        "product.reviews": "Customer Reviews",
        "product.size": "Size",
        "product.sku": "SKU",
        "promo.badge": "Special Offer",
        "promo.button": "Shop the Offer",
        "promo.description": "Find selected products at special prices for a limited time.",
        "promo.title": "Great Products. Better Prices.",
        "register.acceptTerms": "I agree to the terms and conditions",
        "register.confirmPassword": "Confirm Password",
        "register.description": "Create your SNF account and start shopping.",
        "register.haveAccount": "Already have an account?",
        "register.passwordHint": "Use at least 8 characters.",
        "register.signIn": "Sign In",
        "register.submit": "Create Account",
        "register.title": "Create Your Account",
        "why.badge": "Why SNF?",
        "why.description": "We make online shopping simple, convenient and reliable.",
        "why.quality": "Quality Products",
        "why.qualityDescription": "Carefully selected products you can trust.",
        "why.secure": "Secure Shopping",
        "why.secureDescription": "A simple and secure demo checkout experience.",
        "why.shipping": "Reliable Delivery",
        "why.shippingDescription": "Clear delivery options and order information.",
        "why.support": "Customer Support",
        "why.supportDescription": "We are here to help with your shopping journey.",
        "why.title": "Shopping Made Better",
        "product.addedToCart": "Product added to cart!",
        "form.emailPlaceholder": "Enter your email address",
        "newsletter.placeholder": "Your email address",
        "product.inStock": "In stock",
        "product.notFound": "Product not found",
        "product.outOfStock": "Out of stock",
        "product.sale": "Sale",
        "shop.backToShop": "Back to Shop"
});
    Object.assign(translations.fr, {
        "account.addAddress": "Ajouter une adresse",
        "account.addressLabel": "Nom de l’adresse",
        "account.confirmPassword": "Confirmer le nouveau mot de passe",
        "account.currentPassword": "Mot de passe actuel",
        "account.description": "Gérez votre profil, vos commandes et vos préférences.",
        "account.emptyWishlist": "Votre liste de souhaits est vide.",
        "account.newPassword": "Nouveau mot de passe",
        "account.noOrders": "Vous n’avez pas encore de commandes.",
        "account.profileInfo": "Mettez à jour vos informations personnelles.",
        "account.saveChanges": "Enregistrer les modifications",
        "account.title": "Mon compte",
        "account.updatePassword": "Mettre à jour le mot de passe",
        "cart.apply": "Appliquer",
        "cart.checkout": "Passer à la caisse",
        "cart.clear": "Vider le panier",
        "cart.continueShopping": "Continuer vos achats",
        "cart.coupon": "Code promo",
        "cart.description": "Vérifiez les articles de votre panier.",
        "cart.discount": "Remise",
        "cart.empty": "Votre panier est vide",
        "cart.emptyDesc": "Découvrez nos produits et ajoutez vos favoris.",
        "cart.secure": "Paiement sécurisé",
        "cart.shipping": "Livraison",
        "cart.subtotal": "Sous-total",
        "cart.summary": "Résumé de la commande",
        "cart.title": "Panier",
        "cart.total": "Total",
        "categories.badge": "Acheter par catégorie",
        "categories.description": "Explorez nos collections soigneusement sélectionnées.",
        "categories.title": "Parcourir les catégories",
        "checkout.acceptTerms": "J’accepte les conditions générales",
        "checkout.card": "Carte bancaire",
        "checkout.cardName": "Nom sur la carte",
        "checkout.cardNumber": "Numéro de carte",
        "checkout.cash": "Paiement à la livraison",
        "checkout.contactInfo": "Coordonnées",
        "checkout.description": "Renseignez vos informations pour confirmer votre commande.",
        "checkout.expiry": "Date d’expiration",
        "checkout.notes": "Notes de commande (facultatif)",
        "checkout.orderSummary": "Votre commande",
        "checkout.payment": "Mode de paiement",
        "checkout.placeOrder": "Confirmer la commande",
        "checkout.shippingAddress": "Adresse de livraison",
        "checkout.title": "Paiement",
        "common.explore": "Explorer",
        "common.loading": "Chargement...",
        "featured.badge": "Sélectionnés pour vous",
        "featured.description": "Découvrez nos produits les plus populaires.",
        "featured.title": "Produits vedettes",
        "featured.viewAll": "Voir tous les produits",
        "footer.account": "Mon compte",
        "footer.cart": "Panier",
        "footer.location": "Casablanca, Maroc",
        "form.address": "Adresse",
        "form.city": "Ville",
        "form.country": "Pays",
        "form.email": "Adresse e-mail",
        "form.firstName": "Prénom",
        "form.lastName": "Nom",
        "form.password": "Mot de passe",
        "form.phone": "Téléphone",
        "form.postalCode": "Code postal",
        "hero.badge": "Découvrez l’expérience SNF",
        "hero.customers": "Clients satisfaits",
        "hero.description": "Trouvez des produits de qualité, des essentiels et des choix intelligents au même endroit.",
        "hero.explore": "Découvrir la collection",
        "hero.products": "Produits",
        "hero.rating": "Note des clients",
        "hero.shop": "Acheter maintenant",
        "hero.title": "Une meilleure façon de faire vos achats",
        "login.createAccount": "Créer un compte",
        "login.description": "Connectez-vous pour accéder à votre compte et vos commandes.",
        "login.forgot": "Mot de passe oublié ?",
        "login.noAccount": "Vous n’avez pas de compte ?",
        "login.remember": "Se souvenir de moi",
        "login.submit": "Se connecter",
        "login.title": "Bon retour",
        "newsletter.button": "S’abonner",
        "newsletter.description": "Recevez les nouveautés et les offres spéciales.",
        "newsletter.title": "Inscrivez-vous à notre newsletter",
        "product.addToCart": "Ajouter au panier",
        "product.buyNow": "Acheter maintenant",
        "product.category": "Catégorie",
        "product.color": "Couleur",
        "product.details": "Détails du produit",
        "product.quantity": "Quantité",
        "product.related": "Produits similaires",
        "product.reviews": "Avis clients",
        "product.size": "Taille",
        "product.sku": "Référence",
        "promo.badge": "Offre spéciale",
        "promo.button": "Profiter de l’offre",
        "promo.description": "Profitez de prix spéciaux sur une sélection de produits pendant une durée limitée.",
        "promo.title": "De bons produits. De meilleurs prix.",
        "register.acceptTerms": "J’accepte les conditions générales",
        "register.confirmPassword": "Confirmer le mot de passe",
        "register.description": "Créez votre compte SNF et commencez vos achats.",
        "register.haveAccount": "Vous avez déjà un compte ?",
        "register.passwordHint": "Utilisez au moins 8 caractères.",
        "register.signIn": "Se connecter",
        "register.submit": "Créer un compte",
        "register.title": "Créer votre compte",
        "why.badge": "Pourquoi SNF ?",
        "why.description": "Nous rendons vos achats en ligne simples, pratiques et fiables.",
        "why.quality": "Produits de qualité",
        "why.qualityDescription": "Des produits soigneusement sélectionnés.",
        "why.secure": "Achats sécurisés",
        "why.secureDescription": "Une expérience de paiement de démonstration simple et sécurisée.",
        "why.shipping": "Livraison fiable",
        "why.shippingDescription": "Des options de livraison et des informations claires.",
        "why.support": "Service client",
        "why.supportDescription": "Nous sommes là pour vous accompagner.",
        "why.title": "Le shopping en mieux",
        "product.addedToCart": "Produit ajouté au panier !",
        "form.emailPlaceholder": "Saisissez votre adresse e-mail",
        "newsletter.placeholder": "Votre adresse e-mail",
        "product.inStock": "En stock",
        "product.notFound": "Produit introuvable",
        "product.outOfStock": "Rupture de stock",
        "product.sale": "Promo",
        "shop.backToShop": "Retour à la boutique"
});
    Object.assign(translations.ar, {
        "account.addAddress": "إضافة عنوان",
        "account.addressLabel": "اسم العنوان",
        "account.confirmPassword": "تأكيد كلمة المرور الجديدة",
        "account.currentPassword": "كلمة المرور الحالية",
        "account.description": "قم بإدارة ملفك الشخصي وطلباتك وتفضيلاتك.",
        "account.emptyWishlist": "قائمة المفضلة فارغة.",
        "account.newPassword": "كلمة المرور الجديدة",
        "account.noOrders": "ليست لديك طلبات بعد.",
        "account.profileInfo": "حدّث معلوماتك الشخصية.",
        "account.saveChanges": "حفظ التغييرات",
        "account.title": "حسابي",
        "account.updatePassword": "تحديث كلمة المرور",
        "cart.apply": "تطبيق",
        "cart.checkout": "متابعة إلى الدفع",
        "cart.clear": "إفراغ السلة",
        "cart.continueShopping": "مواصلة التسوق",
        "cart.coupon": "رمز التخفيض",
        "cart.description": "راجع المنتجات الموجودة في سلتك.",
        "cart.discount": "الخصم",
        "cart.empty": "سلة التسوق فارغة",
        "cart.emptyDesc": "اكتشف منتجاتنا وأضف ما يعجبك.",
        "cart.secure": "دفع آمن",
        "cart.shipping": "الشحن",
        "cart.subtotal": "المجموع الفرعي",
        "cart.summary": "ملخص الطلب",
        "cart.title": "سلة التسوق",
        "cart.total": "المجموع",
        "categories.badge": "تسوق حسب الفئة",
        "categories.description": "اكتشف مجموعاتنا المختارة بعناية.",
        "categories.title": "تصفح الفئات",
        "checkout.acceptTerms": "أوافق على الشروط والأحكام",
        "checkout.card": "بطاقة بنكية",
        "checkout.cardName": "الاسم على البطاقة",
        "checkout.cardNumber": "رقم البطاقة",
        "checkout.cash": "الدفع عند الاستلام",
        "checkout.contactInfo": "معلومات الاتصال",
        "checkout.description": "أكمل معلوماتك لتأكيد طلبك.",
        "checkout.expiry": "تاريخ الانتهاء",
        "checkout.notes": "ملاحظات الطلب (اختياري)",
        "checkout.orderSummary": "طلبك",
        "checkout.payment": "طريقة الدفع",
        "checkout.placeOrder": "تأكيد الطلب",
        "checkout.shippingAddress": "عنوان التوصيل",
        "checkout.title": "إتمام الطلب",
        "common.explore": "اكتشف",
        "common.loading": "جارٍ التحميل...",
        "featured.badge": "مختارة لك",
        "featured.description": "اكتشف منتجاتنا الأكثر شعبية.",
        "featured.title": "منتجات مميزة",
        "featured.viewAll": "عرض جميع المنتجات",
        "footer.account": "حسابي",
        "footer.cart": "سلة التسوق",
        "footer.location": "الدار البيضاء، المغرب",
        "form.address": "العنوان",
        "form.city": "المدينة",
        "form.country": "البلد",
        "form.email": "البريد الإلكتروني",
        "form.firstName": "الاسم الشخصي",
        "form.lastName": "اسم العائلة",
        "form.password": "كلمة المرور",
        "form.phone": "رقم الهاتف",
        "form.postalCode": "الرمز البريدي",
        "hero.badge": "اكتشف تجربة SNF",
        "hero.customers": "عملاء سعداء",
        "hero.description": "اكتشف منتجات عالية الجودة واحتياجاتك اليومية في مكان واحد.",
        "hero.explore": "اكتشف المجموعة",
        "hero.products": "منتجات",
        "hero.rating": "تقييم العملاء",
        "hero.shop": "تسوق الآن",
        "hero.title": "طريقة أفضل للتسوق",
        "login.createAccount": "إنشاء حساب",
        "login.description": "سجل الدخول للوصول إلى حسابك وطلباتك.",
        "login.forgot": "هل نسيت كلمة المرور؟",
        "login.noAccount": "ليس لديك حساب؟",
        "login.remember": "تذكرني",
        "login.submit": "تسجيل الدخول",
        "login.title": "مرحباً بعودتك",
        "newsletter.button": "اشترك",
        "newsletter.description": "توصل بآخر المنتجات والعروض الخاصة.",
        "newsletter.title": "اشترك في نشرتنا البريدية",
        "product.addToCart": "أضف إلى السلة",
        "product.buyNow": "اشتر الآن",
        "product.category": "الفئة",
        "product.color": "اللون",
        "product.details": "تفاصيل المنتج",
        "product.quantity": "الكمية",
        "product.related": "منتجات ذات صلة",
        "product.reviews": "تقييمات العملاء",
        "product.size": "المقاس",
        "product.sku": "رمز المنتج",
        "promo.badge": "عرض خاص",
        "promo.button": "تسوق العرض",
        "promo.description": "استفد من أسعار خاصة على منتجات مختارة لفترة محدودة.",
        "promo.title": "منتجات رائعة. أسعار أفضل.",
        "register.acceptTerms": "أوافق على الشروط والأحكام",
        "register.confirmPassword": "تأكيد كلمة المرور",
        "register.description": "أنشئ حساب SNF وابدأ التسوق.",
        "register.haveAccount": "لديك حساب بالفعل؟",
        "register.passwordHint": "استخدم 8 أحرف على الأقل.",
        "register.signIn": "تسجيل الدخول",
        "register.submit": "إنشاء حساب",
        "register.title": "أنشئ حسابك",
        "why.badge": "لماذا SNF؟",
        "why.description": "نجعل التسوق عبر الإنترنت سهلاً ومريحاً وموثوقاً.",
        "why.quality": "منتجات عالية الجودة",
        "why.qualityDescription": "منتجات مختارة بعناية يمكنك الوثوق بها.",
        "why.secure": "تسوق آمن",
        "why.secureDescription": "تجربة طلب تجريبية بسيطة وآمنة.",
        "why.shipping": "توصيل موثوق",
        "why.shippingDescription": "خيارات توصيل ومعلومات طلب واضحة.",
        "why.support": "دعم العملاء",
        "why.supportDescription": "نحن هنا لمساعدتك خلال تجربة التسوق.",
        "why.title": "تسوق بطريقة أفضل",
        "product.addedToCart": "تمت إضافة المنتج إلى السلة!",
        "form.emailPlaceholder": "أدخل بريدك الإلكتروني",
        "newsletter.placeholder": "بريدك الإلكتروني",
        "product.inStock": "متوفر",
        "product.notFound": "المنتج غير موجود",
        "product.outOfStock": "نفد المخزون",
        "product.sale": "تخفيض",
        "shop.backToShop": "العودة إلى المتجر"
});

    /* Header authentication buttons */
    Object.assign(translations.en, {
        "nav.login": "Log in",
        "nav.signup": "Sign up",
        "nav.account": "My account",
        "checkout.cancel": "Cancel order",
        "account.deleteTitle": "Delete account",
        "account.deleteText": "Permanently delete your account and saved addresses. This cannot be undone.",
        "account.deleteConfirmLabel": "Confirm with your password",
        "account.deleteButton": "Delete my account",
        "account.deleteAccount": "Delete account",
        "cart.couponPlaceholder": "Enter coupon code",
        "account.addressLabelPlaceholder": "Home / Work",
        "checkout.demoNote": "Demo interface only. Do not enter real card details.",
        "checkout.countryMorocco": "Morocco",
        "checkout.countryFrance": "France",
        "checkout.countrySpain": "Spain",
        "checkout.countryOther": "Other"
    });

    Object.assign(translations.fr, {
        "nav.login": "Se connecter",
        "nav.signup": "S'inscrire",
        "nav.account": "Mon compte",
        "checkout.cancel": "Annuler la commande",
        "account.deleteTitle": "Supprimer le compte",
        "account.deleteText": "Supprimez définitivement votre compte et vos adresses enregistrées. Cette action est irréversible.",
        "account.deleteConfirmLabel": "Confirmez avec votre mot de passe",
        "account.deleteButton": "Supprimer mon compte",
        "account.deleteAccount": "Supprimer le compte",
        "cart.couponPlaceholder": "Saisissez le code promo",
        "account.addressLabelPlaceholder": "Domicile / Travail",
        "checkout.demoNote": "Interface de démonstration. Ne saisissez pas de vraies données de carte.",
        "checkout.countryMorocco": "Maroc",
        "checkout.countryFrance": "France",
        "checkout.countrySpain": "Espagne",
        "checkout.countryOther": "Autre"
    });

    Object.assign(translations.ar, {
        "nav.login": "تسجيل الدخول",
        "nav.signup": "إنشاء حساب",
        "nav.account": "حسابي",
        "checkout.cancel": "إلغاء الطلب",
        "account.deleteTitle": "حذف الحساب",
        "account.deleteText": "احذف حسابك وعناوينك المحفوظة نهائياً. لا يمكن التراجع عن هذا الإجراء.",
        "account.deleteConfirmLabel": "أكّد باستخدام كلمة المرور",
        "account.deleteButton": "حذف حسابي",
        "account.deleteAccount": "حذف الحساب",
        "cart.couponPlaceholder": "أدخل رمز الخصم",
        "account.addressLabelPlaceholder": "المنزل / العمل",
        "checkout.demoNote": "واجهة تجريبية فقط. لا تُدخل بيانات بطاقة حقيقية.",
        "checkout.countryMorocco": "المغرب",
        "checkout.countryFrance": "فرنسا",
        "checkout.countrySpain": "إسبانيا",
        "checkout.countryOther": "أخرى"
    });

    let currentLanguage = localStorage.getItem(STORAGE.language) || "en";

    const translate = (key) => {
        return translations[currentLanguage]?.[key]
            || translations.en[key]
            || key;
    };

    window.SNF = window.SNF || {};
    window.SNF.translate = translate;
    window.SNF.getCurrentUser = getCurrentUser;
    window.SNF.readStorage = readStorage;
    window.SNF.writeStorage = writeStorage;

    /* =========================
       3. LANGUAGE
    ========================= */

    function applyTranslations(language) {
        if (!translations[language]) {
            language = "en";
        }

        currentLanguage = language;

        document.documentElement.lang = language;
        document.documentElement.dir = language === "ar" ? "rtl" : "ltr";

        document.querySelectorAll("[data-i18n]").forEach((element) => {
            const key = element.dataset.i18n;
            const value = translate(key);

            if (value) {
                element.textContent = value;
            }
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
            element.placeholder = translate(element.dataset.i18nPlaceholder);
        });

        document.querySelectorAll("[data-i18n-title]").forEach((element) => {
            element.title = translate(element.dataset.i18nTitle);
        });

        document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
            element.setAttribute(
                "aria-label",
                translate(element.dataset.i18nAriaLabel)
            );
        });

        const languageSelect = document.getElementById("languageSelect");

        if (languageSelect) {
            languageSelect.value = language;
        }

        localStorage.setItem(STORAGE.language, language);

        document.dispatchEvent(new CustomEvent("snf:languageChanged", {
            detail: { language }
        }));
    }

    function initLanguage() {
        const savedLanguage = localStorage.getItem(STORAGE.language) || "en";

        applyTranslations(savedLanguage);

        const select = document.getElementById("languageSelect");

        select?.addEventListener("change", (event) => {
            applyTranslations(event.target.value);
        });

        const menu = document.getElementById("langMenu");
        const trigger = document.getElementById("langTrigger");
        const list = document.getElementById("langList");
        const label = document.getElementById("langCurrent");

        if (!menu || !trigger || !list) return;

        const options = Array.from(list.querySelectorAll("[data-lang]"));

        const sync = (language) => {
            if (label) label.textContent = language.toUpperCase();

            options.forEach((option) => {
                option.setAttribute("aria-selected", String(option.dataset.lang === language));
            });
        };

        const close = (returnFocus = false) => {
            list.hidden = true;
            trigger.setAttribute("aria-expanded", "false");

            if (returnFocus) trigger.focus();
        };

        const open = () => {
            list.hidden = false;
            trigger.setAttribute("aria-expanded", "true");

            const selected = options.find((option) => {
                return option.getAttribute("aria-selected") === "true";
            });

            (selected || options[0]).focus();
        };

        const choose = (language) => {
            if (select) select.value = language;

            applyTranslations(language);
            close(true);
        };

        trigger.addEventListener("click", () => {
            if (list.hidden) open();
            else close();
        });

        trigger.addEventListener("keydown", (event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                open();
            }
        });

        options.forEach((option, index) => {
            option.addEventListener("click", () => choose(option.dataset.lang));

            option.addEventListener("keydown", (event) => {
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    choose(option.dataset.lang);
                } else if (event.key === "ArrowDown") {
                    event.preventDefault();
                    options[(index + 1) % options.length].focus();
                } else if (event.key === "ArrowUp") {
                    event.preventDefault();
                    options[(index - 1 + options.length) % options.length].focus();
                } else if (event.key === "Escape") {
                    event.preventDefault();
                    close(true);
                } else if (event.key === "Tab") {
                    close();
                }
            });
        });

        document.addEventListener("click", (event) => {
            if (!menu.contains(event.target)) close();
        });

        document.addEventListener("snf:languageChanged", (event) => {
            sync(event.detail.language);
        });

        sync(translations[savedLanguage] ? savedLanguage : "en");
    }

    /* =========================
       4. THEME
    ========================= */

    function applyTheme(theme) {
        const selectedTheme = theme === "dark" ? "dark" : "light";

        document.documentElement.setAttribute("data-theme", selectedTheme);
        localStorage.setItem(STORAGE.theme, selectedTheme);

        const themeButton = document.getElementById("themeToggle");

        if (themeButton) {
            const icon = themeButton.querySelector("i");

            if (icon) {
                icon.className = selectedTheme === "dark"
                    ? "fas fa-sun"
                    : "fas fa-moon";
            }

            themeButton.setAttribute(
                "aria-label",
                selectedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            );
        }
    }

    function initTheme() {
        const savedTheme = localStorage.getItem(STORAGE.theme) || "light";

        applyTheme(savedTheme);

        document.getElementById("themeToggle")?.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-theme");
            applyTheme(currentTheme === "dark" ? "light" : "dark");
        });
    }

    /* =========================
       5. MOBILE NAVIGATION
    ========================= */

    function initMobileNavigation() {
        const toggle = document.getElementById("mobileMenuToggle");
        const nav = document.getElementById("navLinks");

        if (!toggle || !nav) return;

        toggle.addEventListener("click", () => {
            const isOpen = nav.classList.toggle("active");

            toggle.setAttribute("aria-expanded", String(isOpen));

            const icon = toggle.querySelector("i");

            if (icon) {
                icon.className = isOpen ? "fas fa-times" : "fas fa-bars";
            }
        });

        nav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                nav.classList.remove("active");
                toggle.setAttribute("aria-expanded", "false");

                const icon = toggle.querySelector("i");
                if (icon) icon.className = "fas fa-bars";
            });
        });

        document.addEventListener("click", (event) => {
            if (!nav.contains(event.target) && !toggle.contains(event.target)) {
                nav.classList.remove("active");
                toggle.setAttribute("aria-expanded", "false");

                const icon = toggle.querySelector("i");
                if (icon) icon.className = "fas fa-bars";
            }
        });
    }

    /* =========================
       6. PASSWORD VISIBILITY
    ========================= */

    function initPasswordVisibility() {
        document.querySelectorAll("[data-toggle-password]").forEach((button) => {
            button.addEventListener("click", () => {
                const targetId = button.dataset.togglePassword;
                const input = document.getElementById(targetId);

                if (!input) return;

                const showPassword = input.type === "password";
                input.type = showPassword ? "text" : "password";

                const icon = button.querySelector("i");

                if (icon) {
                    icon.className = showPassword ? "fas fa-eye-slash" : "fas fa-eye";
                }
            });
        });
    }

    /* =========================
       7. MESSAGE HELPER
    ========================= */

    function showMessage(element, message, type = "success") {
        if (window.SNF.toast) {
            window.SNF.toast(type, message);

            if (element) {
                element.textContent = "";
                element.className = "";
            }

            return;
        }

        if (!element) return;

        element.textContent = message;
        element.className = `form-message ${type}`;
        element.setAttribute("role", "status");
    }

    /* =========================
       7b. AUTH STATE IN THE HEADER + PAGE GUARDS
    ========================= */

    const t3 = (en, fr, ar) => window.SNF.t3(en, fr, ar);

    function initAuthUI() {
        const user = getCurrentUser();

        document.querySelectorAll("[data-auth]").forEach((element) => {
            element.hidden = (element.dataset.auth === "in") !== Boolean(user);
        });

        if (!user) return;

        const avatar = document.getElementById("navAvatar");
        const name = document.getElementById("navAccountName");
        const initial = String(user.firstName || user.email || "?").trim().charAt(0).toUpperCase();

        if (avatar) avatar.textContent = initial;
        if (name) name.textContent = user.firstName || "";
    }

    function initAuthGuards() {
        const user = getCurrentUser();

        if (document.querySelector(".account-layout") && !user) {
            window.SNF.flash("warning", t3(
                "Log in to access your account.",
                "Connectez-vous pour accéder à votre compte.",
                "سجّل الدخول للوصول إلى حسابك."
            ), { title: t3("Login required", "Connexion requise", "تسجيل الدخول مطلوب") });

            window.location.replace("login.html?redirect=account.html");
            return;
        }

        if ((document.getElementById("loginForm") || document.getElementById("registerForm")) && user) {
            window.SNF.flash("info", t3(
                "You are already signed in.",
                "Vous êtes déjà connecté.",
                "أنت مسجّل الدخول بالفعل."
            ));

            window.location.replace("account.html");
        }
    }

    /* =========================
       8. NEWSLETTER
    ========================= */

    function initNewsletter() {
        const form = document.getElementById("newsletterForm");
        const emailInput = document.getElementById("newsletterEmail");
        const message = document.getElementById("newsletterMessage");

        if (!form || !emailInput) return;

        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const email = emailInput.value.trim();

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showMessage(message, translate("common.invalidEmail"), "error");
                return;
            }

            const subscribers = readStorage("snf_newsletter", []);

            if (!subscribers.includes(email)) {
                subscribers.push(email);
                writeStorage("snf_newsletter", subscribers);
            }

            showMessage(
                message,
                currentLanguage === "fr"
                    ? "Merci pour votre inscription !"
                    : currentLanguage === "ar"
                        ? "شكراً على اشتراكك!"
                        : "Thank you for subscribing!",
                "success"
            );

            form.reset();
        });
    }

    /* =========================
       9. REGISTER
    ========================= */

    const auth = () => window.SNF.auth;
    const fieldValue = (id) => document.getElementById(id)?.value.trim() || "";
    const rawValue = (id) => document.getElementById(id)?.value || "";

    const setBusy = (button, busy) => {
        if (button) button.disabled = busy;
    };

    function initRegister() {
        const form = document.getElementById("registerForm");

        if (!form) return;

        const fields = {
            firstName: "registerFirstName",
            lastName: "registerLastName",
            email: "registerEmail",
            phone: "registerPhone",
            password: "registerPassword",
            confirmPassword: "confirmPassword"
        };

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const message = document.getElementById("registerMessage");
            const submit = form.querySelector('[type="submit"]');
            const terms = document.getElementById("acceptRegisterTerms");

            if (terms && !terms.checked) {
                showMessage(message, translate("common.required"), "error");
                return;
            }

            setBusy(submit, true);

            const result = await auth().register({
                firstName: fieldValue("registerFirstName"),
                lastName: fieldValue("registerLastName"),
                email: fieldValue("registerEmail"),
                phone: fieldValue("registerPhone"),
                password: rawValue("registerPassword"),
                confirmPassword: rawValue("confirmPassword")
            });

            if (!result.ok) {
                setBusy(submit, false);

                const first = auth().showFieldErrors(result, fields);

                if (first) first.focus();

                showMessage(message, auth().describe(result), "error");
                return;
            }

            window.SNF.flash("success", translate("common.registerSuccess"), {
                title: t3("Account created", "Compte créé", "تم إنشاء الحساب")
            });

            form.reset();

            setTimeout(() => {
                window.location.href = "login.html";
            }, 350);
        });
    }

    /* =========================
       10. LOGIN
    ========================= */

    function initLogin() {
        const form = document.getElementById("loginForm");

        if (!form) return;

        document.getElementById("forgotPassword")?.addEventListener("click", (event) => {
            event.preventDefault();

            window.SNF.toast("info", t3(
                "Password reset is not available yet.",
                "La réinitialisation du mot de passe n'est pas encore disponible.",
                "إعادة تعيين كلمة المرور غير متاحة بعد."
            ));
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const message = document.getElementById("loginMessage");
            const submit = form.querySelector('[type="submit"]');

            const email = fieldValue("loginEmail").toLowerCase();
            const password = rawValue("loginPassword");

            if (!email || !password) {
                showMessage(message, translate("common.required"), "error");
                return;
            }

            setBusy(submit, true);

            const result = await auth().login({ email, password });

            if (!result.ok) {
                setBusy(submit, false);

                if (result.code === "INVALID_CREDENTIALS") {
                    window.SNF.setInvalid(document.getElementById("loginEmail"));
                    window.SNF.setInvalid(document.getElementById("loginPassword"));
                } else {
                    auth().showFieldErrors(result, { email: "loginEmail", password: "loginPassword" });
                }

                showMessage(message, auth().describe(result), "error");
                return;
            }

            window.SNF.flash("success", t3(
                `Welcome back, ${result.user.firstName}.`,
                `Content de vous revoir, ${result.user.firstName}.`,
                `مرحباً بعودتك، ${result.user.firstName}.`
            ), { title: t3("Signed in", "Connecté", "تم تسجيل الدخول") });

            const requested = new URLSearchParams(window.location.search).get("redirect") || "";
            const destination = /^[a-z-]+\.html$/i.test(requested) ? requested : "account.html";

            setTimeout(() => {
                window.location.href = destination;
            }, 350);
        });
    }

    /* =========================
       11. ACCOUNT PROFILE
    ========================= */

    function initAccountProfile() {
        const user = getCurrentUser();

        if (!user) return;

        const nameElement = document.getElementById("accountUserName");
        const emailElement = document.getElementById("accountUserEmail");

        if (nameElement) {
            nameElement.textContent = `${user.firstName} ${user.lastName}`;
        }

        if (emailElement) {
            emailElement.textContent = user.email;
        }

        const firstNameInput = document.getElementById("accountFirstName");
        const lastNameInput = document.getElementById("accountLastName");
        const emailInput = document.getElementById("accountEmail");
        const phoneInput = document.getElementById("accountPhone");

        if (firstNameInput) firstNameInput.value = user.firstName || "";
        if (lastNameInput) lastNameInput.value = user.lastName || "";
        if (emailInput) emailInput.value = user.email || "";
        if (phoneInput) phoneInput.value = user.phone || "";

        const profileForm = document.getElementById("profileForm");

        if (!profileForm || profileForm.dataset.bound) return;

        profileForm.dataset.bound = "true";

        const fields = {
            firstName: "accountFirstName",
            lastName: "accountLastName",
            email: "accountEmail",
            phone: "accountPhone"
        };

        profileForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const message = document.getElementById("profileMessage");
            const submit = profileForm.querySelector('[type="submit"]');

            setBusy(submit, true);

            const result = await auth().updateProfile({
                firstName: fieldValue("accountFirstName"),
                lastName: fieldValue("accountLastName"),
                email: fieldValue("accountEmail"),
                phone: fieldValue("accountPhone")
            });

            setBusy(submit, false);

            if (!result.ok) {
                const first = auth().showFieldErrors(result, fields);

                if (first) first.focus();

                showMessage(message, auth().describe(result), "error");
                return;
            }

            showMessage(message, translate("common.saved"), "success");
            initAccountProfileDisplay(result.user);
        });
    }

    function initAccountProfileDisplay(user) {
        const name = document.getElementById("accountUserName");
        const email = document.getElementById("accountUserEmail");

        if (name) name.textContent = `${user.firstName} ${user.lastName}`;
        if (email) email.textContent = user.email;

        initAuthUI();
    }

    /* =========================
       12. ACCOUNT TABS
    ========================= */

    function initAccountTabs() {
        const tabs = document.querySelectorAll("[data-tab]");
        const panels = document.querySelectorAll(".account-panel");

        if (!tabs.length || !panels.length) return;

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                const target = tab.dataset.tab;

                tabs.forEach((item) => item.classList.remove("active"));

                panels.forEach((panel) => {
                    panel.classList.remove("active");
                    panel.hidden = true;
                });

                tab.classList.add("active");

                const panel = document.getElementById(target);

                if (panel) {
                    panel.classList.add("active");
                    panel.hidden = false;
                }
            });
        });
    }

    /* =========================
       13. ACCOUNT ADDRESSES
    ========================= */

    function initAddresses() {
        const user = getCurrentUser();

        if (!user) return;

        const form = document.getElementById("addressForm");
        const list = document.getElementById("accountAddresses");

        const getAddresses = () => {
            const all = readStorage(STORAGE.addresses, {});
            return all[user.id] || [];
        };

        const renderAddresses = () => {
            if (!list) return;

            const addresses = getAddresses();

            if (!addresses.length) {
                list.textContent = currentLanguage === "ar"
                    ? "لا توجد عناوين محفوظة."
                    : currentLanguage === "fr"
                        ? "Aucune adresse enregistrée."
                        : "No saved addresses.";

                return;
            }

            list.replaceChildren();

            addresses.forEach((address) => {
                const card = document.createElement("div");
                card.className = "address-card";

                const title = document.createElement("h3");
                title.textContent = address.label;

                const details = document.createElement("p");
                details.textContent = `${address.street}, ${address.city}, ${address.postal}`;

                const remove = document.createElement("button");
                remove.type = "button";
                remove.className = "btn btn-outline";
                remove.textContent = currentLanguage === "ar"
                    ? "حذف"
                    : currentLanguage === "fr"
                        ? "Supprimer"
                        : "Delete";

                remove.addEventListener("click", () => {
                    const updated = getAddresses().filter((item) => item.id !== address.id);
                    const all = readStorage(STORAGE.addresses, {});
                    all[user.id] = updated;
                    writeStorage(STORAGE.addresses, all);
                    renderAddresses();

                    window.SNF.toast("info", t3(
                        "Address removed.",
                        "Adresse supprimée.",
                        "تم حذف العنوان."
                    ));
                });

                card.append(title, details, remove);
                list.appendChild(card);
            });
        };

        form?.addEventListener("submit", (event) => {
            event.preventDefault();

            const label = document.getElementById("addressLabel")?.value.trim() || "";
            const street = document.getElementById("accountStreet")?.value.trim() || "";
            const city = document.getElementById("accountCity")?.value.trim() || "";
            const postal = document.getElementById("accountPostal")?.value.trim() || "";

            if (!label || !street || !city) {
                window.SNF.toast("warning", t3(
                    "Add a label, street and city to save the address.",
                    "Ajoutez un nom, une rue et une ville pour enregistrer l'adresse.",
                    "أضف اسماً وشارعاً ومدينة لحفظ العنوان."
                ));
                return;
            }

            const all = readStorage(STORAGE.addresses, {});
            const addresses = all[user.id] || [];

            addresses.push({
                id: Date.now(),
                label,
                street,
                city,
                postal
            });

            all[user.id] = addresses;
            writeStorage(STORAGE.addresses, all);

            form.reset();
            renderAddresses();

            window.SNF.toast("success", t3(
                "Address saved.",
                "Adresse enregistrée.",
                "تم حفظ العنوان."
            ));
        });

        renderAddresses();
    }

    /* =========================
       14. LOGOUT
    ========================= */

    function initLogout() {
        document.getElementById("logoutButton")?.addEventListener("click", async () => {
            const confirmed = await window.SNF.confirm({
                title: t3("Log out?", "Se déconnecter ?", "تسجيل الخروج؟"),
                message: t3(
                    "You will need to log in again to get back to your account.",
                    "Vous devrez vous reconnecter pour retrouver votre compte.",
                    "ستحتاج إلى تسجيل الدخول من جديد للعودة إلى حسابك."
                ),
                confirmLabel: t3("Log out", "Déconnexion", "تسجيل الخروج"),
                cancelLabel: t3("Cancel", "Annuler", "إلغاء"),
                icon: "fa-right-from-bracket",
                tone: "info"
            });

            if (!confirmed) return;

            await auth().logout();

            window.SNF.flash("info", t3(
                "You have been signed out.",
                "Vous avez été déconnecté.",
                "تم تسجيل خروجك."
            ), { title: t3("See you soon", "À bientôt", "إلى اللقاء") });

            window.location.href = "index.html";
        });
    }

    /* =========================
       15. PASSWORD CHANGE
    ========================= */

    function initPasswordChange() {
        const form = document.getElementById("passwordForm");

        if (!form) return;

        const fields = {
            currentPassword: "currentPassword",
            newPassword: "newPassword",
            confirmPassword: "confirmNewPassword"
        };

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            const message = document.getElementById("passwordMessage");
            const submit = form.querySelector('[type="submit"]');

            setBusy(submit, true);

            const result = await auth().changePassword({
                currentPassword: rawValue("currentPassword"),
                newPassword: rawValue("newPassword"),
                confirmPassword: rawValue("confirmNewPassword")
            });

            setBusy(submit, false);

            if (!result.ok) {
                const first = auth().showFieldErrors(result, fields);

                if (first) first.focus();

                showMessage(message, auth().describe(result), "error");
                return;
            }

            showMessage(message, t3(
                "Password changed successfully.",
                "Mot de passe modifié.",
                "تم تغيير كلمة المرور."
            ), "success");

            form.reset();
        });
    }

    /* =========================
       15b. DELETE ACCOUNT
    ========================= */

    function openDeleteDialog() {
        if (typeof HTMLDialogElement === "undefined") return;

        const dialog = document.createElement("dialog");
        dialog.className = "confirm-dialog confirm-error";
        dialog.setAttribute("aria-labelledby", "deleteDialogTitle");

        dialog.innerHTML = `
            <span class="confirm-icon" aria-hidden="true"><i class="fas fa-triangle-exclamation"></i></span>
            <h2 class="confirm-title" id="deleteDialogTitle"></h2>
            <p class="confirm-message"></p>
            <form novalidate class="confirm-form" autocomplete="off">
                <div class="form-group">
                    <label for="deleteConfirmWord"></label>
                    <input type="text" id="deleteConfirmWord" placeholder="DELETE" autocomplete="off" spellcheck="false">
                </div>
                <div class="form-group">
                    <label for="deleteConfirmPassword"></label>
                    <input type="password" id="deleteConfirmPassword" autocomplete="current-password">
                </div>
                <div class="confirm-actions">
                    <button type="button" class="btn btn-ghost" data-role="cancel"></button>
                    <button type="submit" class="btn btn-danger" data-role="submit" disabled></button>
                </div>
            </form>`;

        const $ = (selector) => dialog.querySelector(selector);

        $(".confirm-title").textContent = t3("Delete your account?", "Supprimer votre compte ?", "هل تريد حذف حسابك؟");
        $(".confirm-message").textContent = t3(
            "Your account and saved addresses will be erased for good. Orders already placed are kept for our records. There is no way to recover your account.",
            "Votre compte et vos adresses enregistrées seront supprimés définitivement. Les commandes déjà passées sont conservées pour nos archives. Il est impossible de récupérer votre compte.",
            "سيتم حذف حسابك وعناوينك المحفوظة نهائياً. الطلبات السابقة تبقى محفوظة في سجلاتنا. لا توجد طريقة لاستعادة حسابك."
        );
        $('label[for="deleteConfirmWord"]').textContent = t3("Type DELETE to confirm", "Tapez DELETE pour confirmer", "اكتب DELETE للتأكيد");
        $('label[for="deleteConfirmPassword"]').textContent = t3("Your password", "Votre mot de passe", "كلمة المرور");
        $('[data-role="cancel"]').textContent = t3("Cancel", "Annuler", "إلغاء");
        $('[data-role="submit"]').textContent = t3("Delete my account", "Supprimer mon compte", "حذف حسابي");

        const form = $("form");
        const word = $("#deleteConfirmWord");
        const password = $("#deleteConfirmPassword");
        const submit = $('[data-role="submit"]');

        let busy = false;

        const close = () => {
            if (busy) return;
            dialog.close();
            dialog.remove();
        };

        const refresh = () => {
            submit.disabled = busy || word.value.trim() !== "DELETE" || password.value === "";
        };

        word.addEventListener("input", refresh);
        password.addEventListener("input", refresh);

        $('[data-role="cancel"]').addEventListener("click", close);
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            close();
        });
        dialog.addEventListener("click", (event) => {
            if (event.target === dialog) close();
        });

        form.addEventListener("submit", async (event) => {
            event.preventDefault();

            if (submit.disabled) return;

            busy = true;
            refresh();
            setBusy(submit, true);

            const result = await auth().deleteAccount({ password: password.value });

            if (!result.ok) {
                busy = false;
                setBusy(submit, false);
                refresh();

                const first = auth().showFieldErrors(result, { password: "deleteConfirmPassword" });

                if (first) {
                    first.focus();
                } else {
                    window.SNF.toast("error", auth().describe(result));
                }

                return;
            }

            window.SNF.flash("success", t3(
                "Your account has been deleted.",
                "Votre compte a été supprimé.",
                "تم حذف حسابك."
            ), { title: t3("Account deleted", "Compte supprimé", "تم حذف الحساب") });

            window.location.href = "index.html";
        });

        document.body.appendChild(dialog);
        dialog.showModal();
        word.focus();
    }

    function initDeleteAccount() {
        document.getElementById("deleteAccountButton")?.addEventListener("click", openDeleteDialog);
    }

    /* =========================
       16. FOOTER YEAR
    ========================= */

    function initYear() {
        const year = document.getElementById("currentYear");

        if (year) {
            year.textContent = new Date().getFullYear();
        }
    }

    /* =========================
       17. CART COUNT
    ========================= */

    function updateCartCount() {
        const cart = readStorage("snf_cart", []);
        const count = cart.reduce((total, item) => {
            return total + Number(item.quantity || 0);
        }, 0);

        document.querySelectorAll("#cartCount").forEach((element) => {
            element.textContent = count;
            element.hidden = count === 0;
        });
    }

    window.addEventListener("snf:cartUpdated", updateCartCount);

    /* =========================
       18. INITIALIZE
    ========================= */

    document.addEventListener("DOMContentLoaded", () => {
        initLanguage();
        initAuthUI();
        initTheme();
        initMobileNavigation();
        initPasswordVisibility();
        initNewsletter();
        initRegister();
        initLogin();
        initAccountTabs();
        initLogout();
        initPasswordChange();
        initDeleteAccount();
        initYear();
        updateCartCount();

        window.addEventListener("snf:authChanged", initAuthUI);

        // Ask the server who is logged in (nothing to do in demo mode),
        // then run everything that depends on the answer.
        window.SNF.auth.sync().finally(() => {
            initAuthGuards();
            initAuthUI();
            initAccountProfile();
            initAddresses();
        });
    });

})();