import { db } from "@/lib/prisma";
import { body, checkout, endpoint, member, throttle } from "@/lib/shop";
export function GET() {
  return endpoint(async () => {
    const u = await member();
    await throttle("order-read", 60);
    return db.order.findMany({
      where: { userId: u.id },
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });
  });
}
export function POST(r: Request) {
  return endpoint(async () => {
    const u = await member();
    await throttle("checkout", 8);
    return checkout(u.id, await body(r));
  }, 201);
}
