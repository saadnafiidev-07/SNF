# SNF - E-commerce Platform

A multilingual online shop (English, French, Arabic with full RTL support) built with
HTML, CSS, JavaScript, PHP and MySQL. Browse products, fill a cart, check out, and
manage a customer account.

> **Status:** the storefront and the account system (register, login, profile,
> password, delete account) are connected to a PHP + MySQL backend. Products, cart,
> wishlist and orders still run on demo data in the browser. See the [roadmap](#roadmap).

## Screenshots

### Home page (light and dark theme)

| Light | Dark |
|-------|------|
| ![Home, light theme](screenshots/home-light.png) | ![Home, dark theme](screenshots/home-dark.png) |

### Language switcher (English, Français, العربية)

<p align="center">
  <img src="screenshots/language-switcher.png" alt="Language switcher" width="320">
</p>

### Account

| Register | Log in |
|----------|--------|
| ![Register page](screenshots/register.png) | ![Login page](screenshots/login.png) |

### Shop

![Shop page with filters, search and sorting](screenshots/shop.png)

### Cart and checkout

![Shopping cart](screenshots/cart.png)

![Checkout page](screenshots/checkout.png)

## Features

**Storefront**
- Product catalogue with category filters, search, sorting and pagination
- Product page, wishlist, shopping cart with quantity limits from stock
- Coupon code (`SNF10` = 10 % off) and automatic shipping rules
- Checkout (cash on delivery or card form) with a cancel-order flow
- Light and dark theme, English / French / Arabic (RTL), responsive layout
- Consistent notifications (success, error, warning, info) and inline form validation

**Accounts (PHP + MySQL)**
- Register, log in, log out, session check
- Edit profile, change password, delete account
- Passwords hashed with `password_hash` (bcrypt), prepared SQL statements,
  `HttpOnly` + `SameSite` session cookie, login attempt limiting

## Demo mode (no backend needed)

The frontend detects whether the PHP backend answers. If it does not (for example on
**GitHub Pages**, or when the files are opened without a PHP server), accounts are
stored in the browser's `localStorage` instead. Everything stays usable for a live
demo. Demo mode is for presentation only: passwords are **not** hashed there.

## Quick start (XAMPP)

1. Start **Apache** and **MySQL** in XAMPP.
2. Copy this folder to `C:\xampp\htdocs\SNF`.
3. In phpMyAdmin, import `database/schema.sql`, then `database/seed.sql`.
4. Check `http://localhost/SNF/backend/api/health.php` answers `"success": true`.
5. Open `http://localhost/SNF/frontend/html/index.html`.

Full steps and the API reference: [`documentation/SETUP_XAMPP.md`](documentation/SETUP_XAMPP.md).

## Project structure

```
SNF/
├── frontend/
│   ├── html/            Pages: index, shop, product, cart, checkout, login, register, account
│   ├── css/             style.css (design system), shop.css (inner pages), responsive.css
│   ├── js/              main.js (UI + account), api.js (backend layer), ui.js (toasts, dialogs,
│   │                    validation), shop.js (catalogue), cart.js (cart + checkout)
│   └── assets/          Images
├── backend/
│   ├── api/             health.php and auth/ (register, login, logout, me,
│   │                    update-profile, change-password, delete-account)
│   ├── includes/        bootstrap.php (config, JSON helpers, PDO, sessions)
│   └── config/          config.php (database settings)
├── database/            schema.sql, seed.sql
├── documentation/       Setup guide and API reference
└── screenshots/         Images used in this README
```

## Configuration

Database settings live in `backend/config/config.php` (XAMPP defaults: user `root`,
empty password). Change them if your MySQL setup differs, and never commit real
credentials. Set `debug` to `false` in production.

## Roadmap

- [ ] Products API (read the catalogue from MySQL instead of `shop.js`)
- [ ] Orders API (server-side price and stock check, orders saved in MySQL)
- [ ] Cart, addresses and wishlist saved per account
- [ ] Password reset by email
- [ ] Admin dashboard (products, categories, orders, customers)
- [ ] Terms and privacy pages

## License

[MIT](LICENSE) © 2026 Saad Nafii
