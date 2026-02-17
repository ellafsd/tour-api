import jwt from "jsonwebtoken";
import User from "../model/userModel.js";
import { Unauthorized, Forbidden } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";
import dotenv from "dotenv";
dotenv.config();


// -------- Authorization Middleware ---------
// Verifies the validity of the token sent by the client
// - If the token is invalid or missing, denies access to the route and throws an error (or returns 401/403)
// - If the token is valid, allows the request to proceed to the protected route

export const protect = catchAsync(async (req, res, next) => {
    // 1. Get the token from cookies or headers
    let token = req.cookies.jwt || req.headers.authorization;

    // 1.1 If token came via header, extract the part after "Bearer"
    if (token && token.startsWith("Bearer")) {
       token = token.split(" ")[1];
    }

    // 1.2 If no token is provided, throw an error
    if (!token){ 
       throw new Unauthorized();
    }


    // 2. Verify token validity (check expiration and signature)
    let decoded;
    try{
        decoded = jwt.verify(token,process.env.JWT_SECRET);
    }catch(err){
         throw new Unauthorized();
    }

    // 3. Check if the user account still exists
     let activeUser;
     try {
         activeUser = await User.findById(decoded.id);
     } catch (error) {
         throw new Unauthorized();
     }


    // 3.1. If account doesn't exist or was deleted, throw error
    if(!activeUser){
        throw new Unauthorized();
    }


    // 3.2) If account is deactivated/frozen, throw error
     if (!activeUser.active){
        throw new Unauthorized();
    }

    // Check if user changed/reset password after this token was issued
    if(activeUser?.passwordChangedAt){
        const passwordChangedSeconds = activeUser.passwordChangedAt.getTime() / 1000;
        const tokenCreatedSeconds =  decoded.iat;

        if(passwordChangedSeconds > tokenCreatedSeconds){
            throw new Forbidden("You have recently changed your password. Please log in again.")
        }
    }


    // Attach the user information to the request objvso that the next mw can access it
    req.user = activeUser;

    // go to the next step
    next();
});


// ------ Role-based Authorization Middleware -------
// Allows access only if the authenticated user's role matches one of 
// the allowed roles, passed as parameters. Otherwise, denies access.
export const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    
    // Check if user's role is included in the allowed roles
    const hasPermission = allowedRoles.includes(req.user?.role);

    // Deny access if role is insufficient
    if (!hasPermission) {
      return next(new Forbidden())
    }

    // Proceed if role is permitted
    next();
  };