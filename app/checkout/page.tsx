import { member, shoppingBag, bagTotal } from "@/lib/shop";
import { redirect } from "next/navigation";
import { Checkout } from "@/components/commerce";
import { formatPrice } from "@/data/products";
import { ProductImage } from "@/components/product-image";

export default async function Page() {
  const rows = await shoppingBag((await member()).id);
  if (!rows.length || rows.some((row) => !row.product.active))
    redirect("/cart");
  const total = bagTotal(rows);
  return (
    <section className="shell shop-page bag-page">
      <h1>Checkout</h1>
      <div className="checkout-grid">
        <Checkout total={total} />
        <aside className="bag-summary" aria-labelledby="checkout-summary">
          <h2 id="checkout-summary">Order summary</h2>
          <ul className="checkout-items">
            {rows.map(({ id, product, variant, quantity }) => (
              <li key={id}>
                <div className="bag-media">
                  <ProductImage
                    id={product.slug}
                    src={product.image ?? undefined}
                    alt=""
                    sizes="54px"
                  />
                </div>
                <div>
                  {product.name}
                  <small>
                    {quantity} × {variant || formatPrice(product.price)}
                  </small>
                </div>
                <strong>{formatPrice(quantity * product.price)}</strong>
              </li>
            ))}
          </ul>
          <dl>
            <div>
              <dt>Delivery</dt>
              <dd>Included</dd>
            </div>
            <div className="bag-total">
              <dt>Total</dt>
              <dd>{formatPrice(total)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
