import catchAsync from "../utils/catchAsync.js";
import { BadRequest } from "../utils/errors.js";
import User from "../model/userModel.js";


// Update current user's profile (non-password fields only)
export const updateAccount = catchAsync(async (req, res, next) => {
    // 1) Prevent password updates via this route
    if (req.body.password || req.body.passwordConfirm) {
        throw new BadRequest("This route is not for password updates");
    }
   
    // 2) Update user fields
    const updatedUser = await User.findByIdAndUpdate(
       req.user._id,
       req.body,
       { new: true, runValidators: true }
    );

   // 3) Send updated user data to client
   res.status(200).json({
      status: "success",
      message: "Profile updated successfully",
      data: { user: updatedUser }
   });
});



// Deactivate current user's account
export const deleteAccount = catchAsync(async (req, res, next) => {
  // 1) Set account to inactive (soft delete)
  await User.findByIdAndUpdate(req.user._id, { active: false });

  // 2) Send success response
 res.status(204).send();
});



// Get current user's profile data
export const getAccount = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: "success",
    message: "Profile retrieved successfully",
    data: { user: req.user }
  });
});
  

// admin endpointleri
export const getAllUsers = catchAsync(async (req, res, next) => {});

export const getUser = catchAsync(async (req, res, next) => {});

export const createUser = catchAsync(async (req, res, next) => {});

export const updateUser = catchAsync(async (req, res, next) => {});

export const deleteUser = catchAsync(async (req, res, next) => {});