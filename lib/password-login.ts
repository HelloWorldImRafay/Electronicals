import { compare } from "bcryptjs";
import { randomUUID } from "node:crypto";
import { authenticator } from "otplib";
import { db } from "./prisma";
import { limit, originIP } from "./security";
import { open, seal } from "./totp";

export const loginCookie = "electronicals-login-step";

export async function checkPassword(email: unknown, password: unknown) {
  const address = typeof email === "string" ? email.trim().toLowerCase() : "";
  if (
    !address ||
    address.length > 254 ||
    typeof password !== "string" ||
    Buffer.byteLength(password) > 72
  )
    return null;
  await limit("login-account", address, 8);
  const user = await db.user.findUnique({
    where: { email: address },
    select: { id: true, email: true, password: true, totp: true },
  });
  const matches = await compare(
    password,
    user?.password ||
      "$2b$12$EhvGqoAA5g6nhe93CwBOOe0L.eFKhOa4cnYEFae.izG/BjrIouVja",
  );
  return user?.password && matches ? user : null;
}

export function credentialTicket(id: string, secondFactor: boolean) {
  return seal(
    JSON.stringify({
      purpose: "credentials",
      id,
      secondFactor,
      nonce: randomUUID(),
      until: Date.now() + 300_000,
    }),
  );
}

export async function acceptTicket(ticket: unknown, code: unknown) {
  if (typeof ticket !== "string" || ticket.length > 800) return null;
  let payload: {
    purpose: string;
    id: string;
    nonce: string;
    secondFactor: boolean;
    until: number;
  };
  try {
    payload = JSON.parse(open(ticket));
  } catch {
    return null;
  }
  if (payload.purpose !== "credentials" || payload.until < Date.now())
    return null;
  await limit("login-ticket", payload.nonce, 5);
  await limit("login-verification", await originIP(), 30);
  const user = await db.user.findUnique({
    where: { id: payload.id },
    select: { id: true, email: true, totp: true },
  });
  if (!user || Boolean(user.totp) !== payload.secondFactor) return null;
  if (user.totp && !(await verifyCode(user.id, user.totp, code))) return null;
  if (!(await claim("ticket:" + payload.nonce, new Date(payload.until))))
    return null;
  return { id: user.id, email: user.email };
}

async function claim(id: string, expiresAt: Date) {
  try {
    await db.rateBucket.create({ data: { id, expiresAt, count: 1 } });
    return true;
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return false;
    throw error;
  }
}

export async function verifyCode(
  userId: string,
  encrypted: string,
  code: unknown,
) {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return false;
  const now = Date.now();
  if (!authenticator.clone({ epoch: now }).check(code, open(encrypted)))
    return false;
  return claim(
    "totp:" + userId + ":" + Math.floor(now / 30_000),
    new Date(now + 90_000),
  );
}
