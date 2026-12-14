CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'SUBMITTED', 'PAID', 'REJECTED');

ALTER TABLE "Order"
  ADD COLUMN "paymentStatus" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "paymentReference" TEXT,
  ADD COLUMN "paymentNote" TEXT,
  ADD COLUMN "adminPaymentNote" TEXT,
  ADD COLUMN "paymentSubmittedAt" TIMESTAMP(3),
  ADD COLUMN "paidAt" TIMESTAMP(3);

CREATE INDEX "Order_paymentStatus_idx" ON "Order"("paymentStatus");
