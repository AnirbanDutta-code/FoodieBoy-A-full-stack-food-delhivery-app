import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { Food } from "../models/foodItems.model.js";
import { Restaurent } from "../models/restaurents.model.js";
import { Order } from "../models/order.model.js";
import { Cart } from "../models/cart.model.js";

// ═══════════════════════════════════════════════════════════════
//  RESTAURANT TOOLS
// ═══════════════════════════════════════════════════════════════

/**
 * Search for restaurants by name (fuzzy/partial match)
 */
const searchRestaurants = tool(
    async ({ query }) => {
        console.log(`running 1 with query: ${query}`)

        const restaurants = await Restaurent.find({
            name: { $regex: query, $options: "i" }
        }).select("_id name rating openingTime closingTime image").limit(10);

        if (restaurants.length === 0) {
            return JSON.stringify({ found: false, message: `No restaurants found matching "${query}"` });
        }

        return JSON.stringify({
            found: true,
            count: restaurants.length,
            restaurants: restaurants.map(r => ({
                id: r._id,
                name: r.name,
                rating: r.rating,
                openingTime: r.openingTime,
                closingTime: r.closingTime
            }))
        });
    },
    {
        name: "search_restaurants",
        description: "Search restaurants by name (when needed id but not provided, or only name is available). Use this when the user mentions a restaurant name or wants to find a restaurant.",
        schema: z.object({
            query: z.string().describe("The restaurant name or partial name to search for (e.g. 'Cafe Yugen', 'pizza hut')")
        })
    }
);

/**
 * List all available restaurants
 */
const listAllRestaurants = tool(
    async () => {
        console.log(`running 2`)
        const restaurants = await Restaurent.find()
            .select("_id name rating openingTime closingTime")
            .sort({ rating: -1 })
            .limit(20);

        // console.log(restaurants.length)
        return JSON.stringify({
            count: restaurants.length,
            restaurants: restaurants.map(r => ({
                id: r._id,
                name: r.name,
                rating: r.rating,
                openingTime: r.openingTime,
                closingTime: r.closingTime
            }))
        });
    },
    {
        name: "list_all_restaurants",
        description: "List all available restaurants sorted by rating. Use this when 1-user did not specify the name of restaurents ,2.ask for all availabe list ",
        schema: z.object({})
    }
);


// ═══════════════════════════════════════════════════════════════
//  FOOD SEARCH & FILTER TOOLS
// ═══════════════════════════════════════════════════════════════

/**
 * Search for food items by name across all restaurants
 */
const searchFoodByName = tool(
    async ({ query }) => {
        console.log(`running 3 with ${query}`)
        const foods = await Food.find({
            name: { $regex: query, $options: "i" }
        })
            // .populate("restaurent", "name")
            .select("_id name price isNonVeg isSpicy rating description restaurent")
            .limit(10);

        if (foods.length === 0) {
            return JSON.stringify({ found: false, message: `No food items found matching "${query}"` });
        }


        return JSON.stringify({
            found: true,
            count: foods.length,
            foods: foods.map(f => ({
                id: f._id,
                name: f.name,
                price: f.price,
                isNonVeg: f.isNonVeg,
                isSpicy: f.isSpicy,
                rating: f.rating,
                description: f.description,
                restaurantName: f.restaurent?.name,
                restaurantId: f.restaurent?._id
            }))
        });
    },
    {
        name: "search_food_by_name",
        description: "Search  food items by name all restaurants. Use when user gives food name  'chicken pizza', 'biryani' Returns food details including price, restaurant, and dietary info.",
        schema: z.object({
            query: z.string().describe("The food item name or partial name to search for (e.g. 'chicken pizza', 'biryani')")
        })
    }
);

/**
 * Get all food items from a specific restaurant
 */
const getFoodsByRestaurant = tool(
    async ({ restaurantId }) => {
        console.log(`running 4 with restaurantId: ${restaurantId}`)
        const foods = await Food.find({ restaurent: restaurantId })
            // .populate("restaurent", "name")
            .select("_id name price isNonVeg isSpicy rating description");

        // console.log(foods)
        if (foods.length === 0) {
            return JSON.stringify({ found: false, message: "No food items found for this restaurant" });
        }


        return JSON.stringify({
            found: true,
            count: foods.length,
            foods: foods.map(f => ({
                id: f._id,
                name: f.name,
                price: f.price,
                isNonVeg: f.isNonVeg,
                isSpicy: f.isSpicy,
                rating: f.rating,
                description: f.description
            }))
        });
    },
    {
        name: "get_foods_by_restaurantID",
        description: "Get all food items available at a specific restaurant. Use this after finding a restaurant ID from search_restaurants, or when the user wants to see a restaurant's full menu.",
        schema: z.object({
            restaurantId: z.string().describe("The MongoDB ObjectId of the restaurant")
        })
    }
);



