import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"
// import { Socket } from "socket.io"
// import http from "http"
const app = express()
// const httpServer = http.createServer(app)
// const io = Socket(httpServer)


app.use(cors({
    origin: function (origin, callback) {
        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:5174',
            'http://127.0.0.1:5173',
            'http://127.0.0.1:5174',
            process.env.CORS_ORIGIN?.replace(/\/$/, '') // Remove trailing slash
        ].filter(Boolean)

        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error('Not allowed by CORS'))
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}))

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())



import userRouter from "./src/routes/user.route.js"
import restaurentRouter from "./src/routes/restaurents.route.js"
import reviewRouter from "./src/routes/review.route.js"
import foodRouter from "./src/routes/foodItems.route.js"
import orderRouter from "./src/routes/order.route.js"
import cartRouter from "./src/routes/cart.route.js"
import razorpayRouter from "./src/routes/razorpay.route.js"
import aiRouter from "./src/routes/ai.route.js"
import testRouter from  "./src/routes/test.route.js"

app.use("/api/users", userRouter)
app.use("/api/restaurent", restaurentRouter)
app.use("/api/review", reviewRouter)
app.use("/api/order", orderRouter)
app.use("/api/foods", foodRouter)
app.use("/api/cart", cartRouter)
app.use("/api/payment", razorpayRouter)
app.use("/api/ai", aiRouter)
app.use("/api/test", testRouter)
export { app }