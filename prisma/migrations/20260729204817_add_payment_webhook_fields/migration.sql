-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "cardBrand" TEXT,
ADD COLUMN     "cardLastDigits" TEXT,
ADD COLUMN     "installments" INTEGER,
ADD COLUMN     "paymentMethodName" TEXT,
ADD COLUMN     "reason" TEXT,
ADD COLUMN     "refundReason" TEXT;
