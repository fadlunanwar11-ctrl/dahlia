import { Router } from "express";
import { prisma } from "../lib/prisma.js";

const router = Router();

router.get("/:slug", async (req, res, next) => {
  try {
    const invitation = await prisma.invitation.findFirst({
      where: { slug: req.params.slug, published: true }, select: { id: true },
    });
    if (!invitation) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    const [rsvps, summary] = await Promise.all([
      prisma.rSVP.findMany({
        where: { invitationId: invitation.id },
        select: { id: true, name: true, attendance: true, guestCount: true, message: true, createdAt: true },
        orderBy: { createdAt: "desc" }, take: 100,
      }),
      prisma.rSVP.groupBy({
        by: ["attendance"], where: { invitationId: invitation.id },
        _count: { _all: true }, _sum: { guestCount: true },
      }),
    ]);
    res.json({ rsvps, summary });
  } catch (error) { next(error); }
});

router.post("/:slug", async (req, res, next) => {
  try {
    const { name, attendance, guestCount = 0, message, guestToken } = req.body;
    const statusMap = {
      "Ya, hadir": "ATTENDING",
      "Maaf, belum bisa hadir": "NOT_ATTENDING",
      "Masih belum yakin": "MAYBE",
      ATTENDING: "ATTENDING",
      NOT_ATTENDING: "NOT_ATTENDING",
      MAYBE: "MAYBE",
    };
    const normalizedStatus = statusMap[attendance];
    if (!name?.trim() || !message?.trim() || !normalizedStatus) {
      return res.status(400).json({ message: "Nama, konfirmasi, dan ucapan wajib diisi." });
    }
    const invitation = await prisma.invitation.findFirst({
      where: { slug: req.params.slug, published: true }, select: { id: true },
    });
    if (!invitation) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    let guest = null;
    if (guestToken) {
      guest = await prisma.guest.findFirst({ where: { token: guestToken, invitationId: invitation.id } });
    }
    const rsvp = await prisma.rSVP.create({
      data: {
        invitationId: invitation.id, guestId: guest?.id || null,
        name: name.trim(), attendance: normalizedStatus,
        guestCount: normalizedStatus === "ATTENDING" ? Math.min(10, Math.max(1, Number(guestCount) || 1)) : 0,
        message: message.trim().slice(0, 1000),
      },
      select: { id: true, name: true, attendance: true, guestCount: true, message: true, createdAt: true },
    });
    res.status(201).json({ rsvp });
  } catch (error) { next(error); }
});

export default router;