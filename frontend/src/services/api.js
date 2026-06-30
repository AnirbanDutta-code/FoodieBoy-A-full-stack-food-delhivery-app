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

// Auth endpoints
export const authAPI = {
  register: (data) => api.post('/users/register', data),
  login: (credentials) => api.post('/users/login', credentials),
  logout: () => api.post('/users/logout'),
  changePassword: (data) => api.post('/users/changePassword', data)
}

// Restaurant endpoints
export const restaurantAPI = {
  register: (data) => api.post('/restaurent/register', data),
  addFoodItem: (data) => api.post('/restaurent/addFoodItem', data),
  getAllfood: () => api.get('/restaurent/getFoods'),
  getAllRestaurent: () => api.get('/restaurent/getAllRestaurent')

}

export const cartAPI = {
  addToCart: (data) => api.post('/cart/addtocart', data)
}

export const FoodAPI = {
  getAllFoods: (data) => api.get(`/foods/getAllFood?id=${data}`,)
}

// Order endpoints
export const orderAPI = {
  createOrder: (data) => api.post('/order/orderItem', data),
  getOrders: () => api.get('/order/getorders'),
  listOrders: () => api.get('/order/listorders'),
  updateOrderStatus: (data) => api.post('/order/updatestatus', data)
}

// Review endpoints
export const reviewAPI = {
  addReview: (data) => api.post('/review/Reviewfood', data)
}

export const razorpayAPI = {
  createOrder: (data) => api.post('/payment/createorder', data),
  verifyPayment: (data) => api.post('/payment/paymentverify', data)
}

export const aiChat = {
  chatWithModel: (data) => api.post("/ai/chat", data)
}

export default api
