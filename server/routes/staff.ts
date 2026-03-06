import { Router } from "express";
import db from "../database";

const router = Router();

// Get all staff
router.get("/", (req, res) => {
  const staff = db.prepare("SELECT id, name, email, role, phone, status, created_at FROM staff ORDER BY name").all();
  res.json(staff);
});

// Create staff
router.post("/", (req, res) => {
  const { name, email, pin, role, phone } = req.body;
  if (!name || !email || !pin) return res.status(400).json({ error: "Name, email, and PIN are required" });

  try {
    const result = db
      .prepare("INSERT INTO staff (name, email, pin, role, phone) VALUES (?, ?, ?, ?, ?)")
      .run(name, email, pin, role || "staff", phone || null);
    const staff = db.prepare("SELECT id, name, email, role, phone, status, created_at FROM staff WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(staff);
  } catch (e: any) {
    if (e.message.includes("UNIQUE")) return res.status(400).json({ error: "Email already exists" });
    throw e;
  }
});

// Update staff
router.put("/:id", (req, res) => {
  const { name, email, pin, role, phone, status } = req.body;
  const updates: string[] = [];
  const params: any[] = [];

  if (name) { updates.push("name=?"); params.push(name); }
  if (email) { updates.push("email=?"); params.push(email); }
  if (pin) { updates.push("pin=?"); params.push(pin); }
  if (role) { updates.push("role=?"); params.push(role); }
  if (phone !== undefined) { updates.push("phone=?"); params.push(phone); }
  if (status) { updates.push("status=?"); params.push(status); }

  if (updates.length === 0) return res.status(400).json({ error: "No fields to update" });

  updates.push("updated_at=datetime('now')");
  params.push(req.params.id);

  db.prepare(`UPDATE staff SET ${updates.join(", ")} WHERE id=?`).run(...params);
  const staff = db.prepare("SELECT id, name, email, role, phone, status, created_at FROM staff WHERE id = ?").get(req.params.id);
  res.json(staff);
});

// Delete staff
router.delete("/:id", (req, res) => {
  db.prepare("UPDATE staff SET status = 'inactive' WHERE id = ?").run(req.params.id);
  res.json({ message: "Staff deactivated" });
});

export default router;
