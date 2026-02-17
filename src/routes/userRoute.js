import express from "express";
import { authorizeRoles, protect } from "../middlewares/protect.js";
import {
  createUser,
  deleteAccount,
  deleteUser,
  getAccount,
  getAllUsers,
  getUser,
  updateAccount,
  updateUser,
} from "../controller/userController.js";


const router = express.Router();

router.delete("/delete-account", protect, deleteAccount);

router.patch("/update-account", protect, updateAccount);

router.get("/get-account", protect, getAccount);


// ! All routes below this middleware are protected and restricted to admin users only
router.use(protect, authorizeRoles(["admin"]));

// Get all users (admin only)
// Create a new user (admin only)
router.route("/").get(getAllUsers).post(createUser);

// Get a single user by ID (admin only)
// Update a user by ID (admin only)
// Delete a user by ID (admin only)
router.route("/:id").get(getUser).patch(updateUser).delete(deleteUser);



export default router;