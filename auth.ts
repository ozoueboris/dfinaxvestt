import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";

const secret = new TextEncoder().encode(process.env.AUTH_SECRET || "");
const COOKIE = "dfx_session";
export type SessionUser = { id: string; role: "ADMIN" | "CUSTOMER"; email: string; name: string };

export async function createSession(user: SessionUser) {
  if (!process.env.AUTH_SECRET || process.env.AUTH_SECRET.length < 32) throw new Error("AUTH_SECRET must be at least 32 characters.");
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("8h").sign(secret);
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 60 * 60 * 8 });
}
export async function destroySession() {
  const jar = await cookies(); jar.delete(COOKIE);
}
export async function getSession(): Promise<SessionUser | null> {
  try {
    const token = (await cookies()).get(COOKIE)?.value;
    if (!token) return null;
    const { payload } = await jwtVerify(token, secret);
    if (typeof payload.id !== "string" || (payload.role !== "ADMIN" && payload.role !== "CUSTOMER")) return null;
    const user = await prisma.user.findUnique({ where: { id: payload.id }, select: { id: true, name: true, email: true, role: true, status: true } });
    if (!user || user.status !== "ACTIVE") return null;
    return { id: user.id, name: user.name, email: user.email, role: user.role };
  } catch { return null; }
}
export async function requireSession(role?: "ADMIN" | "CUSTOMER") {
  const user = await getSession();
  if (!user) return { user: null, status: 401 as const };
  if (role && user.role !== role) return { user: null, status: 403 as const };
  return { user, status: 200 as const };
}
