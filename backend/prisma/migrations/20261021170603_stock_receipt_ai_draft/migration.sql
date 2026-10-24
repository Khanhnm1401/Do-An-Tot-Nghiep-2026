-- CreateEnum
CREATE TYPE "StockReceiptStatus" AS ENUM ('draft', 'approved', 'rejected');

-- AlterTable
ALTER TABLE "stock_receipts" ADD COLUMN     "ai_summary" TEXT,
ADD COLUMN     "approved_at" TIMESTAMP(3),
ADD COLUMN     "approved_by" INTEGER,
ADD COLUMN     "source" TEXT NOT NULL DEFAULT 'manual',
ADD COLUMN     "status" "StockReceiptStatus" NOT NULL DEFAULT 'approved';
