import Link from "next/link";
import { member } from "@/lib/shop";
import { db } from "@/lib/prisma";
import { logoutAction } from "@/app/shop-actions";
import { AuthenticatorForm } from "@/components/account-form";
import { formatPrice } from "@/data/products";
export default async function Dashboard() {
  const u = await member();
  const user = await db.user.findUniqueOrThrow({
    where: { id: u.id },
    select: { totp: true, password: true },
  });
  const orders = await db.order.findMany({
    where: { userId: u.id },
    orderBy: { createdAt: "desc" },
    include: { items: true },
  });
  return (
    <section className="shell shop-page">
      <h1>Your account</h1>
      <p>{u.email}</p>
      <div className="shop-tools">
        <Link href="/cart">Shopping bag</Link>
        {u.role === "ADMIN" && <Link href="/admin">Manage inventory</Link>}
        {u.role !== "USER" && <Link href="/staff">Fulfil orders</Link>}
        <form action={logoutAction}>
          <button>Sign out</button>
        </form>
      </div>
      <h2>Orders</h2>
      {orders.length ? (
        orders.map((o) => (
          <article key={o.id} className="shop-panel">
            <h3>Order {o.id.slice(-8).toUpperCase()}</h3>
            <p>
              {o.status} · {o.createdAt.toLocaleDateString("en-GB")} · Cash on
              delivery
            </p>
            {o.items.map((i) => (
              <p key={i.id}>
                {i.quantity} × {i.name} {i.variant} · {formatPrice(i.price)}
              </p>
            ))}
            <strong>{formatPrice(o.total)}</strong>
            <p>
              {o.recipient} · {o.address.split("\n").join(", ")}
            </p>
          </article>
        ))
      ) : (
        <p>Your orders will appear here after checkout.</p>
      )}
      {user.password &&
        (user.totp ? <p>Authenticator enabled</p> : <AuthenticatorForm />)}
    </section>
  );
}
