const mongoose = require("mongoose");

const user = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    address: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        default: "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_960_720.png"
    },
    role: {
        type: String,
        default: "user",
        enum: ["user", "admin"]
    },
    favourites: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "book"
    }],
    cart: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "book"
    }],
    cart: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "book"
    }],
    orders: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "orders"
    }]
}, { timestamps: true });

module.exports = mongoose.model("user", user);