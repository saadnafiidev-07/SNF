# SNF - Installation du backend (XAMPP)

## 1. Installer le projet
1. Démarrer **Apache** et **MySQL** dans le panneau XAMPP.
2. Copier le dossier **SNF** (celui qui contient `frontend/`, `backend/`, `database/`) dans `C:\xampp\htdocs\`.
   Le chemin final doit être `C:\xampp\htdocs\SNF\backend\...`.

## 2. Créer la base de données
1. Ouvrir **http://localhost/phpmyadmin**.
2. Onglet **Importer** → choisir `database/schema.sql` → **Exécuter**.
3. Choisir la base `snf_db` à gauche, puis **Importer** → `database/seed.sql` → **Exécuter**.

Vous devez voir 8 tables : `users`, `login_attempts`, `categories`, `products`,
`addresses`, `wishlist`, `orders`, `order_items`.

## 3. Vérifier que tout fonctionne
Ouvrir **http://localhost/SNF/backend/api/health.php**.
Réponse attendue :

```json
{ "success": true, "code": "HEALTHY", "message": "Backend is working.",
  "data": { "database": "snf_db", "tables": 8, "php": "8.x.x" } }
```

Si MySQL a un mot de passe, le modifier dans `backend/config/config.php`.

## 4. Le site
**http://localhost/SNF/frontend/html/index.html**

### Mode démo
Si le backend ne répond pas (GitHub Pages, fichiers ouverts sans serveur PHP), le site
bascule automatiquement en **mode démo** : les comptes sont gardés dans le `localStorage`
du navigateur. Ce mode sert uniquement à la présentation (mots de passe non hachés).
Avec XAMPP, le site utilise toujours le vrai backend.

---

## API d'authentification

Toutes les réponses sont en JSON : `{ success, code, message, data | errors }`.
Les requêtes `POST` doivent envoyer `Content-Type: application/json`.

| Méthode | URL | Corps | Succès |
|---|---|---|---|
| POST | `/backend/api/auth/register.php` | `firstName, lastName, email, phone?, password, confirmPassword?` | 201 `REGISTERED` |
| POST | `/backend/api/auth/login.php` | `email, password` | 200 `LOGGED_IN` |
| POST | `/backend/api/auth/logout.php` | - | 200 `LOGGED_OUT` |
| GET | `/backend/api/auth/me.php` | - | 200, `data.user` = utilisateur ou `null` |
| POST | `/backend/api/auth/update-profile.php` | `firstName, lastName, email, phone?` (connecté) | 200 `PROFILE_UPDATED` |
| POST | `/backend/api/auth/change-password.php` | `currentPassword, newPassword, confirmPassword?` (connecté) | 200 `PASSWORD_CHANGED` |
| POST | `/backend/api/auth/delete-account.php` | `password` (connecté) | 200 `ACCOUNT_DELETED` |

La suppression du compte efface aussi les adresses et la liste de souhaits (`ON DELETE CASCADE`).
Les commandes déjà passées sont conservées pour la comptabilité, avec `user_id = NULL`.

### Codes d'erreur
| HTTP | code | Signification |
|---|---|---|
| 422 | `VALIDATION_ERROR` | champs invalides (détail dans `errors`) |
| 409 | `EMAIL_EXISTS` | email déjà utilisé |
| 401 | `INVALID_CREDENTIALS` | email ou mot de passe incorrect |
| 401 | `NOT_AUTHENTICATED` | connexion requise |
| 403 | `WRONG_PASSWORD` | mot de passe actuel incorrect (changement de mot de passe, suppression du compte) |
| 429 | `TOO_MANY_ATTEMPTS` | 5 échecs en 15 minutes (même email + même IP) |
| 415 | `UNSUPPORTED_MEDIA_TYPE` | `Content-Type` différent de `application/json` |
| 405 | `METHOD_NOT_ALLOWED` | mauvaise méthode HTTP |
| 500 | `SERVER_ERROR` | erreur serveur (détail visible seulement si `debug` = true) |

### Sécurité en place
- Mots de passe hachés avec `password_hash` (bcrypt), jamais stockés en clair.
- Requêtes SQL préparées (PDO) : pas d'injection SQL.
- Session par cookie `HttpOnly` + `SameSite=Lax`, identifiant régénéré à la connexion.
- Message identique pour « email inconnu » et « mot de passe faux ».
- Les dossiers `config/`, `includes/` et `database/` sont bloqués par `.htaccess`.

### Test rapide sans le frontend (PowerShell)
```powershell
curl.exe -X POST http://localhost/SNF/backend/api/auth/register.php `
  -H "Content-Type: application/json" `
  -d '{\"firstName\":\"Saad\",\"lastName\":\"Nafii\",\"email\":\"saad@test.com\",\"password\":\"Password123\"}'
```