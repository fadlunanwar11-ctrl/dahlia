import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate, optionalAuthenticate, requireAdmin } from "../middleware/auth.js";
import { makeSlug } from "../utils/slug.js";

const router = Router();
router.use(optionalAuthenticate);

router.get("/", async (req, res, next) => {
  try {
    const where = req.user?.role === "ADMIN" && req.query.all === "true"
      ? {} : { status: "PUBLISHED" };
    const templates = await prisma.template.findMany({ where, orderBy: { createdAt: "asc" } });
    res.json({ templates });
  } catch (error) { next(error); }
});

router.get("/:slug", async (req, res, next) => {
  try {
    const template = await prisma.template.findUnique({ where: { slug: req.params.slug } });
    if (!template || (template.status !== "PUBLISHED" && req.user?.role !== "ADMIN")) {
      return res.status(404).json({ message: "Template tidak ditemukan." });
    }
    res.json({ template });
  } catch (error) { next(error); }
});

router.post("/", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const { name, category, description = "", price = 39000, style = "elegant", thumbnail, design = {}, assets = {}, status = "DRAFT" } = req.body;
    if (!name?.trim() || !category?.trim()) return res.status(400).json({ message: "Nama dan kategori template wajib diisi." });
    const slug = makeSlug(req.body.slug || name);
    const normalizedStatus = String(status).toUpperCase() === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
    const template = await prisma.template.create({
      data: { slug, name: name.trim(), category: category.trim(), description, price: Math.max(0, Number(price)), style, thumbnail, design, assets, status: normalizedStatus },
    });
    res.status(201).json({ template });
  } catch (error) { next(error); }
});

router.patch("/:id", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const allowed = ["name", "category", "description", "price", "style", "thumbnail", "design", "assets", "status"];
    const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
    if (req.body.slug) data.slug = makeSlug(req.body.slug);
    if (data.status) data.status = String(data.status).toUpperCase() === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
    if (data.price !== undefined) data.price = Math.max(0, Number(data.price));
    const template = await prisma.template.update({ where: { id: req.params.id }, data });
    res.json({ template });
  } catch (error) { next(error); }
});

router.delete("/:id", authenticate, requireAdmin, async (req, res, next) => {
  try {
    await prisma.template.delete({ where: { id: req.params.id } });
    res.json({ message: "Template berhasil dihapus." });
  } catch (error) { next(error); }
});

export default router;