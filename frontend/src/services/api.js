import axios from 'axios'
import { WrapTextIcon } from 'lucide-react'

const API_BASE_URL = 'http://localhost:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true
})

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

//  ===== auth endpoints — register, login, logout, change password =====
export const authAPI = {
  register: (data) => api.post('/users/register', data),
  login: (credentials) => api.post('/users/login', credentials),
  logout: () => api.post('/users/logout'),
  changePassword: (data) => api.post('/users/changePassword', data)
}

//  ===== restaurent endpoints — register restaurent, manage food items, browse nearby =====
export const restaurantAPI = {
  register: (data) => api.post('/restaurent/register', data),
  addFoodItem: (data) => api.post('/restaurent/addFoodItem', data),
  getAllfood: () => api.get('/restaurent/getFoods'),
  getAllRestaurent: () => api.get('/restaurent/getAllRestaurent'),

  // Fetch restaurants near user's GPS coordinates
  // radius is in meters (default 5000 = 5km)
  getNearby: (lat, lng, radius = 5000) =>
    api.get(`/restaurent/getNearby?lat=${lat}&lng=${lng}&radius=${radius}`),
}

//  ===== cart endpoints — add items to cart =====
export const cartAPI = {
  addToCart: (data) => api.post('/cart/addtocart', data)
}

//  ===== food endpoints — get food list for a specific restaurent =====
export const FoodAPI = {
  getAllFoods: (data) => api.get(`/foods/getAllFood?id=${data}`,)
}

//  ===== order endpoints — place orders, view history, update status =====
export const orderAPI = {
  createOrder: (data) => api.post('/order/orderItem', data),
  getOrders: () => api.get('/order/getorders'),
  listOrders: () => api.get('/order/listorders'),
  updateOrderStatus: (data) => api.post('/order/updatestatus', data)
}

//  ===== review endpoints — submit a food review and rating =====
export const reviewAPI = {
  addReview: (data) => api.post('/review/Reviewfood', data)
}

//  ===== razorpay endpoints — create payment order and verify payment signature =====
export const razorpayAPI = {
  createOrder: (data) => api.post('/payment/createorder', data),
  verifyPayment: (data) => api.post('/payment/paymentverify', data)
}

//  ===== ai chat endpoint — send user message to gemini model =====
export const aiChat = {
  chatWithModel: (data) => api.post("/ai/chat", data)
}

export default api
