import Razorpay from "razorpay";
import { asyncHandler } from "../utils/asyncHandler.js";
import { validateWebhookSignature } from "razorpay/dist/utils/razorpay-utils.js";

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_API_KEY,
    key_secret: process.env.RAZORPAY_API_SECRET,
});


const orderCreate = asyncHandler(async (req, res) => {
    try {
        const { amount, currency, receipt, notes } = req.body;

        const options = {
            amount: amount * 100,
            currency,
            receipt,
            notes,
        };
        const order = await razorpay.orders.create(options);

        // const orders = readData();
        // orders.push({
        //     order_id: order.id,
        //     amount: order.amount,
        //     currency: order.currency,
        //     receipt: order.receipt,
        //     status: 'created',
        // });
        // writeData(orders);

        return res.json({
            ...order,
            key: process.env.RAZORPAY_API_KEY
        });
    } catch (error) {
        console.error("Error creating Razorpay order:", error);
        return res.status(500).send('Error creating order');
    }
});


const paymentVerify = asyncHandler(async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    const secret = razorpay.key_secret;
    const body = razorpay_order_id + '|' + razorpay_payment_id;
    console.log(secret, body)

    try {
        const isValidSignature = validateWebhookSignature(body, razorpay_signature, secret);
        if (isValidSignature) {
            // Update the order with payment details
            // const orders = readData();
            // const order = orders.find(o => o.order_id === razorpay_order_id);
            // if (order) {
            //     // Order is confirmed as paid
            //     order.status = 'paid';
            //     order.payment_id = razorpay_payment_id;
            //     // writeData(orders);
            // }
            return res.status(200).json({ status: 'ok' });
        } else {
            return res.status(400).json({ status: 'verification_failed' });
        }
    } catch (error) {
        console.error("Error verifying payment:", error);
        return res.status(500).json({ status: 'error', message: 'Error verifying payment' });
    }
});

export { orderCreate, paymentVerify }
