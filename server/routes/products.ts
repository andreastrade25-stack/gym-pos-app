import { Router } from "express";
import db from "../database";

const router = Router();

// Get all products
router.get("/", (req, res) => {
  const { category_id, search } = req.query;
  let query = `SELECT p.*, pc.name as category_name, pc.type as category_type
               FROM products p
               LEFT JOIN product_categories pc ON p.category_id = pc.id
               WHERE p.status = 'active'`;
  const params: any[] = [];

  if (category_id) {
    query += " AND p.category_id = ?";
    params.push(category_id);
  }
  if (search) {
    query += " AND p.name LIKE ?";
    params.push(`%${search}%`);
  }
  query += " ORDER BY p.name";

  res.json(db.prepare(query).all(...params));
});

// Get categories
router.get("/categories", (req, res) => {
  const categories = db.prepare("SELECT * FROM product_categories WHERE status = 'active' ORDER BY name").all();
  res.json(categories);
});

// Create product
router.post("/", (req, res) => {
  const { name, category_id, price, cost, stock, unit } = req.body;
  const result = db
    .prepare("INSERT INTO products (name, category_id, price, cost, stock, unit) VALUES (?, ?, ?, ?, ?, ?)")
    .run(name, category_id, price, cost || 0, stock || 0, unit || "pcs");
  res.status(201).json(db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid));
});

// Update product
router.put("/:id", (req, res) => {
  const { name, category_id, price, cost, stock, unit, status } = req.body;
  db.prepare(
    `UPDATE products SET name=COALESCE(?,name), category_id=COALESCE(?,category_id),
     price=COALESCE(?,price), cost=COALESCE(?,cost), stock=COALESCE(?,stock),
     unit=COALESCE(?,unit), status=COALESCE(?,status), updated_at=datetime('now') WHERE id=?`
  ).run(name, category_id, price, cost, stock, unit, status, req.params.id);
  res.json(db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id));
});

// Create category
router.post("/categories", (req, res) => {
  const { name, description, type } = req.body;
  const result = db
    .prepare("INSERT INTO product_categories (name, description, type) VALUES (?, ?, ?)")
    .run(name, description || null, type || "food");
  res.status(201).json(db.prepare("SELECT * FROM product_categories WHERE id = ?").get(result.lastInsertRowid));
});

// Update category
router.put("/categories/:id", (req, res) => {
  const { name, description, type, status } = req.body;
  db.prepare(
    "UPDATE product_categories SET name=COALESCE(?,name), description=COALESCE(?,description), type=COALESCE(?,type), status=COALESCE(?,status) WHERE id=?"
  ).run(name, description, type, status, req.params.id);
  res.json(db.prepare("SELECT * FROM product_categories WHERE id = ?").get(req.params.id));
});

// Sell products (POS transaction)
router.post("/sell", (req, res) => {
  const { items, member_id, payment_method, amount_paid, sold_by } = req.body;
  if (!items?.length) return res.status(400).json({ error: "No items" });

  const total = items.reduce((sum: number, item: any) => sum + item.price * item.quantity, 0);
  const change = (amount_paid || total) - total;
  const txCode = `TRX-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${String(Math.floor(Math.random() * 999) + 1).padStart(3, "0")}`;

  const trx = db.transaction(() => {
    const txResult = db.prepare(
      "INSERT INTO transactions (transaction_code, type, member_id, total_amount, payment_method, amount_paid, change_amount, sold_by) VALUES (?, 'product', ?, ?, ?, ?, ?, ?)"
    ).run(txCode, member_id || null, total, payment_method || "cash", amount_paid || total, change > 0 ? change : 0, sold_by);

    for (const item of items) {
      db.prepare(
        "INSERT INTO transaction_items (transaction_id, product_id, item_name, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?)"
      ).run(txResult.lastInsertRowid, item.product_id, item.name, item.quantity, item.price, item.price * item.quantity);

      // Reduce stock
      db.prepare("UPDATE products SET stock = stock - ? WHERE id = ?").run(item.quantity, item.product_id);
    }
  });

  trx();
  res.status(201).json({ message: "Sale completed", transaction_code: txCode, total, change: change > 0 ? change : 0 });
});

export default router;
