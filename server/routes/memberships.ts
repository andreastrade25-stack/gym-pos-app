import { Router } from "express";
import db from "../database";

const router = Router();

// Get all membership plans
router.get("/plans", (req, res) => {
  const plans = db.prepare("SELECT * FROM membership_plans WHERE status = 'active' ORDER BY price ASC").all();
  res.json(plans);
});

// Purchase membership
router.post("/purchase", (req, res) => {
  const { member_id, plan_id, payment_method, amount_paid, sold_by } = req.body;

  const plan = db.prepare("SELECT * FROM membership_plans WHERE id = ?").get(plan_id) as any;
  if (!plan) return res.status(404).json({ error: "Plan not found" });

  const member = db.prepare("SELECT * FROM members WHERE id = ?").get(member_id) as any;
  if (!member) return res.status(404).json({ error: "Member not found" });

  const startDate = new Date().toISOString().split("T")[0];
  const endDate = new Date(Date.now() + plan.duration_days * 86400000).toISOString().split("T")[0];
  const change = (amount_paid || plan.price) - plan.price;

  const txCode = `TRX-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 999) + 1).padStart(3, "0")}`;

  const trx = db.transaction(() => {
    // Expire existing active memberships
    db.prepare(
      "UPDATE member_memberships SET status = 'expired' WHERE member_id = ? AND status = 'active'"
    ).run(member_id);

    // Create new membership
    db.prepare(
      "INSERT INTO member_memberships (member_id, plan_id, start_date, end_date, amount_paid, payment_method, sold_by) VALUES (?, ?, ?, ?, ?, ?, ?)"
    ).run(member_id, plan_id, startDate, endDate, plan.price, payment_method || "cash", sold_by);

    // Update member status
    db.prepare("UPDATE members SET status = 'active', updated_at = datetime('now') WHERE id = ?").run(member_id);

    // Create transaction
    const txResult = db.prepare(
      "INSERT INTO transactions (transaction_code, type, member_id, total_amount, payment_method, amount_paid, change_amount, sold_by) VALUES (?, 'membership', ?, ?, ?, ?, ?, ?)"
    ).run(txCode, member_id, plan.price, payment_method || "cash", amount_paid || plan.price, change > 0 ? change : 0, sold_by);

    db.prepare(
      "INSERT INTO transaction_items (transaction_id, plan_id, item_name, quantity, unit_price, subtotal) VALUES (?, ?, ?, 1, ?, ?)"
    ).run(txResult.lastInsertRowid, plan_id, `Membership ${plan.name}`, plan.price, plan.price);

    return txResult;
  });

  trx();

  res.status(201).json({ message: "Membership purchased successfully", transaction_code: txCode });
});

// Get member's membership history
router.get("/member/:memberId", (req, res) => {
  const memberships = db
    .prepare(
      `SELECT mm.*, mp.name as plan_name, mp.duration_days, s.name as sold_by_name
       FROM member_memberships mm
       JOIN membership_plans mp ON mm.plan_id = mp.id
       LEFT JOIN staff s ON mm.sold_by = s.id
       WHERE mm.member_id = ? ORDER BY mm.created_at DESC`
    )
    .all(req.params.memberId);
  res.json(memberships);
});

export default router;
