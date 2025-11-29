import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import cookieParser from 'cookie-parser';
import { connectMongoDB } from './Configs/database.js';

import roleRouter from './Routes/role.js'
import deptRouter from './Routes/department.js'
import userRouter from './Routes/user.js'

const app = express();
dotenv.config();
app.use(express.json({limit: '50mb'}));
app.use(bodyParser.json());
app.use(cors({
    origin:'*',
    credentials : true,
}));


app.use(cookieParser());


app.use("/v1/role", roleRouter);
app.use("/v1/department", deptRouter);
app.use("/v1/user", userRouter);


app.get("/welcome", (req, res)=>{
    res.sendFile('E:/Confidential/Backend/welcome.html');
 });

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🌐 ********Server running on http://localhost:${PORT}********`);
});

  // Connect to MongoDB
  connectMongoDB();