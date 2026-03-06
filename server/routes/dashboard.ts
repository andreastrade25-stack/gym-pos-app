import { Router } from "express";
import db from "../database";

const router = Router();

router.get("/stats", (req, res) => {
  const totalMembers = (db.prepare("SELECT COUNT(*) as c FROM members WHERE status='active'").get() as any).c;
  const totalStaff = (db.prepare("SELECT COUNT(*) as c FROM staff WHERE status='active'").get() as any).c;
  const todayVisits = (db.prepare("SELECT COUNT(*) as c FROM visits WHERE date(check_in_time)=date('now')").get() as any).c;
  const activeNow = (db.prepare("SELECT COUNT(*) as c FROM visits WHERE date(check_in_time)=date('now') AND check_out_time IS NULL").get() as any).c;

  const todayRevenue = (db.prepare("SELECT COALESCE(SUM(total_amount),0) as t FROM transactions WHERE date(created_at)=date('now')").get() as any).t;
  const monthRevenue = (db.prepare("SELECT COALESCE(SUM(total_amount),0) as t FROM transactions WHERE created_at >= datetime('now','start of month')").get() as any).t;

  const membershipRevenue = (db.prepare("SELECT COALESCE(SUM(total_amount),0) as t FROM transactions WHERE type='membership' AND created_at >= datetime('now','start of month')").get() as any).t;
  const productRevenue = (db.prepare("SELECT COALESCE(SUM(total_amount),0) as t FROM transactions WHERE type='product' AND created_at >= datetime('now','start of month')").get() as any).t;

  const expiringMemberships = db.prepare(
    `SELECT m.name, m.member_code, mm.end_date, mp.name as plan_name
     FROM member_memberships mm
     JOIN members m ON mm.member_id = m.id
     JOIN membership_plans mp ON mm.plan_id = mp.id
     WHERE mm.status = 'active' AND mm.end_date BETWEEN date('now') AND date('now','+7 days')
     ORDER BY mm.end_date`
  ).all();

  const recentTransactions = db.prepare(
    `SELECT t.*, m.name as member_name, s.name as staff_name
     FROM transactions t
     LEFT JOIN members m ON t.member_id = m.id
     LEFT JOIN staff s ON t.sold_by = s.id
     ORDER BY t.created_at DESC LIMIT 10`
  ).all();

  const lowStockProducts = db.prepare(
    "SELECT * FROM products WHERE stock <= min_stock AND status = 'active' ORDER BY stock"
  ).all();

  // Weekly visits for chart
  const weeklyVisits = db.prepare(
    `SELECT date(check_in_time) as date, COUNT(*) as count
     FROM visits
     WHERE check_in_time >= datetime('now', '-7 days')
     GROUP BY date(check_in_time)
     ORDER BY date`
  ).all();

  res.json({
    total_members: totalMembers,
    total_staff: totalStaff,
    today_visits: todayVisits,
    active_now: activeNow,
    today_revenue: todayRevenue,
    month_revenue: monthRevenue,
    membership_revenue: membershipRevenue,
    product_revenue: productRevenue,
    expiring_memberships: expiringMemberships,
    recent_transactions: recentTransactions,
    low_stock_products: lowStockProducts,
    weekly_visits: weeklyVisits,
  });
});

// Transactions list
router.get("/transactions", (req, res) => {
  const { type, date_from, date_to } = req.query;
  let query = `SELECT t.*, m.name as member_name, s.name as staff_name
               FROM transactions t
               LEFT JOIN members m ON t.member_id = m.id
               LEFT JOIN staff s ON t.sold_by = s.id WHERE 1=1`;
  const params: any[] = [];

  if (type) { query += " AND t.type = ?"; params.push(type); }
  if (date_from) { query += " AND t.created_at >= ?"; params.push(date_from); }
  if (date_to) { query += " AND t.created_at <= ?"; params.push(date_to); }
  query += " ORDER BY t.created_at DESC LIMIT 100";

  res.json(db.prepare(query).all(...params));
});

export default router;
