import { z } from "zod";
import { db } from "@/lib/prisma";
import { body, endpoint, member, throttle } from "@/lib/shop";
import { Problem } from "@/lib/security";
type C = { params: Promise<{ id: string }> };
const id = z.string().regex(/^[0-9a-f]{24}$/);
export function GET(_: Request, c: C) {
  return endpoint(async () => {
    const u = await member();
    await throttle("order-read", 60);
    return db.order.findFirstOrThrow({
      where: {
        id: id.parse((await c.params).id),
        ...(u.role === "USER" ? { userId: u.id } : {}),
      },
      include: { items: true },
    });
  });
}
export function PATCH(r: Request, c: C) {
  return endpoint(async () => {
    await member(["ADMIN", "STAFF"]);
    await throttle("dispatch", 40);
    const { status } = z
      .object({ status: z.enum(["SHIPPED", "DELIVERED", "CANCELLED"]) })
      .parse(await body(r));
    const result = await db.order.updateMany({
      where: {
        id: id.parse((await c.params).id),
        status: status === "DELIVERED" ? "SHIPPED" : "PLACED",
      },
      data: { status },
    });
    if (!result.count)
      throw new Problem(409, "Refresh the order to check its current status.");
  });
}
