import express from "express";
import { getDefault, aiResponse, structuredResponse } from "./controllers.js";
const router = express.Router();

router.get("/", getDefault);
router.post("/chat", aiResponse);
router.post("/bug", structuredResponse);

export default router;
