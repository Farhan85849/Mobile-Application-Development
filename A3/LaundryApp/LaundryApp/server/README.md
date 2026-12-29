# 🖥 Fahim Laundry — Backend (Server)

> Node.js + Express + MongoDB REST API powering the Fahim Laundry app.

---

## 📁 Project Location

```
LaundryApp/
└── LaundryApp/
    └── server/                ← This project
        ├── database/
        │   └── db.js          ← MongoDB connection module
        ├── models/
        │   ├── Service.js     ← Laundry service schema
        │   ├── Order.js       ← Customer order schema
        │   └── Complaint.js   ← Complaint/feedback schema
        ├── routes/
        │   ├── serviceRoutes.js  ← GET /api/services
        │   ├── orderRoutes.js    ← POST/GET/PATCH /api/orders
        │   └── complaintRoutes.js ← POST /api/complaints
        ├── utils/
        │   └── phone.js       ← Phone number normalisation helpers
        ├── server.js          ← App entry point
        ├── .env               ← Environment variables (do NOT commit)
        ├── .env.example       ← Template for environment variables
        └── package.json       ← Dependencies
```

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | v18+ | JavaScript runtime |
| **Express** | ^5.3.0 | HTTP server & routing |
| **Mongoose** | ^9.12.3 | MongoDB ODM |
| **dotenv** | ^18.0.10 | Environment variable loading |
| **cors** | ^2.8.6 | Cross-Origin Resource Sharing |
| **nodemon** | ^3.1.14 | Auto-restart in development |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- A **MongoDB Atlas** cluster (free tier is enough)

### 1. Install Dependencies

```powershell
cd LaundryApp\server
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```powershell
copy .env.example .env
```

**Edit `.env`:**

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/fahim_laundry?retryWrites=true&w=majority
ADMIN_API_KEY=your_long_random_secret_key_here
```

> **How to get MONGO_URI:**
> 1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
> 2. Create a free cluster → **Connect** → **Connect your application**
> 3. Copy the connection string and replace `<username>` and `<password>`

### 3. Start the Server

**Development (auto-restart on file changes):**
```powershell
npm run dev
```

**Production:**
```powershell
npm start
```

The server starts at: **`http://localhost:5000`**

---

## 🔌 API Endpoints

### Base URL
```
http://localhost:5000/api
```

---

### ✅ Health Check

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Server health check |
| `GET` | `/` | API status message |

**Response:**
```json
{ "status": "OK" }
```

---

### 🧺 Services

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/services` | Get all active laundry services | Public |

**Response:**
```json
[
  {
    "_id": "abc123",
    "name": "Dry Cleaning",
    "description": "Professional cleaning for delicate garments.",
    "price": 250,
    "unit": "per item",
    "active": true
  }
]
```

---

### 📦 Orders

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/orders` | Place a new order | Public |
| `GET` | `/api/orders?phone=923001234567` | Get orders by phone number | Public |
| `PATCH` | `/api/orders/:id/status` | Update order status | 🔐 Admin |

#### POST `/api/orders` — Request Body

```json
{
  "customerName": "Ali Khan",
  "phone": "03001234567",
  "address": "House #5, Street 3, F-8/2, Islamabad",
  "serviceId": "abc123",
  "quantity": 2,
  "pickupDate": "2026-11-28",
  "notes": "Handle with care"
}
```

**Validation Rules:**
- `customerName` — required, non-empty string
- `phone` — valid Pakistani mobile number (`03XXXXXXXXX` or `923XXXXXXXXX`)
- `address` — required, non-empty string
- `serviceId` — valid MongoDB ObjectId of an active service
- `quantity` — positive integer (≥ 1)
- `pickupDate` — real calendar date in `YYYY-MM-DD` format
- `notes` — optional

**Success Response (201):**
```json
{
  "message": "Order placed successfully",
  "order": {
    "_id": "ord123",
    "customerName": "Ali Khan",
    "serviceName": "Dry Cleaning",
    "totalPrice": 500,
    "status": "Pending",
    "pickupDate": "2026-11-28"
  }
}
```

