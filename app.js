const express = require('express');
const cors = require('cors');
const app = express();
const dotenv = require('dotenv');
dotenv.config();
//const bodyParser = require('body-parser');


const conn = require('./conn/conn.js');
const book=require('./routes/book.js');
const user = require('./routes/user.js');
const favourite = require('./routes/favourite.js');
const cart = require('./routes/cart.js');
const order = require('./routes/order.js');


//middleware
// Enable CORS so the frontend can safely request JSON data [1, 2]
app.use(cors())
app.use(express.json());
app.use('/api/v1',book);
app.use('/api/v1', user);
app.use('/api/v1', favourite);
app.use('/api/v1', cart);
app.use('/api/v1', order);



//creating port
app.listen(process.env.PORT,()=>{
    console.log(`Server is running on port ${process.env.PORT}`);
});


//
app.get('/',(req,res)=>{
    res.send("Hello World");
});


