import { cache } from "react";
import { z } from "zod";
import type { Role, Product as RecordProduct } from "@prisma/client";
import { auth } from "@/auth";
import { db } from "./prisma";
import { Problem, limit, originIP } from "./security";
import { brands, categories, specLabels, type Product } from "@/data/products";

import { configuration } from "./options";
import { finishes } from "@/data/finishes";
import { guestBagId, guestRows } from "./guest-bag";
export function present(p: RecordProduct): Product {
  return {
    id: p.slug,
    name: p.name,
    category: p.category as Product["category"],
    brand: p.brand as Product["brand"],
    price: p.price,
    description: p.description,
    source: p.source,
    specs: p.specs as Product["specs"],
    views: p.views,
    image: p.image ?? undefined,
  };
}
export const catalogue = cache(async () =>
  (
    await db.product.findMany({
      where: { active: true },
      orderBy: { id: "asc" },
    })
  ).map(present),
);
export async function member(roles?: Role[]) {
  const session = await auth();
  const user =
    session?.user?.id &&
    (await db.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, role: true },
    }));
  if (!user) throw new Problem(401, "Sign in to continue.");
  if (roles && !roles.includes(user.role))
    throw new Problem(403, "This account does not have access.");
  return user;
}
export const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .max(100);
export const productInput = z.object({
  slug,
  name: z.string().trim().min(2).max(120),
  brand: z.enum(brands),
  category: z.enum(categories.map((c) => c.id)),
  price: z.coerce.number().int().min(1).max(5000000),
  description: z.string().trim().min(8).max(1200),
  specs: z
    .record(
      z.string().refine((k) => Object.hasOwn(specLabels, k)),
      z.string().min(1).max(160),
    )
    .refine((v) => Object.keys(v).length > 0),
  source: z
    .string()
    .regex(/^https:\/\//)
    .url()
    .max(1200),
  image: z
    .string()
    .url()
    .refine(
      (v) =>
        new URL(v).protocol === "https:" &&
        new URL(v).hostname.endsWith(".public.blob.vercel-storage.com"),
    )
    .optional(),
});

export const shipping = z.object({
  expectedTotal: z.number().int().positive(),
  recipient: z.string().trim().min(2).max(100),
  street: z.string().trim().min(5).max(180),
  city: z.string().trim().min(2).max(80),
  postal: z.string().regex(/^\d{5}$/),
  phone: z.string().regex(/^(?:\+92|0)3\d{9}$/),
});
export async function cart(userId: string) {
  return db.cartItem.findMany({
    where: { userId },
    include: { product: true },
    orderBy: { id: "asc" },
  });
}
export async function shoppingBag(userId?: string) {
  const bagId = await guestBagId();
  const [account, guest] = await Promise.all([
    userId ? cart(userId) : [],
    bagId ? guestRows(bagId) : [],
  ]);
  return [
    ...account.map((row) => ({ ...row, guest: false })),
    ...guest.map((row) => ({ ...row, guest: true })),
  ];
}
export function bagTotal(rows: Awaited<ReturnType<typeof shoppingBag>>) {
  return rows.reduce((sum, row) => sum + row.product.price * row.quantity, 0);
}
export async function changeCart(userId: string, input: unknown) {
  const {
    product,
    quantity,
    add,
    options,
    variant: requested,
  } = z
    .object({
      product: slug,
      quantity: z.number().int().min(0).max(10),
      variant: z.string().max(450).optional(),
      options: z.record(z.string().max(12), z.string().max(160)).optional(),
      add: z.boolean().default(false),
    })
    .parse(input);
  return db.$transaction(async (tx) => {
    const p = await tx.product.findUnique({ where: { slug: product } });
    if (!p || (!p.active && quantity))
      throw new Problem(404, "Device unavailable.");
    const variant =
      requested ??
      configuration(
        present(p),
        options ?? {},
        Object.keys(finishes[p.slug] ?? {}),
      );
    if (variant === null)
      throw new Problem(400, "Invalid device configuration.");
    const where = {
      userId_productId_variant: { userId, productId: p.id, variant },
    };
    if (requested !== undefined && !(await tx.cartItem.findUnique({ where })))
      throw new Problem(404, "Bag item unavailable.");
    if (!quantity) {
      await tx.cartItem.deleteMany({ where: where.userId_productId_variant });
      return;
    }
    const old = await tx.cartItem.findUnique({ where });
    const next = quantity + (add ? (old?.quantity ?? 0) : 0);
    if (next > 10) throw new Problem(400, "Limit of ten per device.");
    if (!old && (await tx.cartItem.count({ where: { userId } })) >= 40)
      throw new Problem(400, "Cart has reached its limit.");
    await tx.cartItem.upsert({
      where,
      create: { userId, productId: p.id, quantity: next, variant },
      update: { quantity: next },
    });
  });
}
export async function checkout(userId: string, input: unknown) {
  const s = shipping.parse(input);
  const bagId = await guestBagId();
  return db.$transaction(async (tx) => {
    const account = await tx.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });
    const guest = bagId ? await guestRows(bagId, tx) : [];
    const rows = [...account, ...guest];
    if (!rows.length || rows.some((r) => !r.product.active))
      throw new Problem(409, "Review your cart before placing this order.");
    const items = rows.map((r) => ({
      productId: r.productId,
      name: r.product.name,
      variant: r.variant,
      price: r.product.price,
      quantity: r.quantity,
    }));
    const total = items.reduce((s, r) => s + r.price * r.quantity, 0);
    if (total !== s.expectedTotal)
      throw new Problem(
        409,
        "Your bag total changed. Reload checkout to review the updated price.",
      );
    const order = await tx.order.create({
      data: {
        userId,
        recipient: s.recipient,
        address: [s.street, s.city, s.postal, s.phone].join("\n"),
        total,
        items: { create: items },
      },
    });
    await tx.cartItem.deleteMany({
      where: { userId, id: { in: account.map((r) => r.id) } },
    });
    if (bagId && guest.length) {
      await tx.guestBagItem.deleteMany({
        where: { bagId, id: { in: guest.map((row) => row.id) } },
      });
    }
    return order;
  });
}
export const periods = { week: 7, month: 30, year: 365 };
export async function best(period: keyof typeof periods) {
  const sold = await db.orderItem.groupBy({
    by: ["productId"],
    where: {
      order: {
        createdAt: { gte: new Date(Date.now() - periods[period] * 86400000) },
        status: { not: "CANCELLED" },
      },
      product: { active: true },
    },
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 6,
  });
  const products = await db.product.findMany({
    where: { id: { in: sold.map((r) => r.productId) } },
  });
  return sold.flatMap((r) => {
    const p = products.find((p) => p.id === r.productId);
    return p ? [{ ...present(p), units: r._sum.quantity ?? 0 }] : [];
  });
}
export async function throttle(scope: string, max: number) {
  await limit(scope, await originIP(), max);
}
export async function endpoint(work: () => Promise<unknown>, status = 200) {
  try {
    return Response.json((await work()) ?? { ok: true }, {
      status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (e) {
    if (e instanceof Problem)
      return Response.json({ error: e.message }, { status: e.status });
    if (e instanceof z.ZodError)
      return Response.json(
        {
          error: e.issues
            .map((i) => i.path.join(".") + " " + i.message)
            .join(", "),
        },
        { status: 400 },
      );
    const code = (e as { code?: string })?.code;
    if (code === "P2002" || code === "P2034")
      return Response.json(
        { error: "Conflict. Refresh and try again." },
        { status: 409 },
      );
    if (code === "P2025")
      return Response.json({ error: "Record unavailable." }, { status: 404 });
    console.error("Shop request failed", code ?? (e as Error)?.name);
    return Response.json(
      { error: "Service unavailable. Please try again." },
      { status: 500 },
    );
  }
}
export async function body(req: Request) {
  if (
    req.headers.get("origin") &&
    new URL(req.url).origin !== req.headers.get("origin")
  )
    throw new Problem(403, "Origin denied.");
  if (!req.headers.get("content-type")?.includes("application/json"))
    throw new Problem(415, "JSON required.");
  const reader = req.body?.getReader();
  if (!reader) throw new Problem(400, "Missing body.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 24000) {
      await reader.cancel();
      throw new Problem(413, "Request too large.");
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString());
  } catch {
    throw new Problem(400, "Invalid JSON.");
  }
}
