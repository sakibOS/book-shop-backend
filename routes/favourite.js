const router=require("express").Router();
const user=require("../models/user.js");
const { authenticateToken } = require("./userAuth.js");



//get favourite books
router.get("/get-favourite-books",authenticateToken,async(req,res)=>{
    try{
        const { id } = req.headers;
        const userDetails = await user.findById(id).populate( "favourites");

        if (!userDetails) {
            return res.status(404).json({ message: "User not found" });
        }
        if (!userDetails.favourites || userDetails.favourites.length === 0) {
            return res.status(200).json({ status: "success", message: "No favourite books found", favourites: [] });
        }
        const favouriteBooks = userDetails.favourites;
        return res.status(200).json({ status: "success", favourites: favouriteBooks });
    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
});

//add to favourite
router.post("/add-favourite",authenticateToken,async(req,res)=>{
    try{

    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
});

//add book to favourite
router.put("/add-book-to-favourite", authenticateToken, async (req, res) => {
    try {
        const{bookid, id}=req.headers;
        const userDetails = await user.findById(id);

        if (!userDetails) {
            return res.status(404).json({ status: "error", message: "User not found" });
        }

        // Add book to favourites
        const isBookAlreadyInFavourites = userDetails.favourites.includes(bookid);
        if (isBookAlreadyInFavourites) {
            return res.status(200).json({ status: "success", message: "Book is already in favourites" });
        }
        await user.findByIdAndUpdate(id, { $push: { favourites: bookid } }, { new: true }); 
        return res.status(200).json({ status: "success", message: "Book added to favourites successfully" });
    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
});

//remove book from favourite
router.put("/remove-book-from-favourite", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const { bookid } = req.headers;
        const userDetails = await user.findById(id);

        if (!userDetails) {
            return res.status(404).json({ status: "error", message: "User not found" });
        }

        // Remove book from favourites
        const isBookInFavourites = userDetails.favourites.includes(bookid);
        if (!isBookInFavourites) {
            return res.status(200).json({ status: "success", message: "Book is not in favourites" });
        }
        if (isBookInFavourites) {
           await user.findByIdAndUpdate(id, { $pull: { favourites: bookid } }, { new: true }); 
        }
        return res.status(200).json({ status: "success", message: "Book removed from favourites successfully" });
    } catch (error) {
        return res.status(500).json({ status: "error", message: "Internal server error" });
    }
});

module.exports=router;