const mongoose = require("mongoose");
const order = new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
    },
    book:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"book"
    },
    status:{
        type:String,
        default:"pending",
        enum:["pending","Out for delivery","delivered","cancelled"],
    }

}, { timestamps: true });


module.exports = mongoose.model("orders",order);