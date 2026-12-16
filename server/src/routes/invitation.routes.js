import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

router.get("/mine", authenticate, async (req, res, next) => {
  try {
    const invitations = await prisma.invitation.findMany({
      where: { userId: req.user.id }, include: { template: true },
      orderBy: { updatedAt: "desc" },
    });
    res.json({ invitations });
  } catch (error) { next(error); }
});

router.get("/public/:slug", async (req, res, next) => {
  try {
    const invitation = await prisma.invitation.findFirst({
      where: { slug: req.params.slug, published: true },
      include: { template: true },
    });
    if (!invitation) return res.status(404).json({ message: "Undangan tidak ditemukan atau belum diterbitkan." });
    res.json({ invitation });
  } catch (error) { next(error); }
});

router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const invitation = await prisma.invitation.findFirst({
      where: { id: req.params.id, userId: req.user.id }, include: { template: true },
    });
    if (!invitation) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    res.json({ invitation });
  } catch (error) { next(error); }
});

router.patch("/:id", authenticate, async (req, res, next) => {
  try {
    const existing = await prisma.invitation.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!existing) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    const data = {};
    if (req.body.data && typeof req.body.data === "object" && !Array.isArray(req.body.data)) {
      if (Array.isArray(req.body.data.loveStory) && req.body.data.loveStory.length > 3) {
        return res.status(400).json({ message: "Love Story maksimal terdiri dari 3 cerita." });
      }
      if (Array.isArray(req.body.data.gallery) && req.body.data.gallery.length > 12) {
        return res.status(400).json({ message: "Galeri undangan maksimal berisi 12 foto." });
      }
      data.data = req.body.data;
      if (typeof req.body.data.templateSlug === "string" && req.body.data.templateSlug !== "") {
        const template = await prisma.template.findFirst({
          where: { slug: req.body.data.templateSlug, status: "PUBLISHED" },
          select: { id: true },
        });
        if (!template) return res.status(400).json({ message: "Template undangan tidak tersedia." });
        data.templateId = template.id;
      }
    }
    if (typeof req.body.slug === "string" && req.body.slug.trim()) data.slug = req.body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-");
    const invitation = await prisma.invitation.update({ where: { id: existing.id }, data });
    res.json({ invitation });
  } catch (error) { next(error); }
});

router.patch("/:id/publish", authenticate, async (req, res, next) => {
  try {
    if (typeof req.body.published !== "boolean") return res.status(400).json({ message: "Nilai published harus boolean." });
    const existing = await prisma.invitation.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: { order: { select: { paymentStatus: true } } },
    });
    if (!existing) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    if (req.body.published && (!existing.order || existing.order.paymentStatus !== "PAID")) {
      return res.status(403).json({ message: "Undangan hanya dapat diterbitkan setelah pembayaran pesanan diverifikasi admin." });
    }
    const invitation = await prisma.invitation.update({
      where: { id: existing.id }, data: { published: req.body.published },
    });
    res.json({ invitation, publicUrl: invitation.published ? `/i/${invitation.slug}` : null });
  } catch (error) { next(error); }
});

export default router;