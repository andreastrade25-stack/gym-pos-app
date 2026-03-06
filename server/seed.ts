import db from "./database";

export function seedDatabase() {
  const staffCount = db.prepare("SELECT COUNT(*) as count FROM staff").get() as any;
  if (staffCount.count > 0) return;

  // Seed Staff
  const insertStaff = db.prepare(
    "INSERT INTO staff (name, email, pin, role, phone) VALUES (?, ?, ?, ?, ?)"
  );
  insertStaff.run("Admin", "admin@gym.com", "1234", "admin", "081234567890");
  insertStaff.run("Budi Santoso", "budi@gym.com", "5678", "manager", "081234567891");
  insertStaff.run("Siti Rahayu", "siti@gym.com", "9012", "staff", "081234567892");
  insertStaff.run("Andi Wijaya", "andi@gym.com", "3456", "staff", "081234567893");

  // Seed Membership Plans
  const insertPlan = db.prepare(
    "INSERT INTO membership_plans (name, description, duration_days, price, category) VALUES (?, ?, ?, ?, ?)"
  );
  insertPlan.run("Harian", "Akses gym 1 hari", 1, 50000, "regular");
  insertPlan.run("Mingguan", "Akses gym 7 hari", 7, 200000, "regular");
  insertPlan.run("Bulanan", "Akses gym 30 hari", 30, 500000, "regular");
  insertPlan.run("3 Bulan", "Akses gym 90 hari", 90, 1300000, "regular");
  insertPlan.run("6 Bulan", "Akses gym 180 hari", 180, 2400000, "premium");
  insertPlan.run("Tahunan", "Akses gym 365 hari + loker", 365, 4500000, "premium");
  insertPlan.run("Student Bulanan", "Akses gym 30 hari (pelajar)", 30, 350000, "student");

  // Seed Members
  const insertMember = db.prepare(
    "INSERT INTO members (member_code, name, email, phone, gender, status) VALUES (?, ?, ?, ?, ?, ?)"
  );
  insertMember.run("MBR-001", "Ahmad Fauzi", "ahmad@email.com", "081111111111", "male", "active");
  insertMember.run("MBR-002", "Dewi Lestari", "dewi@email.com", "081222222222", "female", "active");
  insertMember.run("MBR-003", "Riko Pratama", "riko@email.com", "081333333333", "male", "active");
  insertMember.run("MBR-004", "Maya Sari", "maya@email.com", "081444444444", "female", "active");
  insertMember.run("MBR-005", "Joko Widodo", "joko@email.com", "081555555555", "male", "inactive");
  insertMember.run("MBR-006", "Fitri Handayani", "fitri@email.com", "081666666666", "female", "active");
  insertMember.run("MBR-007", "Doni Setiawan", "doni@email.com", "081777777777", "male", "active");
  insertMember.run("MBR-008", "Rina Wati", "rina@email.com", "081888888888", "female", "active");

  // Seed memberships for some members
  const insertMembership = db.prepare(
    "INSERT INTO member_memberships (member_id, plan_id, start_date, end_date, amount_paid, payment_method, sold_by) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  insertMembership.run(1, 3, "2026-02-01", "2026-03-03", 500000, "cash", 1);
  insertMembership.run(2, 5, "2026-01-15", "2026-07-14", 2400000, "transfer", 2);
  insertMembership.run(3, 3, "2026-02-10", "2026-03-12", 500000, "cash", 1);
  insertMembership.run(4, 6, "2025-12-01", "2026-11-30", 4500000, "debit", 2);
  insertMembership.run(6, 4, "2026-01-01", "2026-03-31", 1300000, "cash", 3);
  insertMembership.run(7, 3, "2026-02-20", "2026-03-22", 500000, "cash", 1);
  insertMembership.run(8, 3, "2026-02-25", "2026-03-27", 500000, "transfer", 3);

  // Seed Product Categories
  const insertCategory = db.prepare(
    "INSERT INTO product_categories (name, description, type) VALUES (?, ?, ?)"
  );
  insertCategory.run("Minuman Protein", "Protein shake dan susu", "beverage");
  insertCategory.run("Minuman Energi", "Energy drink & isotonic", "beverage");
  insertCategory.run("Makanan Ringan", "Snack sehat & protein bar", "food");
  insertCategory.run("Suplemen", "Vitamin dan suplemen fitness", "supplement");
  insertCategory.run("Air Mineral", "Air mineral botol", "beverage");

  // Seed Products
  const insertProduct = db.prepare(
    "INSERT INTO products (name, category_id, price, cost, stock, unit) VALUES (?, ?, ?, ?, ?, ?)"
  );
  insertProduct.run("Whey Protein Shake", 1, 35000, 20000, 50, "cup");
  insertProduct.run("Susu Coklat Protein", 1, 25000, 15000, 30, "cup");
  insertProduct.run("BCAA Drink", 1, 30000, 18000, 25, "cup");
  insertProduct.run("Pocari Sweat 500ml", 2, 10000, 7000, 100, "btl");
  insertProduct.run("Red Bull", 2, 15000, 10000, 60, "can");
  insertProduct.run("Gatorade 500ml", 2, 12000, 8000, 45, "btl");
  insertProduct.run("Protein Bar", 3, 25000, 15000, 40, "pcs");
  insertProduct.run("Granola Bar", 3, 20000, 12000, 35, "pcs");
  insertProduct.run("Mixed Nuts 100g", 3, 30000, 18000, 20, "pack");
  insertProduct.run("Multivitamin", 4, 50000, 30000, 15, "strip");
  insertProduct.run("Creatine Sachet", 4, 15000, 8000, 30, "sachet");
  insertProduct.run("Aqua 600ml", 5, 5000, 3000, 200, "btl");
  insertProduct.run("Aqua 1500ml", 5, 10000, 6000, 80, "btl");

  // Seed some visits
  const insertVisit = db.prepare(
    "INSERT INTO visits (member_id, check_in_time, check_out_time, checked_in_by) VALUES (?, ?, ?, ?)"
  );
  insertVisit.run(1, "2026-03-06 06:30:00", "2026-03-06 08:00:00", 3);
  insertVisit.run(2, "2026-03-06 07:00:00", "2026-03-06 09:15:00", 3);
  insertVisit.run(3, "2026-03-06 08:00:00", null, 4);
  insertVisit.run(4, "2026-03-06 09:00:00", null, 4);
  insertVisit.run(6, "2026-03-05 16:00:00", "2026-03-05 18:00:00", 3);
  insertVisit.run(7, "2026-03-05 17:30:00", "2026-03-05 19:00:00", 4);

  // Seed some transactions
  const insertTx = db.prepare(
    "INSERT INTO transactions (transaction_code, type, member_id, total_amount, payment_method, amount_paid, change_amount, sold_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)"
  );
  const insertTxItem = db.prepare(
    "INSERT INTO transaction_items (transaction_id, product_id, plan_id, item_name, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );

  insertTx.run("TRX-20260305-001", "product", 1, 45000, "cash", 50000, 5000, 3, "2026-03-05 07:30:00");
  insertTxItem.run(1, 1, null, "Whey Protein Shake", 1, 35000, 35000);
  insertTxItem.run(1, 12, null, "Aqua 600ml", 2, 5000, 10000);

  insertTx.run("TRX-20260305-002", "product", 2, 25000, "cash", 50000, 25000, 3, "2026-03-05 08:00:00");
  insertTxItem.run(2, 7, null, "Protein Bar", 1, 25000, 25000);

  insertTx.run("TRX-20260306-001", "membership", 1, 500000, "cash", 500000, 0, 1, "2026-03-06 06:30:00");
  insertTxItem.run(3, null, 3, "Membership Bulanan", 1, 500000, 500000);

  console.log("Database seeded successfully!");
}
