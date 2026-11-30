import { db } from "@/lib/prisma";
import {
  body,
  endpoint,
  member,
  present,
  productInput,
  slug,
  throttle,
} from "@/lib/shop";
import { Problem } from "@/lib/security";
type C = { params: Promise<{ id: string }> };
export function GET(_: Request, c: C) {
  return endpoint(async () => {
    await throttle("device", 120);
    const p = await db.product.findFirst({
      where: { slug: slug.parse((await c.params).id), active: true },
    });
    if (!p) throw new Problem(404, "Device unavailable.");
    return present(p);
  });
}
export function PATCH(r: Request, c: C) {
  return endpoint(async () => {
    await member(["ADMIN"]);
    await throttle("inventory", 30);
    const data = productInput
      .omit({ slug: true })
      .partial()
      .strict()
      .parse(await body(r));
    return present(
      await db.product.update({ where: { slug: (await c.params).id }, data }),
    );
  });
}
export function DELETE(r: Request, c: C) {
  return endpoint(async () => {
    await member(["ADMIN"]);
    await throttle("inventory", 30);
    await body(r);
    await db.product.update({
      where: { slug: (await c.params).id },
      data: { active: false },
    });
  });
}
