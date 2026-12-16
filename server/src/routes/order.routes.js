import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Router } from "express";
import multer from "multer";
import { prisma } from "../lib/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";
import { makeOrderNumber, makeSlug } from "../utils/slug.js";

const router = Router();
const proofDirectory = fileURLToPath(new URL("../../private-payment-proofs/", import.meta.url));
const proofUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

function detectProofImage(buffer) {
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) {
    return { extension: "png", mimeType: "image/png" };
  }
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }
  if (
    buffer.length >= 12
    && buffer.toString("ascii", 0, 4) === "RIFF"
    && buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { extension: "webp", mimeType: "image/webp" };
  }
  return null;
}

function paymentInstructions() {
  return {
    bankName: process.env.PAYMENT_BANK_NAME || "",
    accountName: process.env.PAYMENT_ACCOUNT_NAME || "",
    accountNumber: process.env.PAYMENT_ACCOUNT_NUMBER || "",
    qrisImageUrl: process.env.PAYMENT_QRIS_IMAGE_URL || "",
    available: Boolean(
      (process.env.PAYMENT_BANK_NAME && process.env.PAYMENT_ACCOUNT_NAME && process.env.PAYMENT_ACCOUNT_NUMBER)
      || process.env.PAYMENT_QRIS_IMAGE_URL
    ),
  };
}

router.get("/payment-instructions", (_req, res) => res.json({ instructions: paymentInstructions() }));

