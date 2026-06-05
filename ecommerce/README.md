# E-Shop — Full-Stack E-Commerce Application

A production-ready MERN stack e-commerce template with customer storefront, admin panel, delivery portal, PayHere payments, coupon system, and role-based authentication.

## Tech Stack

**Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, Cloudinary, PayHere, Nodemailer

**Frontend:** React 18, Vite, Tailwind CSS, Redux Toolkit, React Router v6, Recharts

## Features

- JWT authentication with httpOnly cookies (customer, admin, delivery roles)
- Product catalog with filters, search, pagination, and reviews
- Shopping cart, wishlist, and checkout with coupon validation
- PayHere payments (cards, eZ Cash, local methods) and Cash on Delivery
- Order tracking with status timeline
- Admin dashboard with analytics charts
- Delivery person portal for order fulfillment
- Email notifications on order events
- Cloudinary image uploads
- Dark mode toggle

## Project Structure

```
ecommerce/
├── server/     # Express.js API
├── client/     # React + Vite frontend
└── README.md
```

## Setup Instructions

### 1. Clone the repository

```bash
git clone <repository-url>
cd ecommerce
```

### 2. Install server dependencies

```bash
cd server
npm install
```

### 3. Install client dependencies

```bash
cd ../client
npm install
```

### 4. Set up environment variables

Copy the example env files and fill in your values:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**server/.env**
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
PAYHERE_MERCHANT_ID=your_merchant_id
PAYHERE_MERCHANT_SECRET=your_merchant_secret
PAYHERE_SANDBOX=true
SERVER_URL=http://localhost:5000
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLIENT_URL=http://localhost:5173
```

**client/.env**
```
VITE_API_URL=http://localhost:5000/api
```

### PayHere Setup

1. Create a merchant account at [payhere.lk](https://www.payhere.lk)
2. Get your **Merchant ID** and **Merchant Secret** from the dashboard
3. Add them to `server/.env`
4. Set `PAYHERE_SANDBOX=true` for testing (uses sandbox.payhere.lk)
5. For local notify URL testing, use [ngrok](https://ngrok.com) to expose your server and set `SERVER_URL` to the ngrok URL

### 5. Start MongoDB

Run MongoDB locally or use [MongoDB Atlas](https://www.mongodb.com/atlas).

### 6. Seed the database

```bash
cd server
npm run seed
```

This creates:
- Admin: `admin@shop.com` / `Admin@123`
- Delivery: `delivery@shop.com` / `Delivery@123`
- 5 categories, 15 sub-categories, 20 products, 2 coupons

### 7. Run the backend

```bash
cd server
npm run dev
```

Server runs at http://localhost:5000

### 8. Run the frontend

```bash
cd client
npm run dev
```

App runs at http://localhost:5173

## Access Points

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Customer storefront |
| http://localhost:5173/admin | Admin panel |
| http://localhost:5173/delivery | Delivery portal |

## Default Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@shop.com | Admin@123 |
| Delivery | delivery@shop.com | Delivery@123 |

## API Endpoints

- `POST /api/auth/register` — Register customer
- `POST /api/auth/login` — Login
- `GET /api/products` — List products (with filters)
- `POST /api/orders` — Create order
- `POST /api/payhere/notify` — PayHere payment webhook
- `POST /api/coupons/validate` — Validate coupon
- `GET /api/users/dashboard` — Admin dashboard stats
- `GET /api/delivery/my-deliveries` — Delivery orders

See route files in `server/routes/` for the complete API reference.

## Coupon Codes (Seeded)

| Code | Type | Value | Min Order |
|------|------|-------|-----------|
| SAVE10 | 10% off | — | LKR 2,000 |
| FLAT500 | Fixed | LKR 500 | LKR 5,000 |

## License

MIT


Admin
admin@shop.com
Admin@123

Delivery
delivery@shop.com
Delivery@123

user
test
test@gamil.com
qwerty