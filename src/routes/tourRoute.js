import express from "express";
import {
  getAllTours,
  createTour,
  getTour,
  updateTour,
  deleteTour,
  aliasTopTours,
  getTourStats,
  getMonthyPlan,
} from "../controller/tourController.js";
import formatQuery from "../middlewares/formatQuery.js";
import { protect, authorizeRoles } from "../middlewares/protect.js";

const router = express.Router();

router.route("/top-tours").get(aliasTopTours, formatQuery, getAllTours);

router.route("/stats").get(protect, authorizeRoles("admin"), getTourStats);

router.route("/monthly-plan/:year").get(protect, authorizeRoles("admin"), getMonthyPlan);

router.route("/").get(formatQuery, getAllTours).post(protect, authorizeRoles("lead-guide", "admin"), createTour);

router.route("/:id").get(getTour).patch(protect, authorizeRoles("guide","lead-guide", "admin"), updateTour).delete(protect, authorizeRoles("lead-guide", "admin"), deleteTour);

export default router;
