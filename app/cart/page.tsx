import { auth } from "@/auth";
import { bagTotal, shoppingBag } from "@/lib/shop";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Truck } from "lucide-react";
import { formatPrice } from "@/data/products";
import { finishes } from "@/data/finishes";
import { ProductImage } from "@/components/product-image";
import { BagQuantity } from "@/components/bag-quantity";

export default async function Cart() {
  const user = (await auth())?.user;
  const rows = await shoppingBag(user?.id);
  const items = rows.reduce((sum, row) => sum + row.quantity, 0);
  const unavailable = rows.some((row) => !row.product.active);
  return (
    <section className="shell shop-page bag-page">
      <h1>Your shopping bag</h1>
      {!rows.length ? (
        <div className="bag-empty">
          <ShoppingBag size={40} strokeWidth={1.4} aria-hidden="true" />
          <h2>Your bag is empty</h2>
          <Link href="/products" className="button button-primary">
            Browse devices <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="bag-layout">
          <ul className="bag-items" aria-label="Items in your bag">
            {rows.map(({ id, product, quantity, variant, guest }) => {
              const finish = variant.split(" · ").at(-1) ?? "";
              const image =
                finishes[product.slug]?.[finish] ?? product.image ?? undefined;
              return (
                <li key={id} className="bag-line">
                  <div className="bag-media">
                    <ProductImage
                      id={product.slug}
                      src={image}
                      alt={product.name}
                      sizes="120px"
                    />
                  </div>
                  <div className="bag-device">
                    <h2>
                      {product.active ? (
                        <Link href={"/products/" + product.slug}>
                          {product.name}
                        </Link>
                      ) : (
                        product.name
                      )}
                    </h2>
                    {variant && <p>{variant}</p>}
                    <p>
                      {product.active
                        ? formatPrice(product.price) + " each"
                        : "Unavailable. Remove it to continue."}
                    </p>
                    <BagQuantity
                      slug={product.slug}
                      {...{ variant, quantity, guest }}
                      active={product.active}
                    />
                  </div>
                  <strong className="bag-line-total">
                    {formatPrice(product.price * quantity)}
                  </strong>
                </li>
              );
            })}
          </ul>
          <aside className="bag-summary" aria-labelledby="bag-summary-heading">
            <h2 id="bag-summary-heading">Order summary</h2>
            <dl>
              <div>
                <dt>
                  Subtotal · {items} {items === 1 ? "item" : "items"}
                </dt>
                <dd>{formatPrice(bagTotal(rows))}</dd>
              </div>
              <div>
                <dt>
                  <Truck size={17} aria-hidden="true" /> Delivery
                </dt>
                <dd>Included</dd>
              </div>
              <div className="bag-total">
                <dt>Total</dt>
                <dd>{formatPrice(bagTotal(rows))}</dd>
              </div>
            </dl>
            {unavailable ? (
              <p>Remove unavailable items to check out.</p>
            ) : (
              <Link
                href="/checkout"
                prefetch={false}
                className="button button-primary"
              >
                Continue to checkout <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
            {!user && (
              <p>
                Sign in or create an account at checkout. Your bag will be here
                when you return.
              </p>
            )}
            <Link href="/products" className="text-link">
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
