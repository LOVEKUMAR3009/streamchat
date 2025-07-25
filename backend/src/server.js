import express from 'express';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import { connectDB } from './lib/db.js'

dotenv.config()  // load the data form .env file in the process.env so that we can use it in our application
const app = express();
app.use(express.json())

const PORT = process.env.PORT || 3000;




app.use('/api/auth',authRoutes)
app.listen(PORT,()=>{
    console.log(`server is running on port http://localhost:${PORT}`);
    connectDB();
})