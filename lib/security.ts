import { headers } from "next/headers";
import { createHash } from "node:crypto";
import { db } from "./prisma";
export class Problem extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function limit(scope: string, key: string, max: number) {
  const window = Math.floor(Date.now() / 60000);
  const id = createHash("sha256")
    .update(scope + ":" + key + ":" + window)
    .digest("hex");
  const bucket = await db.rateBucket.upsert({
    where: { id },
    create: { id, count: 1, expiresAt: new Date((window + 2) * 60000) },
    update: { count: { increment: 1 } },
  });
  if (bucket.count > max)
    throw new Problem(429, "Too many requests. Try again shortly.");
}
export async function originIP() {
  return (
    (await headers()).get("x-vercel-forwarded-for")?.split(",")[0] ?? "local"
  );
}
export async function challenge(token: unknown) {
  if (
    process.env.VERCEL_ENV === "production" &&
    process.env.TURNSTILE_SECRET_KEY?.startsWith("1x000000")
  )
    return false;
  if (typeof token !== "string" || !token || token.length>2048 || !process.env.TURNSTILE_SECRET_KEY)
    return false;
  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      signal: AbortSignal.timeout(8000),
      method: "POST",
      body: new URLSearchParams({
        secret: process.env.TURNSTILE_SECRET_KEY,
        response: token,
      }),
      cache: "no-store",
    },
  );
  return response.ok && (await response.json()).success === true;
}
