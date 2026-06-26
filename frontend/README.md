# Delhivery - Food Delivery Frontend

A modern, user-attractive food delivery website built with React and Vite.

## 🎯 Features

- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **User Authentication** - Register and login functionality
- **Restaurant Browsing** - Browse restaurants with ratings and delivery info
- **Menu Viewing** - View menu items from each restaurant
- **Shopping Cart** - Add items, manage quantities, and checkout
- **User Profile** - Manage account and change password
- **Modern UI** - Beautiful gradient design with smooth animations

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Fast build tool and dev server
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API calls
- **Lucide React** - Icon library

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Navbar.css
│   │   ├── Footer.jsx
│   │   └── Footer.css
│   ├── pages/
│   │   ├── Home.jsx & Home.css
│   │   ├── Login.jsx & Auth.css
│   │   ├── Register.jsx
│   │   ├── RestaurantBrowse.jsx & RestaurantBrowse.css
│   │   ├── Cart.jsx & Cart.css
│   │   └── Profile.jsx & Profile.css
│   ├── services/
│   │   └── api.js (API configuration)
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
└── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## 📡 API Integration

The frontend is configured to work with your backend API at `http://localhost:8000/api`

### Configured Endpoints:

- **Auth**: `/users/register`, `/users/login`, `/users/logout`, `/users/changePassword`
- **Restaurants**: `/restaurent/register`, `/restaurent/addFoodItem`
- **Orders**: `/users/order/orderItem`
- **Reviews**: `/review/Reviewfood`

## 🎨 Design Features

- **Delhivery Orange** (#ff5200) - Primary brand color
- **Dark backgrounds** - Modern aesthetic
- **Smooth animations** - Floating elements, hover effects
- **Mobile-first design** - Fully responsive
- **Accessibility** - Semantic HTML and proper contrast

## 📱 Pages

1. **Home** - Landing page with features and call-to-action
2. **Login** - User authentication
3. **Register** - New user registration
4. **Restaurants** - Browse and search restaurants
5. **Cart** - Manage orders and checkout
6. **Profile** - User account management

## 🔐 Authentication

- JWT tokens stored in localStorage
- Automatic token inclusion in API requests
- Protected routes that redirect to login if not authenticated

## 💾 Local Storage

- `user` - User profile data
- `token` - JWT authentication token
- `cart` - Shopping cart items

## 📝 Notes

- Mock restaurant and food data is included for demo purposes
- Replace with real API calls in production
- Update CORS_ORIGIN in backend to match frontend URL
- Configure your Cloudinary details for image uploads

## 🤝 Contributing

Feel free to customize colors, add more features, or improve the UI!

## 📄 License

This project is part of the Delhivery food delivery platform.
