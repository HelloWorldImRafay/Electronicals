import { member } from "@/lib/shop";
import { db } from "@/lib/prisma";
import { Status } from "@/components/commerce";
import { formatPrice } from "@/data/products";
export default async function Staff() {
  await member(["ADMIN", "STAFF"]);
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
  return (
    <section className="shell shop-page">
      <h1>Fulfilment</h1>
      {orders.map((o) => (
        <article className="shop-panel" key={o.id}>
          <h2>Order {o.id.slice(-8)}</h2>
          <p>
            {o.recipient} · {o.address}
          </p>
          {o.items.map((i) => (
            <p key={i.id}>
              {i.quantity} × {i.name} {i.variant}
            </p>
          ))}
          <p>
            {formatPrice(o.total)} · {o.status}
          </p>
          <Status id={o.id} status={o.status} />
        </article>
      ))}
      {!orders.length && <p>No orders to fulfil yet.</p>}
    </section>
  );
}
