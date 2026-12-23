import { createHash, randomInt, timingSafeEqual } from "node:crypto";

function digest(code: string) {
  const secret = process.env.OTP_SECRET || process.env.AUTH_SECRET || "";
  if (secret.length < 32) throw new Error("OTP_SECRET must be configured with at least 32 characters.");
  return createHash("sha256").update(`${secret}:${code}`).digest("hex");
}
export function createOtp() {
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  return { code, hash: digest(code) };
}
export function verifyOtp(code: string, expected: string) {
  const actual = Buffer.from(digest(code), "hex");
  const stored = Buffer.from(expected, "hex");
  return actual.length === stored.length && timingSafeEqual(actual, stored);
}
export async function sendOtpEmail(to: string, code: string, reference: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.OTP_FROM_EMAIL;
  if (!key || !from) throw new Error("Transaction email delivery is not configured. Set RESEND_API_KEY and OTP_FROM_EMAIL.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Authorize your DFINAXVEST demo transfer (${reference})`,
      text: `Your one-time verification code is ${code}. It expires in 10 minutes. If you did not request this transfer, contact support. This is a simulated internal demo transfer; no bank funds are moved.`,
    }),
  });
  if (!response.ok) throw new Error("Unable to deliver the transaction verification email.");
}