router.post("/", authenticate, async (req, res, next) => {
  try {
    const { templateSlug, customerName, email, whatsapp, groomName, brideName, eventDate, eventTime, venue, address } = req.body;
    const required = [templateSlug, customerName, email, whatsapp, groomName, brideName, eventDate, eventTime, venue, address];
    if (required.some((value) => !String(value || "").trim())) return res.status(400).json({ message: "Lengkapi seluruh data pemesanan." });
    const template = await prisma.template.findFirst({ where: { slug: templateSlug, status: "PUBLISHED" } });
    if (!template) return res.status(404).json({ message: "Template tidak tersedia." });
    const date = new Date(eventDate + "T00:00:00.000Z");
    if (Number.isNaN(date.getTime())) return res.status(400).json({ message: "Tanggal acara tidak valid." });
    const order = await prisma.order.create({
      data: {
        orderNumber: makeOrderNumber(), userId: req.user.id, templateId: template.id,
        customerName: customerName.trim(), email: email.trim().toLowerCase(), whatsapp: whatsapp.trim(),
        groomName: groomName.trim(), brideName: brideName.trim(), eventDate: date,
        eventTime, venue: venue.trim(), address: address.trim(), total: template.price,
        invitation: { create: {
          slug: makeSlug(groomName + "-" + brideName + "-" + Date.now()),
          userId: req.user.id, templateId: template.id,
          data: {
            templateSlug: template.slug,
            couple: { groomName, brideName },
            event: { date: eventDate, time: eventTime, venue, address, mapsUrl: "" },
            cover: { guestName: "", musicUrl: "", imageData: "" },
            parents: {}, loveStory: [], gallery: [], gift: {}, design: template.design,
          },
        } },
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
      include: {
        user: { select: { id: true, name: true, email: true } },
        template: true,
        invitation: { select: { id: true, slug: true, published: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (error) { next(error); }
});

router.get("/:id", authenticate, async (req, res, next) => {
  try {
    const where = req.user.role === "ADMIN" ? { id: req.params.id } : { id: req.params.id, userId: req.user.id };
    const order = await prisma.order.findFirst({ where, include: { template: true, invitation: true } });
    if (!order) return res.status(404).json({ message: "Pesanan tidak ditemukan." });
    res.json({ order });
  } catch (error) { next(error); }
});

router.post("/:id/payment-submission", authenticate, proofUpload.single("proof"), async (req, res, next) => {
  let uploadedPath;
  try {
    const reference = String(req.body?.reference || "").trim();
    const note = String(req.body?.note || "").trim();
    if (!req.file) return res.status(400).json({ message: "Unggah bukti pembayaran untuk mengirim konfirmasi." });
    if (!reference || reference.length > 120) return res.status(400).json({ message: "Masukkan nomor referensi atau nama pengirim (maksimal 120 karakter)." });
    if (note.length > 500) return res.status(400).json({ message: "Catatan maksimal 500 karakter." });
    const proofImage = detectProofImage(req.file.buffer);
    if (!proofImage || req.file.mimetype !== proofImage.mimeType) {
      return res.status(400).json({ message: "Bukti pembayaran harus berupa gambar PNG, JPEG, atau WebP yang valid." });
    }
    const order = await prisma.order.findFirst({ where: { id: req.params.id, userId: req.user.id } });
    if (!order) return res.status(404).json({ message: "Pesanan tidak ditemukan." });
    if (order.paymentStatus === "PAID") return res.status(409).json({ message: "Pembayaran sudah diverifikasi." });
    if (order.paymentStatus === "SUBMITTED") return res.status(409).json({ message: "Konfirmasi pembayaran sedang menunggu verifikasi admin." });
    if (order.status === "CANCELLED") return res.status(409).json({ message: "Pesanan sudah dibatalkan." });
    if (!paymentInstructions().available) return res.status(503).json({ message: "Metode pembayaran belum dikonfigurasi admin." });
    await mkdir(proofDirectory, { recursive: true });
    const filename = `${randomUUID()}.${proofImage.extension}`;
    uploadedPath = path.join(proofDirectory, filename);
    await writeFile(uploadedPath, req.file.buffer, { flag: "wx" });
    const updatedCount = await prisma.order.updateMany({
      where: {
        id: order.id,
        userId: req.user.id,
        paymentStatus: order.paymentStatus,
        status: { not: "CANCELLED" },
      },
      data: {
        paymentStatus: "SUBMITTED",
        paymentReference: reference,
        paymentNote: note || null,
        paymentProofPath: filename,
        adminPaymentNote: null,
        paymentSubmittedAt: new Date(),
      },
    });
    if (updatedCount.count !== 1) {
      await unlink(uploadedPath);
      uploadedPath = undefined;
      return res.status(409).json({ message: "Status pesanan berubah. Muat ulang sebelum mengirim pembayaran." });
    }
    const updated = await prisma.order.findUnique({
      where: { id: order.id },
      include: { template: true, invitation: true },
    });
    if (order.paymentProofPath) {
      try {
        await unlink(path.join(proofDirectory, path.basename(order.paymentProofPath)));
      } catch (cleanupError) {
        console.error("Bukti pembayaran lama tidak dapat dihapus.", cleanupError);
      }
    }
    uploadedPath = undefined;
    res.json({ order: updated, message: "Konfirmasi pembayaran terkirim dan menunggu verifikasi admin." });
  } catch (error) {
    if (uploadedPath) {
      try {
        await unlink(uploadedPath);
      } catch (cleanupError) {
        console.error("File bukti pembayaran yang gagal diproses tidak dapat dihapus.", cleanupError);
      }
    }
    next(error);
  }
});

router.get("/:id/payment-proof", authenticate, async (req, res, next) => {
  try {
    const where = req.user.role === "ADMIN"
      ? { id: req.params.id }
      : { id: req.params.id, userId: req.user.id };
    const order = await prisma.order.findFirst({
      where,
      select: { paymentProofPath: true },
    });
    if (!order?.paymentProofPath) return res.status(404).json({ message: "Bukti pembayaran tidak ditemukan." });
    const filename = path.basename(order.paymentProofPath);
    const extension = path.extname(filename).toLowerCase();
    const mimeType = ({ ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" })[extension];
    if (!mimeType) return res.status(500).json({ message: "Format bukti pembayaran tersimpan tidak valid." });
    const proof = await readFile(path.join(proofDirectory, filename));
    res.setHeader("Content-Type", mimeType);
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(proof);
  } catch (error) { next(error); }
});

router.patch("/:id/payment-status", authenticate, requireAdmin, async (req, res, next) => {
  try {
    const status = req.body.status;
    const adminNote = String(req.body.adminNote || "").trim();
    if (!["PAID", "REJECTED"].includes(status)) return res.status(400).json({ message: "Status pembayaran hanya boleh PAID atau REJECTED." });
    if (adminNote.length > 500) return res.status(400).json({ message: "Catatan admin maksimal 500 karakter." });
    const existing = await prisma.order.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ message: "Pesanan tidak ditemukan." });
    if (existing.paymentStatus !== "SUBMITTED") return res.status(409).json({ message: "Belum ada konfirmasi pembayaran yang menunggu verifikasi." });
    const order = await prisma.order.update({
      where: { id: existing.id },
      data: {
        paymentStatus: status, paidAt: status === "PAID" ? new Date() : null,
        adminPaymentNote: adminNote || null,
        ...(status === "PAID" ? { status: "CONFIRMED" } : {}),
      },
      include: { template: true, invitation: true },
    });
    res.json({ order });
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
