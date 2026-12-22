require('dotenv').config();
const express = require('express');
const http=require('http')
const mongoose=require('mongoose');
const authRouter = require('./server/routes/auth');
const userRouter = require('./server/routes/user_router');
const adminRouter = require('./server/routes/admin_router');
const productRouter = require('./server/routes/product_router');
const DB=process.env.DB_URL || 'mongodb+srv://xxxxxxxx@cluster0.wgtypza.mongodb.net/?retryWrites=true&w=majority';
console.log("subhash");
if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set. Add a long random value to .env before starting the server.');
    process.exit(1);
}
const app = express();

const PORT=3000;
app.set("connection", "close");
app.use(express.json());
app.use(authRouter);
app.use(userRouter);
app.use(adminRouter);
app.use(productRouter);
app.listen(PORT,()=>{
    console.log('connection is successful');
})
mongoose.connect(DB).then( ()=>{
       console.log('connected to mongoDB');
    }
).catch((e)=>{
    console.log('not connected to mongoDB');
    console.log(e);
});
