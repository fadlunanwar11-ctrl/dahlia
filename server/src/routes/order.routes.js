import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { makeOrderNumber, makeSlug } from "../utils/slug.js";

const router = Router();

router.post("/", authenticate, async (req, res, next) => {
  try {
    const { templateSlug, customerName, email, whatsapp, groomName, brideName, eventDate, eventTime, venue, address } = req.body;
    const required = [templateSlug, customerName, email, whatsapp, groomName, brideName, eventDate, eventTime, venue, address];
    if (required.some((value) => !String(value || "").trim())) {
      return res.status(400).json({ message: "Lengkapi seluruh data pemesanan." });
    }
    const template = await prisma.template.findFirst({ where: { slug: templateSlug, status: "PUBLISHED" } });
    if (!template) return res.status(404).json({ message: "Template tidak tersedia." });
    const date = new Date(`${eventDate}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) return res.status(400).json({ message: "Tanggal acara tidak valid." });

    const order = await prisma.order.create({
      data: {
        orderNumber: makeOrderNumber(), userId: req.user.id, templateId: template.id,
        customerName: customerName.trim(), email: email.trim().toLowerCase(), whatsapp: whatsapp.trim(),
        groomName: groomName.trim(), brideName: brideName.trim(), eventDate: date,
        eventTime, venue: venue.trim(), address: address.trim(), total: template.price,
        invitation: {
          create: {
            slug: makeSlug(`${groomName}-${brideName}-${Date.now()}`),
            userId: req.user.id,
            templateId: template.id,
            data: {
              templateSlug: template.slug,
              couple: { groomName, brideName },
              event: { date: eventDate, time: eventTime, venue, address, mapsUrl: "" },
              cover: { guestName: "", musicUrl: "", imageData: "" },
              parents: {}, loveStory: [], gallery: [],
              gift: {}, design: template.design,
            },
          },
        },
      },
      include: { template: true, invitation: true },
    });
    res.status(201).json({ order });
  } catch (error) { next(error); }
});

router.get("/mine", authenticate, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id }, include: { template: true, invitation: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (error) { next(error); }
});

router.get("/", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      include: { user: { select: { id: true, name: true, email: true } }, template: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (error) { next(error); }
});

router.patch("/:id/status", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const allowed = ["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Status pesanan tidak valid." });
    const order = await prisma.order.update({ where: { id: req.params.id }, data: { status: req.body.status } });
    res.json({ order });
  } catch (error) { next(error); }
});

export default router;