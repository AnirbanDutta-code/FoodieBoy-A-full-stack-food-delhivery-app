# Delhivery - Food Delivery & Restaurant Platform

A modern, full-stack food delivery application built with React, Node.js, Express, and MongoDB. The system includes features for user authentication, restaurant browsing, menu item selection, cart management, image uploading (via Cloudinary), and secure payment integration (via Razorpay).

---

## 🏗️ System Architecture & Design

The project is structured as a decoupled client-server architecture consisting of a React-based Single Page Application (SPA) frontend and an Express-based REST API backend.

```mermaid
graph TD
    Client[React Frontend / Vite] <-->|HTTP / REST API| Server[Express Backend]
    Server <-->|Mongoose ODM| DB[(MongoDB)]
    Server <-->|Multer API| Cloudinary[Cloudinary Cloud Storage]
    Server <-->|Razorpay SDK| Razorpay[Razorpay Payment Gateway]
```

### 📂 Directory Structure

#### Root (Backend Service)
```
├── app.js                 # Express application initialization & middleware config
├── index.js               # Application entry point & database connection
├── package.json           # Backend dependencies and configuration
├── src/
│   ├── db/                # Database connection configuration (MongoDB)
│   ├── controllers/       # Business logic controllers
│   ├── models/            # Mongoose schemas & data models (User, Restaurant, Order, etc.)
│   ├── routes/            # Express router declarations
│   ├── middlewares/       # JWT Authentication & Multer upload middleware
│   ├── services/          # External integrations & operations
│   └── utils/             # Helper classes (ApiResponse, ApiError, AsyncHandler)
```

#### Frontend (`/frontend`)
```
├── vite.config.js         # Vite bundling configuration
├── package.json           # Frontend dependencies (React, Axios, Lucide Icons)
├── index.html             # Main HTML template wrapper
├── src/
│   ├── main.jsx           # React app mount entry point
│   ├── App.jsx            # Routing, layout orchestration, and global cart state
│   ├── components/        # Reusable global components (Navbar, Footer, MenuItem, etc.)
│   ├── pages/             # Page views (Home, RestaurantBrowse, Cart, Profile, etc.)
│   └── services/          # API Axios configuration & endpoint definitions
```

---

## 🔄 Core Action Flows

### 1. Authentication Flow
```mermaid
sequenceDiagram
    participant User as React Frontend
    participant Server as Express Backend
    participant DB as MongoDB

    User->>Server: POST /api/users/register (Form Data with Avatar/Cover Image)
    Server->>Server: Multer uploads images to Cloudinary
    Server->>DB: Save user credentials & Cloudinary URLs
    Server-->>User: Registration Success Response

    User->>Server: POST /api/users/login (Credentials)
    Server->>DB: Validate user and match passwords (bcrypt)
    Server->>Server: Generate Access Token (JWT) & Refresh Token
    Server-->>User: Send Access Token & Set Refresh Token in HttpOnly cookie
    User->>User: Store Access Token in localStorage & Authorization Header
```

### 2. Order & Payment Flow
```mermaid
sequenceDiagram
    participant User as React Frontend
    participant Server as Express Backend
    participant Razorpay as Razorpay API
    participant DB as MongoDB

    User->>Server: POST /api/payment/createorder (Amount, Currency)
    Server->>Razorpay: Instantiate Razorpay Order via SDK
    Razorpay-->>Server: Return Razorpay Order Details
    Server-->>User: Return Order details (Order ID, key)
    User->>User: Load Checkout Modal & trigger user payment
    User->>Server: POST /api/payment/paymentverify (Signature, Payment ID, Order ID)
    Server->>Server: Verify SHA-256 HMAC Signature
    Server->>DB: Save finalized Order to Database (Status: Paid/Success)
    Server-->>User: Payment verification & Order confirmation response
```

### 3. File Upload Flow
- When registering a user, **Multer** intercepts multipart/form-data.
- The files are stored temporarily on the server, uploaded asynchronously to **Cloudinary** using the Cloudinary API.
- Upon completion, the temporary local files are cleaned up, and the persistent Cloudinary asset URL is saved directly into the user document in **MongoDB**.

---

## 🛠️ Setup & Installation

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm** (v9+ recommended)
- **MongoDB** (Local instance or MongoDB Atlas cluster URI)
- Cloudinary & Razorpay sandbox developer accounts

### 1. Clone the Repository
```bash
git clone <repository-url>
cd delhivery
```

### 2. Backend Setup
1. Create a `.env` file in the root directory containing the following environment variables:
   ```env
   PORT=8000
   MONGODB_URI=mongodb://localhost:27017/delhivery
   CORS_ORIGIN=http://localhost:5173
   
   ACCESS_TOKEN_SECRET=your_jwt_access_secret
   ACCESS_TOKEN_EXPIRY=1d
   REFRESH_TOKEN_SECRET=your_jwt_refresh_secret
   REFRESH_TOKEN_EXPIRY=10d
   
   CLOUDINARY_CLOUD_NAME=your_cloudinary_name
   CLOUDINARY_API_KEY=your_cloudinary_key
   CLOUDINARY_API_SECRET=your_cloudinary_secret
   
   RAZORPAY_API_KEY=your_razorpay_key_id
   RAZORPAY_API_SECRET=your_razorpay_secret
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the backend development server (via Nodemon):
   ```bash
   npm run dev
   ```
   *Note: If no custom script is present, start using `npx nodemon index.js`.*

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the Vite development server:
   ```bash
   npm run dev
   ```

The application will be accessible at: **`http://localhost:5173`** (or the port shown in terminal output).

---

## 📡 REST API Endpoints Overview

| Service | HTTP Method | Endpoint | Description | Middleware |
| :--- | :--- | :--- | :--- | :--- |
| **Users** | `POST` | `/api/users/register` | Register new customer account | Multer upload fields |
| | `POST` | `/api/users/login` | Authenticate user & issue tokens | None |
| | `POST` | `/api/users/logout` | Revoke session & clear cookies | verifyJwtToken |
| | `POST` | `/api/users/changePassword` | Change current user password | verifyJwtToken |
| **Restaurants** | `POST` | `/api/restaurent/register` | Create restaurant entry | None |
| | `POST` | `/api/restaurent/addFoodItem` | Add menu item to restaurant | None |
| | `GET` | `/api/restaurent/getAllRestaurent` | Retrieve list of all restaurants | None |
| **Foods** | `GET` | `/api/foods/getAllFood?id=<id>` | Fetch menu list for restaurant ID | None |
| **Orders** | `POST` | `/api/order/orderItem` | Create order record | None |
| | `GET` | `/api/order/getorders` | Fetch user orders list | None |
| **Payment** | `POST` | `/api/payment/createorder` | Create order order on Razorpay | None |
| | `POST` | `/api/payment/paymentverify` | Verify payment callback signature | None |
