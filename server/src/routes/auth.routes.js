import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();
const publicUser = (user) => ({
  id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone,
});

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: "Nama, email, dan kata sandi wajib diisi." });
    }
    if (password.length < 8) return res.status(400).json({ message: "Kata sandi minimal 8 karakter." });
    const normalizedEmail = email.trim().toLowerCase();
    if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) {
      return res.status(409).json({ message: "Email sudah terdaftar." });
    }
    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        phone: phone?.trim() || null,
        passwordHash: await bcrypt.hash(password, 12),
      },
    });
    return res.status(201).json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) { next(error); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) return res.status(400).json({ message: "Email dan kata sandi wajib diisi." });
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: "Email atau kata sandi salah." });
    }
    return res.json({ user: publicUser(user), token: issueToken(user) });
  } catch (error) { next(error); }
});

router.get("/me", authenticate, (req, res) => res.json({ user: req.user }));

export default router;