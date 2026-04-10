# E-Commerce API

A RESTful API built with Node.js, Express, and Firebase Firestore.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express 5
- **Database:** Firebase Firestore
- **Authentication:** JWT + bcrypt
- **Validation:** Joi
- **Email:** Nodemailer (Gmail)
- **Payment:** Stripe

---

## Prerequisites

- Node.js v18+
- Firebase project with Firestore enabled
- Gmail account with App Password enabled
- Stripe account (for payments)

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/your-repo/ecommerce-api.git
cd ecommerce-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Add Firebase Service Account

- Go to Firebase Console → Project Settings → Service Accounts
- Click **Generate new private key**
- Save the file as `serviceAccountKey.json` in the root of the project

### 4. Create `.env` file

Create a `.env` file in the root of the project based on `.env.example`:

```env
PORT=3000

JWT_SECRET=your_random_secret_key

EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password

STRIPE_SECRET_KEY=sk_test_xxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxx
```

> To generate a secure `JWT_SECRET`, run:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

> For `EMAIL_PASS`, use a Gmail **App Password**:
> Google Account → Security → 2-Step Verification → App Passwords

### 5. Run the server

```bash
# Development
npm run dev

# Production
npm start
```

Server will run on `http://localhost:3000`

---

## API Endpoints

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login with email & password | ❌ |
| POST | `/api/auth/login/phone` | Login with phone & password | ❌ |
| GET | `/api/auth/verify/:id` | Verify email | ❌ |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/users/me` | Get my profile | ✅ |
| PUT | `/api/users/me` | Update my profile | ✅ |

### Categories
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/categories` | Get all categories | ❌ |
| GET | `/categories/:id` | Get category by ID | ❌ |
| POST | `/categories` | Add category | ✅ Admin |
| PUT | `/categories/:id` | Update category | ✅ Admin |
| DELETE | `/categories/:id` | Delete category | ✅ Admin |

### Products
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/products` | Get all products | ❌ |
| GET | `/products/:id` | Get product by ID | ❌ |
| POST | `/products` | Add product | ✅ Admin |
| PUT | `/products/:id` | Update product | ✅ Admin |
| DELETE | `/products/:id` | Delete product | ✅ Admin |

### Cart
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/cart` | Get cart | ✅ |
| POST | `/cart` | Add item to cart | ✅ |
| PATCH | `/cart/:productId` | Update item quantity | ✅ |
| DELETE | `/cart/:productId` | Remove item from cart | ✅ |
| DELETE | `/cart` | Clear cart | ✅ |
| POST | `/cart/checkout` | Proceed to checkout | ✅ |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/orders/me` | Get my orders | ✅ |
| GET | `/orders/:id` | Get order by ID | ✅ |

### Wishlist
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/wishlist` | Get my wishlist | ✅ |
| POST | `/wishlist/:productId` | Add to wishlist | ✅ |
| DELETE | `/wishlist/:productId` | Remove from wishlist | ✅ |

### Reviews
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/reviews/product/:productId` | Get product reviews | ❌ |
| POST | `/reviews` | Add review | ✅ |
| DELETE | `/reviews/:id` | Delete review | ✅ |

### Admin
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/admin/users` | Get all users | ✅ Admin |
| GET | `/admin/users/:id` | Get user by ID | ✅ Admin |
| PUT | `/admin/users/:id/approve` | Approve user | ✅ Admin |
| PUT | `/admin/users/:id/restrict` | Restrict user | ✅ Admin |
| DELETE | `/admin/users/:id` | Delete user | ✅ Admin |
| GET | `/admin/orders` | Get all orders | ✅ Admin |
| PATCH | `/admin/orders/:id/status` | Update order status | ✅ Admin |

---

## Authentication

All protected routes require a token in the request headers:

```
token: eyJhbGciOiJIUzI1NiJ9...
```

Get the token from the login response.

---

## Making an Admin

After registering, go to Firebase Console → Firestore → `users` collection and change the `role` field from `customer` to `admin`.

---

## Git Workflow

```bash
# Create a new feature branch
git checkout -b feature/your-feature-name

# Push your branch
git push origin feature/your-feature-name

# Open a Pull Request to dev branch
```

- `main` → production ready
- `dev` → integration branch
- `feature/*` → new features
- `fix/*` → bug fixes

---

## Project Structure

```
ecommerce-api/
├── src/
│   ├── config/         # Firebase, Stripe, ENV config
│   ├── constants/      # ORDER_STATUS, ROLES, etc.
│   ├── controllers/    # Request handlers
│   ├── middlewares/    # Auth, validation, error handling
│   ├── models/         # Firestore operations
│   ├── routes/         # API routes
│   ├── services/       # Business logic services (e.g. payment)
│   ├── utils/          # Helpers (response, email)
│   └── validation/     # Joi schemas
├── src/app.js
├── server.js
├── .env
├── .env.example
├── RULES.md
└── serviceAccountKey.json  ← never commit this
```
