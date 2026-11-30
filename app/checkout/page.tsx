import { member, cart } from "@/lib/shop";
import { redirect } from "next/navigation";
import { Checkout } from "@/components/commerce";
import { formatPrice } from "@/data/products";
export default async function Page() {
  const rows = await cart((await member()).id);
  if (!rows.length || rows.some((r) => !r.product.active)) redirect("/cart");
  return (
    <section className="shell shop-page">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <Checkout total={rows.reduce((s,r)=>s+r.quantity*r.product.price,0)}/>
        <aside className="shop-panel">
          <h2>Order summary</h2>
          {rows.map((r) => (
            <p key={r.id}>
              {r.quantity} × {r.product.name} {r.variant} ·{" "}
              {formatPrice(r.quantity * r.product.price)}
            </p>
          ))}
          <p>Delivery included</p>
          <strong>
            Total{" "}
            {formatPrice(
              rows.reduce((s, r) => s + r.quantity * r.product.price, 0),
            )}
          </strong>
        </aside>
      </div>
    </section>
  );
}
