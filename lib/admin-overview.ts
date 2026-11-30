import { catalogue } from "./shop";
import { db } from "./prisma";

const dayLength = 86_400_000;
const pakistanOffset = 5 * 3_600_000;
const weekday = new Intl.DateTimeFormat("en-PK", {
  weekday: "short",
  timeZone: "UTC",
});

export async function adminOverview() {
  const today =
    Math.floor((Date.now() + pakistanOffset) / dayLength) * dayLength;
  const firstDay = today - 6 * dayLength;
  const validSales = { status: { in: ["PLACED", "SHIPPED", "DELIVERED"] } };
  const [products, statuses, sales, customers, recentOrders] =
    await Promise.all([
      catalogue(),
      db.order.groupBy({ by: ["status"], _count: { _all: true } }),
      db.order.aggregate({ where: validSales, _sum: { total: true } }),
      db.user.count({ where: { role: "USER" } }),
      db.order.findMany({
        where: {
          ...validSales,
          createdAt: { gte: new Date(firstDay - pakistanOffset) },
        },
        select: { createdAt: true, total: true },
      }),
    ]);
  const days = Array.from({ length: 7 }, (_, i) => ({
    label: weekday.format(firstDay + i * dayLength),
    total: 0,
  }));
  for (const order of recentOrders) {
    const day =
      days[
        Math.floor(
          (order.createdAt.getTime() + pakistanOffset - firstDay) / dayLength,
        )
      ];
    if (day) day.total += order.total;
  }
  const activeOrders = statuses
    .filter((row) => row.status === "PLACED" || row.status === "SHIPPED")
    .reduce((sum, row) => sum + row._count._all, 0);
  return {
    products,
    customers,
    activeOrders,
    days,
    totalValue: sales._sum.total ?? 0,
  };
}
