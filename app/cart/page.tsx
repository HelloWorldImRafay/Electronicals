import { member, cart } from "@/lib/shop";
import Link from "next/link";
import { updateQuantity, removeLine } from "@/app/shop-actions";
import { formatPrice } from "@/data/products";
export default async function Cart() {
  const rows = await cart((await member()).id);
  return (
    <section className="shell shop-page">
      <h1>Your bag</h1>
      {rows.map((r) => (
        <article key={r.id} className="shop-line">
          <div>
            <h2>{r.product.name}</h2>
            <p>{r.variant}</p>
            <p>
              {r.product.active
                ? formatPrice(r.product.price)
                : "Unavailable — remove to check out"}
            </p>
          </div>
          <form className="shop-tools" action={updateQuantity}>
            <input name="slug" type="hidden" value={r.product.slug} />
            <input type="hidden" name="variant" value={r.variant} />
            <label>
              Quantity{" "}
              <input
                name="quantity"
                type="number"
                min="1"
                max="10"
                required
                defaultValue={r.quantity}
              />
            </label>
            <button>Update</button>
            <button formNoValidate formAction={removeLine}>
              Remove
            </button>
          </form>
        </article>
      ))}
      {rows.length ? (
        <>
          <h2>
            Total{" "}
            {formatPrice(
              rows.reduce((s, r) => s + r.product.price * r.quantity, 0),
            )}
          </h2>
          <Link className="button button-primary" href="/checkout">
            Continue to checkout
          </Link>
        </>
      ) : (
        <p>
          Your bag is empty. <Link href="/products">Browse devices</Link>
        </p>
      )}
    </section>
  );
}
