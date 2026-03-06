import { Router } from "express";
import db from "../database";

const router = Router();

// Get today's visits
router.get("/today", (req, res) => {
  const visits = db
    .prepare(
      `SELECT v.*, m.name as member_name, m.member_code, s.name as staff_name
       FROM visits v
       JOIN members m ON v.member_id = m.id
       LEFT JOIN staff s ON v.checked_in_by = s.id
       WHERE date(v.check_in_time) = date('now')
       ORDER BY v.check_in_time DESC`
    )
    .all();
  res.json(visits);
});

// Check in
router.post("/checkin", (req, res) => {
  const { member_id, checked_in_by, notes } = req.body;

  const member = db.prepare("SELECT * FROM members WHERE id = ? AND status = 'active'").get(member_id) as any;
  if (!member) return res.status(404).json({ error: "Member not found or inactive" });

  // Check if already checked in today without checkout
  const existing = db
    .prepare(
      "SELECT * FROM visits WHERE member_id = ? AND date(check_in_time) = date('now') AND check_out_time IS NULL"
    )
    .get(member_id);
  if (existing) return res.status(400).json({ error: "Member already checked in" });

  // Check active membership
  const membership = db
    .prepare(
      "SELECT * FROM member_memberships WHERE member_id = ? AND status = 'active' AND end_date >= date('now')"
    )
    .get(member_id);
  if (!membership) return res.status(400).json({ error: "No active membership" });

  const result = db
    .prepare("INSERT INTO visits (member_id, checked_in_by, notes) VALUES (?, ?, ?)")
    .run(member_id, checked_in_by, notes || null);

  const visit = db.prepare("SELECT * FROM visits WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(visit);
});

// Check out
router.put("/checkout/:id", (req, res) => {
  db.prepare("UPDATE visits SET check_out_time = datetime('now') WHERE id = ? AND check_out_time IS NULL").run(
    req.params.id
  );
  const visit = db.prepare("SELECT * FROM visits WHERE id = ?").get(req.params.id);
  res.json(visit);
});

// Get visit stats
router.get("/stats", (req, res) => {
  const today = db
    .prepare("SELECT COUNT(*) as count FROM visits WHERE date(check_in_time) = date('now')")
    .get() as any;
  const activeNow = db
    .prepare(
      "SELECT COUNT(*) as count FROM visits WHERE date(check_in_time) = date('now') AND check_out_time IS NULL"
    )
    .get() as any;
  const thisWeek = db
    .prepare(
      "SELECT COUNT(*) as count FROM visits WHERE check_in_time >= datetime('now', '-7 days')"
    )
    .get() as any;
  const thisMonth = db
    .prepare(
      "SELECT COUNT(*) as count FROM visits WHERE check_in_time >= datetime('now', 'start of month')"
    )
    .get() as any;

  res.json({
    today: today.count,
    active_now: activeNow.count,
    this_week: thisWeek.count,
    this_month: thisMonth.count,
  });
});

export default router;
