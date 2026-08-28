const router = require("express").Router();
const user = require("../models/user.js");
const { authenticateToken } = require("./userAuth.js");

//add to cart
router.put("/add-to-cart", authenticateToken, async (req, res) => {
    try {
        const { bookid, id } = req.headers;
        const userDetails = await user.findById(id);

        if (!userDetails) {
            return res.status(404).json({ status: "error", message: "User not found" });
        }
        const isBookAlreadyInCart = userDetails.cart.includes(bookid);
        if (isBookAlreadyInCart) {
            return res.status(200).json({ status: "success", message: "Book is already in cart" });
        }
        await user.findByIdAndUpdate(id, { $push: { cart: bookid } }, { new: true });
        return res.status(200).json({ status: "success", message: "Book added to cart successfully" });


    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
});

//get cart books
router.get("/get-cart-books", authenticateToken, async (req, res) => {
    try {

        const { id } = req.headers;
        const userDetails = await user.findById(id).populate("cart");
        const cartBooks = userDetails.cart.reverse();
        if (!userDetails) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ status: "success", cart: cartBooks });
    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
});

//remove book from cart
router.put("/remove-from-cart/:bookid", authenticateToken, async (req, res) => {
    try {
        const { bookid } = req.params;
        const { id } = req.headers;
        const userDetails = await user.findById(id);

        if (!userDetails) {
            return res.status(404).json({ status: "error", message: "User not found" });
        }

        const isBookInCart = userDetails.cart.includes(bookid);

        if (!isBookInCart) {
            return res.status(200).json({ status: "success", message: "Book is not in cart" });
        }

        await user.findByIdAndUpdate(id, { $pull: { cart: bookid } }, { new: true });
        return res.status(200).json({ status: "success", message: "Book removed from cart successfully" });

    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
}); 

module.exports = router;