/**
 * Get details of a specific food item by ID
 */
const getFoodDetails = tool(
    async ({ foodId }) => {
        console.log(`running 5 with foodId: ${foodId}`)
        const food = await Food.findById(foodId)
            // .populate("restaurent", "name rating openingTime closingTime");

        if (!food) {
            return JSON.stringify({ found: false, message: "Food item not found" });
        }

        return JSON.stringify({
            found: true,
            food: {
                id: food._id,
                name: food.name,
                price: food.price,
                isNonVeg: food.isNonVeg,
                isSpicy: food.isSpicy,
                rating: food.rating,
                description: food.description,
                restaurantName: food.restaurent?.name,
                restaurantId: food.restaurent?._id,
                restaurantRating: food.restaurent?.rating
            }
        });
    },
    {
        name: "get_food_details",
        description: "Get full details of a specific food item by its ID. Use this to confirm food details before adding to cart or ordering.",
        schema: z.object({
            foodId: z.string().describe("The MongoDB ObjectId of the food item")
        })
    }
);


// ═══════════════════════════════════════════════════════════════
//  CART TOOLS
// ═══════════════════════════════════════════════════════════════

/**
 * Add items to the user's cart
 */
const addToCart = tool(
    async ({ userId, foodId, quantity, restaurantId }) => {
        console.log(`running 6 with userId: ${userId}, foodId: ${foodId}, qty: ${quantity}`)
        // Look up the food to get the price
        const food = await Food.findById(foodId);
        if (!food) {
            return JSON.stringify({ success: false, message: "Food item not found" });
        }

        // Check if user already has a cart
        let cart = await Cart.findOne({ user: userId });

        if (cart) {
            // Check if cart is from a different restaurant
            if (cart.restaurant.toString() !== restaurantId) {
                return JSON.stringify({
                    success: false,
                    message: "You already have items from a different restaurant in your cart. Please clear your cart first."
                });
            }

            // Check if item already exists in cart
            const existingItem = cart.orderItems.find(
                item => item.foodItem.toString() === foodId
            );

            if (existingItem) {
                existingItem.quantity += quantity;
            } else {
                cart.orderItems.push({ foodItem: foodId, quantity });
            }

            // Recalculate total price
            cart.totalPrice = 0;
            for (const item of cart.orderItems) {
                const itemFood = await Food.findById(item.foodItem);
                cart.totalPrice += itemFood.price * item.quantity;
            }

            await cart.save();
        } else {
            // Create new cart
            cart = await Cart.create({
                user: userId,
                orderItems: [{ foodItem: foodId, quantity }],
                totalPrice: food.price * quantity,
                restaurant: restaurantId
            });
        }

        return JSON.stringify({
            success: true,
            message: `Added ${quantity}x ${food.name} to cart`,
            cart: {
                totalPrice: cart.totalPrice,
                itemCount: cart.orderItems.length
            }
        });
    },
    {
        name: "add_to_cart",
        description: "Add a food item to the user's cart. Use this when the user wants to add food to their cart. Requires the user ID, food ID, quantity, and restaurant ID.",
        schema: z.object({
            userId: z.string().describe("The MongoDB ObjectId of the logged-in user"),
            foodId: z.string().describe("The MongoDB ObjectId of the food item to add"),
            quantity: z.number().default(1).describe("Number of items to add (default: 1)"),
            restaurantId: z.string().describe("The MongoDB ObjectId of the restaurant this food belongs to")
        })
    }
);

/**
 * Get the user's current cart
 */