#### PATCH `/api/orders/:id/status` — Update Status (Admin Only)

**Required Header:**
```
x-admin-key: your_admin_api_key
```

**Request Body:**
```json
{ "status": "Picked Up" }
```

**Valid Status Values:**
```
Pending → Picked Up → Processing → Completed → Delivered
                                             → Cancelled
```

---

### 💬 Complaints

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/complaints` | Submit a complaint or feedback | Public |

#### POST `/api/complaints` — Request Body

```json
{
  "customerName": "Sara Ahmed",
  "phone": "03121234567",
  "message": "My shirt was damaged during dry cleaning.",
  "orderId": "ABC123DE"
}
```

**Validation Rules:**
- `customerName` — required
- `phone` — valid Pakistani mobile number
- `message` — required, minimum 10 characters
- `orderId` — optional, used to link to a specific order

---

## 🗄 Database Models

### Service
```javascript
{
  name: String,          // e.g. "Dry Cleaning"
  description: String,
  icon: String,          // emoji or icon key
  price: Number,         // per-item price in PKR
  unit: String,          // e.g. "per item"
  active: Boolean        // default: true
}
```

### Order
```javascript
{
  customerName: String,
  phone: String,         // normalized: 923XXXXXXXXX
  address: String,
  service: ObjectId,     // ref → Service
  serviceName: String,   // denormalized copy
  quantity: Number,
  price: Number,         // per-item price at time of order
  totalPrice: Number,    // price × quantity
  pickupDate: String,    // YYYY-MM-DD
  notes: String,
  status: String,        // enum: Pending | Picked Up | Processing | Completed | Delivered | Cancelled
  createdAt: Date,
  updatedAt: Date
}
```

### Complaint
```javascript
{
  customerName: String,
  phone: String,
  message: String,
  orderId: String,       // optional reference
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🌱 Database Seeding

On startup, if the `services` collection is **empty**, the server automatically seeds 5 demo services:

| Service | Price |
|---|---|
| Dry Cleaning | Rs. 250 |
| Regular Laundry | Rs. 150 |
| Curtain Cleaning | Rs. 500 |
| Ironing | Rs. 100 |
| Special Garments | Rs. 300 |

---

## 🔐 Admin API Key

The `ADMIN_API_KEY` in `.env` protects the status update endpoint.

**Generating a secure key:**
```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

**Using it in requests:**
```
Header: x-admin-key: your_key_here
```

---

## 📡 Phone Number Normalisation

All phone numbers are automatically normalised to international format before saving:

| Input | Stored As |
|---|---|
| `03001234567` | `923001234567` |
| `+923001234567` | `923001234567` |
| `923001234567` | `923001234567` |

---

## 🌍 Deployment

### Local Network (Mobile Testing)

```powershell
npm start
```

Find your local IP:
```powershell
ipconfig | findstr "IPv4"
```

Then set the mobile app's `EXPO_PUBLIC_API_URL` to:
```
http://192.168.X.X:5000/api
```

### Production (Vercel / Railway / Render)

The server is stateless and can be deployed to any Node.js platform:

1. Push the `server/` folder to a Git repository
2. Connect to **Vercel**, **Railway**, or **Render**
3. Set environment variables: `MONGO_URI`, `ADMIN_API_KEY`, `PORT`
4. The deployed URL becomes your `EXPO_PUBLIC_API_URL`

**Current deployment:**
```
https://laundry-app-weld-eight.vercel.app/api
```

---

## 🔧 Available Scripts

```powershell
npm start        # Start server with node
npm run dev      # Start server with nodemon (auto-restart)
```

---

## ⚙️ Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `PORT` | No (default: 5000) | Port to listen on |
| `MONGO_URI` | ✅ Yes | MongoDB Atlas connection string |
| `ADMIN_API_KEY` | ✅ Yes | Secret key for admin endpoints |

---

## 📞 Contact

**Fahim Laundry**  
F-8/2, Islamabad, Pakistan
