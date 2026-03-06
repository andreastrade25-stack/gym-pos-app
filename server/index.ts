import express from "express";
import cors from "cors";
import path from "path";
import { initializeDatabase } from "./database";
import { seedDatabase } from "./seed";
import authRoutes from "./routes/auth";
import memberRoutes from "./routes/members";
import membershipRoutes from "./routes/memberships";
import visitRoutes from "./routes/visits";
import productRoutes from "./routes/products";
import staffRoutes from "./routes/staff";
import dashboardRoutes from "./routes/dashboard";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Initialize database
initializeDatabase();
seedDatabase();

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/members", memberRoutes);
app.use("/api/memberships", membershipRoutes);
app.use("/api/visits", visitRoutes);
app.use("/api/products", productRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Serve static files in production
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(process.cwd(), "dist")));
  app.get("*", (_, res) => {
    res.sendFile(path.join(process.cwd(), "dist", "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
