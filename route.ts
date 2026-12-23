import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createOtp, sendOtpEmail } from "@/lib/otp";
import { error } from "@/lib/http";

export async function POST(req: NextRequest) {
  const { user, status } = await requireSession("CUSTOMER");
  if (!user) return error("Unauthorized", status);
  try {
    const body = await req.json();
    const accountRef = String(body.accountRef || "").trim().toUpperCase();
    const amount = Number(body.amount);
    const description = String(body.description || "Internal demo transfer").trim().slice(0, 120);
    if (!/^DFX-[A-Z0-9-]{5,60}$/.test(accountRef) || !Number.isSafeInteger(amount) || amount < 1 || amount > 100000) return error("Enter a valid recipient account reference and an amount between EUR 0.01 and EUR 1,000.00.");
    const recipient = await prisma.user.findUnique({ where: { accountRef }, select: { id: true, name: true, email: true, status: true, accountRef: true } });
    if (!recipient || recipient.status !== "ACTIVE" || recipient.id === user.id) return error("Recipient account is unavailable.", 404);
    const cents = amount;
    const [credits, debits] = await Promise.all([
      prisma.transaction.aggregate({ where: { userId: user.id, type: "DEMO_CREDIT", status: "COMPLETED" }, _sum: { amountCents: true } }),
      prisma.transaction.aggregate({ where: { userId: user.id, type: "DEMO_DEBIT", status: "COMPLETED" }, _sum: { amountCents: true } }),
    ]);
    const available = (credits._sum.amountCents || 0) - (debits._sum.amountCents || 0);
    if (cents > available) return error("Insufficient demo ledger balance.", 409);
    const reference = `DFX-TX-${crypto.randomUUID().replaceAll("-", "").slice(0, 16).toUpperCase()}`;
    const { code, hash } = createOtp();
    const tx = await prisma.transaction.create({ data: { userId: user.id, type: "DEMO_DEBIT", amountCents: cents, currency: "EUR", description: `${description} · to ${recipient.accountRef}`, status: "PENDING", reference } });
    await prisma.transactionOtp.create({ data: { userId: user.id, transactionId: tx.id, codeHash: hash, expiresAt: new Date(Date.now() + 10 * 60 * 1000) } });
    try { await sendOtpEmail(user.email, code, reference); }
    catch (e) {
      await prisma.transactionOtp.deleteMany({ where: { transactionId: tx.id } });
      await prisma.transaction.delete({ where: { id: tx.id } });
      return error(e instanceof Error ? e.message : "OTP delivery failed.", 503);
    }
    await prisma.auditEvent.create({ data: { actorId: user.id, action: "DEMO_TRANSFER_OTP_SENT", targetType: "Transaction", targetId: tx.id, metadata: { reference, amountCents: cents, recipientRef: recipient.accountRef } } });
    return NextResponse.json({ message: "Verification code sent to your registered email.", reference, recipient: recipient.name, expiresInSeconds: 600 }, { status: 201 });
  } catch (e) { return error(e instanceof Error ? e.message : "Unable to start transfer.", 500); }
}
