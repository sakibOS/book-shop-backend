const router = require("express").Router();
const User = require("../models/user.js");
const { authenticateToken } = require("./userAuth.js");
const book = require("../models/book.js");
const Order = require("../models/orders.js");

//place order
router.post("/place-order", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const { order } = req.body;
        for (const orderData of order) {
            const newOrder = new Order({ user: id, book: orderData._id });
            const orderDataFromDb = await newOrder.save();

            // saving order in user model
            await User.findByIdAndUpdate(id, { $push: { orders: orderDataFromDb._id } });

            // removing book from cart
            await User.findByIdAndUpdate(id, { $pull: { cart: orderData._id } });
        }
        return res.status(200).json({ message: "Order placed successfully" });
    } catch (error) {
        console.error("Place order error:", error); // <-- add this
        return res.status(500).json({ message: "Internal server error" });
    }
});

//get all orders
router.get("/get-orders", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const userData = await User.findById(id).populate({
            path: "orders", // was "order" — must match the actual field name in the User schema
            populate: { path: "book" }
        });

        if (!userData) {
            return res.status(404).json({ message: "User not found" });
        }

        const ordersData = userData.orders.reverse();
        return res.status(200).json({ data: ordersData });
    } catch (error) {
        console.error("Get orders error:", error); // add this everywhere
        return res.status(500).json({ message: "Internal server error" });
    }
});

//get all orders for admin
router.get("/get-all-orders", authenticateToken, async (req, res) => {
    try {
        const orders = await Order.find().populate({ path: "book" }).populate({ path: "user" }).sort({ createdAt: -1 });
        return res.status(200).json({ data: orders });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

//update order status admin
router.put("/update-order-status/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        //confuse id or req.headers.id
        //check if user is admin
        const userData = await User.findById(req.headers.id);
        if (userData.role !== "admin") {
            return res.status(403).json({ message: "You are not authorized to update order status" });
        }
        await Order.findByIdAndUpdate(id, { status: status });
        return res.status(200).json({ message: "Order status updated successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

module.exports = router;