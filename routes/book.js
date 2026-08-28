const router = require("express").Router();
const User = require("../models/user.js");
const Book = require("../models/book.js");
const jwt = require("jsonwebtoken");
const { authenticateToken } = require("./userAuth.js");


// Get all books
router.get("/get-all-books", async (req, res) => {
    try {
        const books = await Book.find().sort({createdAt: -1});
        return res.status(200).json({status: "success", data: books});
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

//get book by id
router.get("/get-book/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const book = await Book.findById(id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({status: "success", data: book});
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

//get recently added books
router.get("/get-recent-books", async (req, res) => {
    try {
        const recentBooks = await Book.find().sort({createdAt: -1}).limit(10);
        return res.status(200).json({status: "success", data: recentBooks});
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

//get books by author
router.get("/get-books-by-author/:author", async (req, res) => {
    try {
        const { author } = req.params;
        const books = await Book.find({ author: author }).sort({ createdAt: -1 });
        return res.status(200).json({status: "success", data: books });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

//get books by title
router.get("/get-books-by-title/:title", async (req, res) => {
    try {
        const { title } = req.params;
        const books = await Book.find({ title: { $regex: title, $options: "i" } }).sort({ createdAt: -1 });
        return res.status(200).json({status: "success", data: books });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

//get books by language
router.get("/get-books-by-language/:language", async (req, res) => {
    try {
        const { language } = req.params;
        const books = await Book.find({ language: language }).sort({ createdAt: -1 });
        return res.status(200).json({status: "success", data: books });
    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

// Add book - admin
router.post("/add-book", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;

        const user = await User.findById(id);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        if (user.role !== "admin") {
            return res.status(403).json({
                message: "You are not having access to perform admin work"
            });
        }

        const book = new Book({
            url: req.body.url,
            title: req.body.title,
            author: req.body.author,
            price: req.body.price,
            description: req.body.description,
            language: req.body.language
        });

        await book.save();

        return res.status(200).json({
            message: "Book added successfully"
        });

    } catch (error) {

        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

//Update book - admin
router.put("/update-book/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;
        const { url, title, author, price, description, language } = req.body;

        const updatedBook = await Book.findByIdAndUpdate(id, { url, title, author, price, description, language }, { new: true });

        if (!updatedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({
            message: "Book updated successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
}); 

//delete book - admin
router.delete("/delete-book/:id", authenticateToken, async (req, res) => {
    try {
        const { id } = req.params;

        const deletedBook = await Book.findByIdAndDelete(id);

        if (!deletedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({
            message: "Book deleted successfully"
        });

    } catch (error) {
        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

module.exports = router;