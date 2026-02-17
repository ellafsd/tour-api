import User from "../model/userModel.js"
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import crypto from "crypto"
import { BadRequest, Unauthorized } from "../utils/errors.js";
import catchAsync from "../utils/catchAsync.js";
import sendMail from "../utils/sendMail.js";
import dotenv from "dotenv";
dotenv.config();


// -------- Create JWT Token -------------
const signToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "30d" }
  );
};


//  ------- Send JWT as a Cookie ----------
const createSendToken = (user, res) =>{

    // Generate token
       const token = signToken(user._id);

    // Set cookie options
       res.cookie("jwt", token, {
       expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
       httpOnly: true, // Accessible only via HTTP (not JavaScript)
       // secure: true, // Only sent over HTTPS
  });

    // Send response to client
       res.status(200).json({ message: "Login successful", user });
};


// --------- SIGNUP --------------
export const signup = catchAsync(async (req, res) =>{
        // Save user in DB
        const newUser = await User.create({
            name: req.body.name,
            email: req.body.email,
            password: req.body.password,
            passwordConfirm: req.body.passwordConfirm
        })
        //create jwt
           createSendToken(newUser, res);
});


// --------- LOGIN --------------
export const login = catchAsync(async (req, res) =>{
        // Access the data sent in the request body
        const {email, password} = req.body;

        //Check whether the email and password were provided.
        if (!email || !password) {
            throw new BadRequest("Please provide email and password.");
        }

        // Find the user by the email provided in the request
        const user = await User.findOne({email});

        // If no user is found with this email, return an error
        if(!user) throw new Unauthorized("Invalid email or password");

        // Check if the provided password matches the stored password
        const isValid = await bcrypt.compare(password, user.password);

        // If password is not correct, return an error
        if(!isValid) throw new Unauthorized("Invalid email or password");

        // create jwt token and send it to the user
        createSendToken(user, res);
});
    


// ---------- LOGOUT --------------
export const logout = (req, res) =>{
    try{
        res.clearCookie("jwt").status(200).json({message: "Logged out successfully"})
    }catch(err){
        res.status(500).json({message: "Something went wrong"})
    }
}


// ---------- FORGOT PASSWORD --------

// a) Send password reset link to the user's email
export const forgotPassword = catchAsync(async(req,res) =>{
    // 1. Find the user account by email address
    const user = await User.findOne({email: req.body.email});

    // If the user exists, generate a reset token and send the email
    if(user){
        // 2. Generate reset token and store its hashed version in the db
        const resetToken = user.createResetToken();
        await user.save({ validateBeforeSave: false });

        // 3) Construct the URL containing the reset token for password reset
        const url = `${req.protocol}://${req.headers.host}/api/auth/reset-password/${resetToken}`;

        // Send the token to the user’s email address within a link.
        await sendMail({
            to: user.email,
            subject: "Password Reset Link (Valid for 10 Minutes)",
            text: resetToken,
            html: `
              <h2>Hello ${user.name}</h2>
              <p>This is the password reset link for your Tourify account associated with <b>${user.email}</b>:</p>
              <a href="${url}">${url}</a>
              <p>Please send a <i>PATCH</i> request to the link above along with your new password.</p>
              <p>If you did not initiate this request, please disregard this email.</p>
              <p><b><i>The Tourify Team</i></b></p>
            `,
        });
    
    }

    // email exists or not send this message
       res.status(200).json({message: "If your email is registered, a reset link has been sent."});
     
});

// b) Save the newly defined password
export const resetPassword = catchAsync(async (req, res) => {
  // 1) Retrieve the token from request parameters
  const token = req.params.token;

  // 2) Hash the incoming token so it can be compared with the hashed version stored in the db
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

  // 3) Find the user in the db associated with the hashed token 
  const user = await User.findOne({passwordResetToken: hashedToken, passwordResetExpires: {$gt: Date.now()}});   // $gt: Date.now(): Find users whose expiration time is in the future.

  // 3.1) If the token is invalid or expired, throw an error
    if (!user) {
    throw new Unauthorized("The token is invalid or has expired");
  }
 
 // 4) If the user exists and the token is valid, update the user's information
  user.password = req.body.newPassword; 
  user.passwordConfirm = req.body.newPassword; 
  user.passwordResetToken = undefined;     // remove passwordResetToken from db
  user.passwordResetExpires = undefined;

await user.save();

// 5) Send a response to the client
res.status(200).json({
  message: "Your password has been updated successfully"
});
});


// ---------- UPDATE PASSWORD --------
export const updatePassword = catchAsync(async(req,res,next)=>{
  // 1) Get the current user from the request (attached by protect middleware)
  const user = req.user;

  // 2) Verify the current password is correct
  const isCorrect = await bcrypt.compare(req.body.currentPassword, user.password);

  // 2.1) If current password is incorrect, throw error
  if (!isCorrect) {
    throw new BadRequest("Current password is incorrect");
  }

  // 3) Set new password and confirmation
  user.password = req.body.newPassword;
  user.passwordConfirm = req.body.newPasswordConfirm;

  // 4) Save the updated user (Mongoose will validate passwordConfirm match)
  await user.save();

  // 5) (Optional) Generate new JWT and send it back
  // This logs the user in again with the new password (common practice)
  return createSendToken(user, res);

});