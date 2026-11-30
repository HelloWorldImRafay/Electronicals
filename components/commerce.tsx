"use client";
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ProductImage } from "./product-image";
import { ArrowUpRight, BarChart3 } from "lucide-react";
import { ViewTransition, startTransition } from "react";
import { useRouter } from "next/navigation";
import { formatPrice, categories, brands, type Product } from "@/data/products";
export async function send(url: string, method: string, data: unknown) {
  const r = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const result = await r.json();
  if (!r.ok) throw Error(result.error ?? "Request failed");
  return result;
}
function message(e: unknown) {
  return e instanceof Error ? e.message : "Please try again.";
}
export function Checkout({ total }: { total: number }) {
  const [busy, setBusy] = useState(false),
    [error, fail] = useState("");
  const router = useRouter();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const o = await send("/api/orders", "POST", {
        ...Object.fromEntries(f),
        expectedTotal: total,
      });
      router.replace("/dashboard?order=" + o.id);
      router.refresh();
    } catch (e) {
      fail(message(e));
      setBusy(false);
    }
  }
  return (
    <form className="shop-form" onSubmit={submit}>
      <h2>Delivery in Pakistan</h2>
      {[
        ["recipient", "Full name", "name"],
        ["phone", "Mobile number", "tel"],
        ["street", "Street address", "street-address"],
        ["city", "City", "address-level2"],
        ["postal", "Postal code", "postal-code"],
      ].map(([name, label, ac]) => (
        <label key={name}>
          {label}
          <input
            required
            name={name}
            autoComplete={ac}
            pattern={
              name === "postal"
                ? "[0-9]{5}"
                : name === "phone"
                  ? "(0|\\+92)3[0-9]{9}"
                  : undefined
            }
          />
        </label>
      ))}
      <h3>Cash on delivery</h3>
      <p>Pay the order total when your devices arrive. Delivery is included.</p>
      <button disabled={busy} className="button button-primary">
        {busy ? "Placing order…" : "Place order"}
      </button>
      <p role="alert">{error}</p>
    </form>
  );
}
export function Status({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [error, fail] = useState("");
  return (
    <div className="shop-tools">
      {(status === "PLACED"
        ? ["SHIPPED", "CANCELLED"]
        : status === "SHIPPED"
          ? ["DELIVERED"]
          : []
      ).map((next) => (
        <button
          key={next}
          onClick={async () => {
            try {
              await send("/api/orders/" + id, "PATCH", { status: next });
              router.refresh();
            } catch (e) {
              fail(message(e));
            }
          }}
        >
          {next.toLowerCase()}
        </button>
      ))}
      <span role="alert">{error}</span>
    </div>
  );
}
export function Advisor() {
  const [answer, set] = useState<{
      reason: string;
      name: string;
      slug: string;
    }>(),
    [error, fail] = useState(""),
    [busy, pending] = useState(false);
  return (
    <form
      className="shop-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const question = new FormData(e.currentTarget).get("question");
        pending(true);
        fail("");
        try {
          set(await send("/api/advisor", "POST", { question }));
        } catch (e) {
          fail(message(e));
        } finally {
          pending(false);
        }
      }}
    >
      <h2>Ask the device advisor</h2>
      <label>
        What do you need?
        <input
          required
          minLength={5}
          maxLength={400}
          name="question"
          placeholder="A phone under Rs. 200,000 for photography"
        />
      </label>
      <button disabled={busy} className="button button-outline">
        {busy ? "Finding a match…" : "Find a match"}
      </button>
      {answer && (
        <p>
          <Link href={"/products/" + answer.slug}>{answer.name}</Link> ·{" "}
          {answer.reason}
        </p>
      )}
      <span role="status">{error}</span>
    </form>
  );
}
export function Inventory({ items }: { items: Product[] }) {
  const [id, select] = useState(""),
    [msg, set] = useState(""),
    [busy, pending] = useState(false);
  const p = items.find((p) => p.id === id);
  const router = useRouter();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    pending(true);
    set("");
    try {
      const photo = f.get("photo") as File;
      let image = p?.image;
      if (photo.size) {
        const r = await fetch("/api/upload", {
          method: "POST",
          body: photo,
          headers: { "Content-Type": photo.type },
        });
        const j = await r.json();
        if (!r.ok) throw Error(j.error);
        image = j.url;
      }
      const data = {
        name: f.get("name"),
        brand: f.get("brand"),
        category: f.get("category"),
        price: f.get("price"),
        description: f.get("description"),
        source: f.get("source"),
        specs: JSON.parse(String(f.get("specs"))),
        image,
      };
      if (!p && !image) throw Error("Choose a product photo.");
      await send(
        p ? "/api/products/" + p.id : "/api/products",
        p ? "PATCH" : "POST",
        p ? data : { ...data, slug: f.get("slug") },
      );
      set("Product saved.");
      router.refresh();
    } catch (e) {
      set(message(e));
    } finally {
      pending(false);
    }
  }
  return (
    <>
      <label className="shop-form">
        Device
        <select
          value={id}
          onChange={(e) => {
            select(e.target.value);
            set("");
          }}
        >
          <option value="">New device</option>
          {items.map((i) => (
            <option value={i.id} key={i.id}>
              {i.name}
            </option>
          ))}
        </select>
      </label>
      <form key={id} className="shop-form" onSubmit={submit}>
        {!p && (
          <label>
            Product URL slug
            <input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" />
          </label>
        )}
        <label>
          Name
          <input name="name" required defaultValue={p?.name} />
        </label>
        <label>
          Brand
          <select name="brand" defaultValue={p?.brand}>
            {brands.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select name="category" defaultValue={p?.category}>
            {categories.map((c) => (
              <option value={c.id} key={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Price in PKR
          <input
            type="number"
            name="price"
            min="1"
            required
            defaultValue={p?.price}
          />
        </label>
        <label>
          Description
          <textarea name="description" required defaultValue={p?.description} />
        </label>
        <label>
          Manufacturer link
          <input
            name="source"
            type="url"
            required
            defaultValue={
              p?.source &&
              (p.source.startsWith("https:")
                ? p.source
                : "https://support.apple.com/en-us/" + p.source)
            }
          />
        </label>
        <label>
          Specifications (JSON)
          <textarea
            required
            name="specs"
            defaultValue={JSON.stringify(
              p?.specs ?? { display: "", chip: "" },
              null,
              2,
            )}
          />
        </label>
        <label>
          Product photograph
          <input
            type="file"
            name="photo"
            accept="image/png,image/webp,image/jpeg"
          />
        </label>
        <button className="button button-primary" disabled={busy}>
          Save device
        </button>
        {p && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              if (!confirm("Remove " + p.name + " from the catalogue?")) return;
              try {
                await send("/api/products/" + p.id, "DELETE", {});
                select("");
                set("Device removed.");
                router.refresh();
              } catch (e) {
                set(message(e));
              }
            }}
          >
            Remove device
          </button>
        )}
        <output>{msg}</output>
      </form>
    </>
  );
}

const rankingPeriods = {
  week: "This week",
  month: "This month",
  year: "This year",
} as const;
type RankingPeriod = keyof typeof rankingPeriods;

export function Ranking({
  initial,
}: {
  initial: (Product & { units: number })[];
}) {
  const [period, setPeriod] = useState<RankingPeriod>("week");
  const [list, setList] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function load(next: RankingPeriod) {
    if (next === period) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/bestsellers?period=" + next);
      if (!response.ok) throw Error("Could not load best sellers. Try again.");
      const products = await response.json();
      startTransition(() => {
        setList(products);
        setPeriod(next);
      });
    } catch (error) {
      setError(message(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="shell rankings" aria-labelledby="rankings-title">
      <div className="ranking-surface">
        <div className="ranking-heading">
          <h2 id="rankings-title">Best sellers</h2>
          <div
            className="ranking-switch"
            role="group"
            aria-label="Sales period"
          >
            {(Object.keys(rankingPeriods) as RankingPeriod[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={period === key}
                disabled={busy}
                onClick={() => load(key)}
              >
                {rankingPeriods[key]}
              </button>
            ))}
          </div>
        </div>
        <ViewTransition key={period} enter="card-in" exit="card-out">
          {list.length ? (
            <ol className="ranking-list">
              {list.map((product, index) => (
                <li key={product.id} data-category={product.category}>
                  <Link className="rank-tile" href={"/products/" + product.id}>
                    <div className="rank-art">
                      <span
                        className="rank-number"
                        aria-label={"Rank " + (index + 1)}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <ProductImage
                        id={product.id}
                        src={product.image}
                        sizes="(max-width:720px) 60vw, 330px"
                        alt=""
                      />
                    </div>
                    <div className="rank-copy">
                      <div>
                        <h3>{product.name}</h3>
                        <p>
                          {formatPrice(product.price)} � {product.units} sold
                        </p>
                      </div>
                      <ArrowUpRight size={19} aria-hidden="true" />
                    </div>
                  </Link>
                </li>
              ))}
            </ol>
          ) : (
            <div className="ranking-empty">
              <BarChart3 size={37} strokeWidth={1.5} aria-hidden="true" />
              <div>
                <h3>Sales so far</h3>
                <p>
                  No orders recorded {rankingPeriods[period].toLowerCase()}.
                  Rankings update as orders are placed.
                </p>
              </div>
              <Link className="button button-outline" href="/products">
                Browse devices
              </Link>
            </div>
          )}
        </ViewTransition>
        <p role="status" className={error ? "ranking-error" : "sr-only"}>
          {error ||
            (busy
              ? "Updating rankings�"
              : rankingPeriods[period] +
                ": " +
                list.length +
                " ranked devices")}
        </p>
      </div>
    </section>
  );
}
