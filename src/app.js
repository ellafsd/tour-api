import express from "express";
import cookieParser from "cookie-parser";
import tourRoute from "./routes/tourRoute.js"
import authRoute from "./routes/authRoute.js";
import userRoute from "./routes/userRoute.js";
import errorHandler from "./middlewares/errorHandler.js";
import { NotFound } from "./utils/errors.js";
import rateLimit from "express-rate-limit";
import {login} from "./controller/authController.js"
import helmet from "helmet";


const app = express();


// login rate limiter
const loginRateLimit = rateLimit({
    windowMs: 15*60*1000,   // 15 dakika
    max:5,  // 5 request
    message: "Too many requests. Please try again in 15 minutes."
});
// general rate limiter - Applies to all routes but skips the login route
const generalRateLimit = rateLimit({
    windowMs: 15*60*1000, 
    max:50, 
    skip: (req) => req.path.startsWith("/api/auth/login"),
    message: "Too many requests. Please try again in 15 minutes."
});


// middlewares
app.use(helmet());
app.use(express.json());
app.use(cookieParser());

app.use(generalRateLimit);
app.post("/api/auth/login", loginRateLimit, login);

app.use("/api/tours", tourRoute);
app.use("/api/auth", authRoute);
app.use("/api/user", userRoute);


// Return an error for undefined routes
app.use((req,res,next) =>  next(new NotFound()));


// Global error handling middleware
app.use(errorHandler);


export default app;