import Link from "next/link";
import { Package, PackageCheck, Truck } from "lucide-react";
import { member } from "@/lib/shop";
import { db } from "@/lib/prisma";
import { Status } from "@/components/commerce";
import { formatPrice } from "@/data/products";

const tabs = [
  { key: "pending", label: "To ship", statuses: ["PLACED"], Icon: Package },
  { key: "shipped", label: "In transit", statuses: ["SHIPPED"], Icon: Truck },
  {
    key: "closed",
    label: "Closed",
    statuses: ["DELIVERED", "CANCELLED"],
    Icon: PackageCheck,
  },
];

export default async function Staff({
  searchParams,
}: {
  searchParams: Promise<{ queue?: string; page?: string }>;
}) {
  const user = await member(["ADMIN", "STAFF"]);
  const params = await searchParams;
  const tab = tabs.find((item) => item.key === params.queue) ?? tabs[0];
  const page = Math.max(
    1,
    Math.min(1000, Math.trunc(Number(params.page) || 1)),
  );
  const [counts, orders] = await Promise.all([
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
    db.order.findMany({
      where: { status: { in: tab.statuses } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * 12,
      take: 13,
      include: { items: true },
    }),
  ]);
  const queueLink = (n: number) => "/staff?queue=" + tab.key + "&page=" + n;
  return (
    <section className="shell shop-page ops-page fulfilment">
      <header className="ops-heading">
        <h1>Order fulfilment</h1>
        <p>Pack orders, mark shipments, and confirm deliveries.</p>
        {user.role === "ADMIN" && (
          <div className="ops-actions">
            <Link className="button button-outline" href="/admin">
              Back to admin dashboard
            </Link>
          </div>
        )}
      </header>
      <nav className="fulfilment-tabs" aria-label="Fulfilment queues">
        {tabs.map(({ key, label, statuses, Icon }) => {
          const count = counts
            .filter((row) => statuses.includes(row.status))
            .reduce((sum, row) => sum + row._count._all, 0);
          return (
            <Link
              key={key}
              href={"/staff?queue=" + key}
              aria-current={tab.key === key ? "page" : undefined}
            >
              <Icon size={21} aria-hidden="true" />
              <span>{label}</span>
              <strong>{count}</strong>
            </Link>
          );
        })}
      </nav>
      <div className="fulfilment-list">
        {orders.slice(0, 12).map((order) => (
          <article className="ops-panel fulfilment-order" key={order.id}>
            <header>
              <h2>Order #{order.id.slice(-8).toUpperCase()}</h2>
              <span>{order.status.toLowerCase()}</span>
            </header>
            <div className="fulfilment-details">
              <div>
                <h3>Delivery details</h3>
                <p>{order.recipient}</p>
                <p className="delivery-address">{order.address}</p>
              </div>
              <div>
                <h3>Items</h3>
                <ul>
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} × {item.name}
                      {item.variant && " · " + item.variant}
                    </li>
                  ))}
                </ul>
                <strong>{formatPrice(order.total)}</strong>
              </div>
            </div>
            <Status id={order.id} status={order.status} />
          </article>
        ))}
        {!orders.length && (
          <div className="ops-panel fulfilment-empty">
            No orders in this queue.
          </div>
        )}
      </div>
      {(page > 1 || orders.length > 12) && (
        <nav className="ops-actions" aria-label="Order pages">
          {page > 1 && (
            <Link className="button button-outline" href={queueLink(page - 1)}>
              Previous page
            </Link>
          )}
          {orders.length > 12 && (
            <Link className="button button-outline" href={queueLink(page + 1)}>
              Next page
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
