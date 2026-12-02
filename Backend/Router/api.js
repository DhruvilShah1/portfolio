import express from "express";
import VisitorTrackingController from "../Controller/VisitorTrackingController.js";

const router = express.Router();

router.post("/track", VisitorTrackingController.tracking);
router.get("/visitors", VisitorTrackingController.getVisitors);

export default router;