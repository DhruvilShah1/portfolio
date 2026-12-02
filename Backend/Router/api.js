import express from "express";
import VisitorTrackingController from "../Controller/VisitorTrackingController.js";
import LoginController from "../Controller/LoginController.js";
import CheckToken from "../Middleware/CheckToken.js";

const router = express.Router();

router.post("/track", VisitorTrackingController.tracking);
router.get("/visitors",CheckToken , VisitorTrackingController.getVisitors);

router.post("/admin/login", LoginController.login);

export default router;