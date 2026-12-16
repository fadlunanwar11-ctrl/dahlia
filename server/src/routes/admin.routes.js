import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { authenticate, requireAdmin } from "../middleware/auth.js";

const router = Router();
router.use(authenticate, requireAdmin);

router.get("/summary", async (_req, res, next) => {
  try {
    const [customerCount, orderCount, templateCount, paymentCounts, revenue, recentOrders] = await Promise.all([
      prisma.user.count({ where: { role: "CUSTOMER" } }),
      prisma.order.count(),
      prisma.template.count(),
      prisma.order.groupBy({ by: ["paymentStatus"], _count: { _all: true } }),
      prisma.order.aggregate({ where: { paymentStatus: "PAID" }, _sum: { total: true } }),
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, orderNumber: true, customerName: true, total: true,
          paymentStatus: true, createdAt: true,
        },
      }),
    ]);

    res.json({
      summary: {
        customerCount,
        orderCount,
        templateCount,
        paidOrderCount: paymentCounts.find((item) => item.paymentStatus === "PAID")?._count._all || 0,
        pendingPaymentCount: paymentCounts.find((item) => item.paymentStatus === "SUBMITTED")?._count._all || 0,
        revenue: revenue._sum.total || 0,
      },
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/customers", async (_req, res, next) => {
  try {
    const [customers, total] = await Promise.all([
      prisma.user.findMany({
        where: { role: "CUSTOMER" },
        take: 100,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, name: true, email: true, phone: true, createdAt: true,
          _count: { select: { orders: true } },
        },
      }),
      prisma.user.count({ where: { role: "CUSTOMER" } }),
    ]);
    res.json({ customers, total });
  } catch (error) {
    next(error);
  }
});

export default router;
