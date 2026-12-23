CREATE TABLE "TransactionOtp" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "transactionId" TEXT NOT NULL,
  "codeHash" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "consumedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "TransactionOtp_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "TransactionOtp_transactionId_key" ON "TransactionOtp"("transactionId");
CREATE INDEX "TransactionOtp_userId_expiresAt_idx" ON "TransactionOtp"("userId", "expiresAt");
ALTER TABLE "TransactionOtp" ADD CONSTRAINT "TransactionOtp_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TransactionOtp" ADD CONSTRAINT "TransactionOtp_transactionId_fkey" FOREIGN KEY ("transactionId") REFERENCES "Transaction"("id") ON DELETE CASCADE ON UPDATE CASCADE;
