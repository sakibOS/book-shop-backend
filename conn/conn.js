const mongoose = require('mongoose')

const conn=async()=>{
    try{
        await mongoose.connect(`${process.env.URL}`)//{
            //useNewUrlParser: true,
            //useUnifiedTopology: true}
            //);
        console.log("MongoDB connected");
    } catch (error) {
        console.error("Error connecting to MongoDB:", error);
    }
};

conn();