const getCart = tool(
    async ({ userId }) => {
        console.log(`running 7 with userId: ${userId}`)
        const cart = await Cart.findOne({ user: userId })
            // .populate("orderItems.foodItem", "name price isNonVeg isSpicy")
            // .populate("restaurant", "name");

        if (!cart || cart.orderItems.length === 0) {
            return JSON.stringify({ found: false, message: "Your cart is empty" });
        }

        return JSON.stringify({
            found: true,
            cart: {
                restaurantName: cart.restaurant?.name,
                restaurantId: cart.restaurant?._id,
                totalPrice: cart.totalPrice,
                items: cart.orderItems.map(item => ({
                    foodId: item.foodItem._id,
                    name: item.foodItem.name,
                    price: item.foodItem.price,
                    quantity: item.quantity,
                    subtotal: item.foodItem.price * item.quantity
                }))
            }
        });
    },
    {
        name: "get_cart",
        description: "Get the current contents of the user's cart. Use this when the user asks 'what's in my cart?' or before placing an order to confirm items.",
        schema: z.object({
            userId: z.string().describe("The MongoDB ObjectId of the logged-in user")
        })
    }
);


// ═══════════════════════════════════════════════════════════════
//  ORDER TOOLS
// ═══════════════════════════════════════════════════════════════

/**
 * Create an order from the user's cart
 */
const createOrder = tool(
    async ({ userId, paymentMethod, deliveryAddress }) => {
        console.log(`running 8 with userId: ${userId}, payment: ${paymentMethod}`)
        const cart = await Cart.findOne({ user: userId })
            // .populate("orderItems.foodItem", "name price");

        if (!cart || cart.orderItems.length === 0) {
            return JSON.stringify({ success: false, message: "Cart is empty. Please add items first." });
        }

        const order = await Order.create({
            user: userId,
            orderItems: cart.orderItems,
            totalPrice: cart.totalPrice,
            paymentMethod,
            restaurant: cart.restaurant,
            deliveryAddress,
            status: "PENDING"
        });

        // Clear the cart after order is placed
        await Cart.findByIdAndDelete(cart._id);

        return JSON.stringify({
            success: true,
            message: "Order placed successfully!",
            order: {
                orderId: order._id,
                totalPrice: order.totalPrice,
                status: order.status,
                paymentMethod: order.paymentMethod,
                itemCount: order.orderItems.length
            }
        });
    },
    {
        name: "create_order",
        description: "Create an order from the user's current cart and proceed to payment. Use this when the user says 'place my order', 'checkout', or 'I want to pay'. This creates the order and clears the cart.",
        schema: z.object({
            userId: z.string().describe("The MongoDB ObjectId of the logged-in user"),
            paymentMethod: z.enum(["UPI", "CASH"]).describe("Payment method: UPI or CASH"),
            deliveryAddress: z.string().describe("The delivery address for the order")
        })
    }
);

/**
 * Get user's order history
 */
const getOrderHistory = tool(
    async ({ userId }) => {
        console.log(`running 9 with userId: ${userId}`)
        const orders = await Order.find({ user: userId })
            // .populate("orderItems.foodItem", "name price")
            // .populate("restaurant", "name")
            .sort({ createdAt: -1 })
            .limit(10);

        if (orders.length === 0) {
            return JSON.stringify({ found: false, message: "No previous orders found" });
        }

        return JSON.stringify({
            found: true,
            count: orders.length,
            orders: orders.map(o => ({
                orderId: o._id,
                restaurantName: o.restaurant?.name,
                totalPrice: o.totalPrice,
                status: o.status,
                paymentMethod: o.paymentMethod,
                itemCount: o.orderItems.length,
                items: o.orderItems.map(item => ({
                    name: item.foodItem?.name,
                    quantity: item.quantity
                })),
                orderedAt: o.createdAt
            }))
        });
    },
    {
        name: "get_order_history",
        description: "Get the user's past order history. Use this when the user asks 'show my orders', 'order history', or 'what did I order last time?'.",
        schema: z.object({
            userId: z.string().describe("The MongoDB ObjectId of the logged-in user")
        })
    }
);


// ═══════════════════════════════════════════════════════════════
//  EXPORT ALL TOOLS
// ═══════════════════════════════════════════════════════════════

export const aiTools = [
    // Restaurant tools
    searchRestaurants,
    listAllRestaurants,

    // Food search & filter tools
    searchFoodByName,
    getFoodsByRestaurant,
    getFoodDetails,

    // Cart tools
    addToCart,
    getCart,

    // Order tools
    createOrder,
    getOrderHistory
];
