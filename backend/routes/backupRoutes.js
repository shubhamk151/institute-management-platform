import express from "express";
import { getBackup } from "../controllers/backupController.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

/**
 * @route   GET /api/backup/simple
 * @desc    Simple test endpoint
 * @access  Public
 */
router.get("/simple", async (req, res) => {
  res.json({ success: true, message: "Simple test works" });
});

/**
 * @route   GET /api/backup/download
 * @desc    Get database backup and send to email
 * @access  Private (Should be protected with auth middleware)
 */
router.get("/download", getBackup);

export default router;
