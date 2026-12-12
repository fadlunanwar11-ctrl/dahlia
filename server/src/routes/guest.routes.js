import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

async function ownedInvitation(invitationId, userId) {
  return prisma.invitation.findFirst({ where: { id: invitationId, userId }, select: { id: true } });
}

router.get("/:invitationId", authenticate, async (req, res, next) => {
  try {
    if (!(await ownedInvitation(req.params.invitationId, req.user.id))) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    const guests = await prisma.guest.findMany({ where: { invitationId: req.params.invitationId }, orderBy: { createdAt: "asc" } });
    res.json({ guests });
  } catch (error) { next(error); }
});

router.post("/:invitationId", authenticate, async (req, res, next) => {
  try {
    if (!(await ownedInvitation(req.params.invitationId, req.user.id))) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    const names = Array.isArray(req.body.guests) ? req.body.guests : [req.body];
    const valid = names.map((item) => ({ name: String(item.name || "").trim(), phone: item.phone ? String(item.phone).trim() : null }))
      .filter((item) => item.name);
    if (!valid.length) return res.status(400).json({ message: "Masukkan minimal satu nama tamu." });
    const result = await prisma.guest.createMany({
      data: valid.map((guest) => ({ ...guest, invitationId: req.params.invitationId })),
    });
    res.status(201).json({ created: result.count });
  } catch (error) { next(error); }
});

router.patch("/:invitationId/:guestId", authenticate, async (req, res, next) => {
  try {
    if (!(await ownedInvitation(req.params.invitationId, req.user.id))) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    const guest = await prisma.guest.updateMany({
      where: { id: req.params.guestId, invitationId: req.params.invitationId },
      data: { name: String(req.body.name || "").trim(), phone: req.body.phone || null },
    });
    if (!guest.count) return res.status(404).json({ message: "Tamu tidak ditemukan." });
    res.json({ message: "Data tamu diperbarui." });
  } catch (error) { next(error); }
});

router.delete("/:invitationId/:guestId", authenticate, async (req, res, next) => {
  try {
    if (!(await ownedInvitation(req.params.invitationId, req.user.id))) return res.status(404).json({ message: "Undangan tidak ditemukan." });
    const result = await prisma.guest.deleteMany({ where: { id: req.params.guestId, invitationId: req.params.invitationId } });
    if (!result.count) return res.status(404).json({ message: "Tamu tidak ditemukan." });
    res.json({ message: "Tamu berhasil dihapus." });
  } catch (error) { next(error); }
});

export default router;