import express from "express";
import { createEmailTemplate, getAllEmailTemplates  } from "./email.controller/template.js";

const router = express.Router();

router.post("/", createEmailTemplate);
router.get("/", getAllEmailTemplates);

export default router;