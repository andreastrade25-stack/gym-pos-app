import { Router } from "express";
import db from "../database";

const router = Router();

// Get all members
router.get("/", (req, res) => {
  const { search, status } = req.query;
  let query = "SELECT * FROM members WHERE 1=1";
  const params: any[] = [];

  if (search) {
    query += " AND (name LIKE ? OR member_code LIKE ? OR phone LIKE ?)";
    const s = `%${search}%`;
    params.push(s, s, s);
  }
  if (status) {
    query += " AND status = ?";
    params.push(status);
  }
  query += " ORDER BY created_at DESC";

  const members = db.prepare(query).all(...params);
  res.json(members);
});

// Get member by ID with active membership
router.get("/:id", (req, res) => {
  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(req.params.id);
  if (!member) return res.status(404).json({ error: "Member not found" });

  const membership = db
    .prepare(
      `SELECT mm.*, mp.name as plan_name, mp.duration_days
       FROM member_memberships mm
       JOIN membership_plans mp ON mm.plan_id = mp.id
       WHERE mm.member_id = ? AND mm.status = 'active' AND mm.end_date >= date('now')
       ORDER BY mm.end_date DESC LIMIT 1`
    )
    .get(req.params.id);

  const recentVisits = db
    .prepare("SELECT * FROM visits WHERE member_id = ? ORDER BY check_in_time DESC LIMIT 10")
    .all(req.params.id);

  res.json({ ...(member as any), active_membership: membership || null, recent_visits: recentVisits });
});

// Create member
router.post("/", (req, res) => {
  const { name, email, phone, gender, address, date_of_birth, emergency_contact } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  const count = (db.prepare("SELECT COUNT(*) as count FROM members").get() as any).count;
  const member_code = `MBR-${String(count + 1).padStart(3, "0")}`;

  const result = db
    .prepare(
      "INSERT INTO members (member_code, name, email, phone, gender, address, date_of_birth, emergency_contact) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
    )
    .run(member_code, name, email || null, phone || null, gender || null, address || null, date_of_birth || null, emergency_contact || null);

  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(member);
});

// Update member
router.put("/:id", (req, res) => {
  const { name, email, phone, gender, address, status, date_of_birth, emergency_contact } = req.body;
  db.prepare(
    `UPDATE members SET name=COALESCE(?,name), email=COALESCE(?,email), phone=COALESCE(?,phone),
     gender=COALESCE(?,gender), address=COALESCE(?,address), status=COALESCE(?,status),
     date_of_birth=COALESCE(?,date_of_birth), emergency_contact=COALESCE(?,emergency_contact),
     updated_at=datetime('now') WHERE id=?`
  ).run(name, email, phone, gender, address, status, date_of_birth, emergency_contact, req.params.id);

  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(req.params.id);
  res.json(member);
});

// Search member by code (for check-in)
router.get("/code/:code", (req, res) => {
  const member = db
    .prepare("SELECT * FROM members WHERE member_code = ? AND status = 'active'")
    .get(req.params.code);
  if (!member) return res.status(404).json({ error: "Member not found" });

  const membership = db
    .prepare(
      `SELECT mm.*, mp.name as plan_name
       FROM member_memberships mm
       JOIN membership_plans mp ON mm.plan_id = mp.id
       WHERE mm.member_id = ? AND mm.status = 'active' AND mm.end_date >= date('now')
       ORDER BY mm.end_date DESC LIMIT 1`
    )
    .get((member as any).id);

  res.json({ ...(member as any), active_membership: membership || null });
});

export default router;
