import { z } from "zod";
import { hash } from "bcryptjs";
import { db } from "@/lib/prisma";
import { challenge, Problem } from "@/lib/security";
import { body, endpoint, throttle } from "@/lib/shop";
export function POST(r: Request) {
  return endpoint(async () => {
    await throttle("register", 5);
    const v = z
      .object({
        email: z.email().max(254),
        password: z
          .string()
          .min(12)
          .refine((p) => Buffer.byteLength(p) <= 72),
        token: z.string().max(2048),
      })
      .parse(await body(r));
    if (!(await challenge(v.token)))
      throw new Problem(400, "Complete the security check.");
    if (
      await db.user.findUnique({
        where: { email: v.email.toLowerCase() },
        select: { id: true },
      })
    )
      throw new Problem(409, "An account already uses this email.");
    await db.user.create({
      data: {
        email: v.email.toLowerCase(),
        password: await hash(v.password, 12),
      },
    });
    return { ok: true };
  }, 201);
}
