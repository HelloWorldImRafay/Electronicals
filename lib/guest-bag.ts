import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { Prisma } from "@prisma/client";
import { db } from "./prisma";
import { Problem } from "./security";

const cookieName = "electronicals-bag";
const lifetime = 30 * 24 * 60 * 60;

export async function guestBagId() {
  const value = (await cookies()).get(cookieName)?.value;
  return value && /^[a-f0-9]{64}$/.test(value) ? value : undefined;
}

export async function createGuestBagId() {
  const bagId = randomBytes(32).toString("hex");
  (await cookies()).set(cookieName, bagId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: lifetime,
    secure: Boolean(
      process.env.VERCEL || process.env.AUTH_URL?.startsWith("https:"),
    ),
  });
  return bagId;
}

export async function guestBagCount(bagId: string) {
  const result = await db.guestBagItem.aggregate({
    where: { bagId, expiresAt: { gt: new Date() } },
    _sum: { quantity: true },
  });
  return result._sum.quantity ?? 0;
}

export function guestRows(
  bagId: string,
  client: Prisma.TransactionClient = db,
) {
  return client.guestBagItem.findMany({
    where: { bagId, expiresAt: { gt: new Date() } },
    include: { product: true },
    orderBy: { id: "asc" },
  });
}

export async function changeGuestLine(
  bagId: string,
  productId: string,
  variant: string,
  quantity: number,
  add: boolean,
) {
  const key = { bagId, productId, variant };
  await db.$transaction(async (tx) => {
    if (!quantity) {
      await tx.guestBagItem.deleteMany({ where: key });
      return;
    }
    const where = { bagId_productId_variant: key };
    const existing = await tx.guestBagItem.findUnique({ where });
    const current =
      existing && existing.expiresAt > new Date() ? existing.quantity : 0;
    if (!add && !current) throw new Problem(404, "Bag item unavailable.");
    const next = quantity + (add ? current : 0);
    if (next > 10) throw new Problem(400, "Limit of ten per configuration.");
    if (
      !current &&
      (await tx.guestBagItem.count({
        where: { bagId, expiresAt: { gt: new Date() } },
      })) >= 40
    ) {
      throw new Problem(400, "Your bag has reached its limit.");
    }
    const expiresAt = new Date(Date.now() + lifetime * 1000);
    await tx.guestBagItem.upsert({
      where,
      create: { ...key, quantity: next, expiresAt },
      update: { quantity: next, expiresAt },
    });
  });
}
