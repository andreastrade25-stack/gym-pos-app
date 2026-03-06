import { Router } from "express";
import db from "../database";

const router = Router();

// Login with PIN
router.post("/login", (req, res) => {
  const { pin } = req.body;
  if (!pin) return res.status(400).json({ error: "PIN is required" });

  const staff = db
    .prepare("SELECT id, name, email, role, phone, status FROM staff WHERE pin = ? AND status = 'active'")
    .get(pin);

  if (!staff) return res.status(401).json({ error: "Invalid PIN or inactive account" });

  res.json({ staff });
});

export default router;
