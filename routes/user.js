const router = require("express").Router();
const user = require("../models/user.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { authenticateToken } = require("./userAuth.js");

//signup route
router.post("/sign-up", async (req, res) => {
    try {
        const { name, email, password, address } = req.body;

        if (name.length < 4) {
            return res.status(400).json({ message: "Name must be at least 4 characters long" });
        }

        const existingUser = await user.findOne({ name: name });
        if (existingUser) {
            return res.status(400).json({ message: "User name already exists" });
        }

        const existingEmail = await user.findOne({ email: email });
        if (existingEmail) {
            return res.status(400).json({ message: "Email already exists" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters long" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new user({ name: name, email: email, password: hashedPassword, address: address });
        await newUser.save();
        return res.status(200).json({ message: "User created successfully" });

    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

//login route
router.post("/sign-in", async (req, res) => {
    try {
       const { email, password } = req.body;

        const existingUser = await user.findOne({ email: email });
        if (!existingUser) {
            return res.status(400).json({ message: "Invalid email or password" });
        }   
       await bcrypt.compare(password, existingUser.password, (err, data) => {
        if(data){
            const authClaims = {
                id: existingUser._id,
                name: existingUser.name,
                email: existingUser.email,
                role: existingUser.role
            };
            const token = jwt.sign({ authClaims }, process.env.JWT_SECRET, { expiresIn:"10d" });
            return res.status(200).json({id: existingUser._id,role: existingUser.role,token:token });
        }else{
            return res.status(400).json({ message: "Invalid email or password" });
        }      
        });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

//get user details route
router.get("/user-details", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const userDetails = await user.findById(id).select("-password");
        if (!userDetails) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ message: "User details retrieved successfully", user: userDetails });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

//update user details route
router.put("/update-user", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;
        const { name, email, address } = req.body;

        const updatedUser = await user.findByIdAndUpdate(id, { name, email, address }, { new: true }).select("-password");
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ message: "User details updated successfully", user: updatedUser });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

//delete user route
router.delete("/delete-user", authenticateToken, async (req, res) => {
    try {
        const { id } = req.headers;

        const deletedUser = await user.findByIdAndDelete(id);
        if (!deletedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        return res.status(200).json({ message: "User deleted successfully" });
    } catch (error) {
        return res.status(500).json({ message: "Internal server error" });
    }
});

module.exports = router;