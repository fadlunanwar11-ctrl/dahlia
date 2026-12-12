import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import rateLimit from "express-rate-limit";
import authRoutes from "./routes/auth.routes.js";
import templateRoutes from "./routes/template.routes.js";
import orderRoutes from "./routes/order.routes.js";
import invitationRoutes from "./routes/invitation.routes.js";
import guestRoutes from "./routes/guest.routes.js";
import rsvpRoutes from "./routes/rsvp.routes.js";

const app = express();
const allowedOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",").map((origin) => origin.trim());

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin tidak diizinkan oleh CORS."));
  },
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "dahlia-api", timestamp: new Date().toISOString() });
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Terlalu banyak percobaan. Coba lagi beberapa saat." },
});
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/templates", templateRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/invitations", invitationRoutes);
app.use("/api/guests", guestRoutes);
const rsvpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { message: "Terlalu banyak kiriman RSVP. Coba lagi nanti." },
});
app.use("/api/rsvp", rsvpLimiter, rsvpRoutes);

app.use((_req, res) => res.status(404).json({ message: "Endpoint tidak ditemukan." }));

app.use((error, _req, res, next) => {
  void next;
  console.error(error);
  if (error.code === "P2002") return res.status(409).json({ message: "Data sudah digunakan." });
  if (error.code === "P2025") return res.status(404).json({ message: "Data tidak ditemukan." });
  if (error.message?.includes("CORS")) return res.status(403).json({ message: error.message });
  return res.status(500).json({
    message: process.env.NODE_ENV === "production" ? "Terjadi kesalahan pada server." : error.message,
  });
});

export default app;