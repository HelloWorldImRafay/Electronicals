import Link from "next/link";
import {
  ArrowUpRight,
  Boxes,
  ShoppingBag,
  UsersRound,
  Wallet,
} from "lucide-react";
import { member } from "@/lib/shop";
import { adminOverview } from "@/lib/admin-overview";
import { Inventory } from "@/components/commerce";
import { categories, formatPrice } from "@/data/products";

export default async function Admin() {
  await member(["ADMIN"]);
  const { products, customers, activeOrders, days, totalValue } =
    await adminOverview();
  const maxSales = Math.max(1, ...days.map((day) => day.total));
  const metrics = [
    {
      label: "Active products",
      value: products.length,
      Icon: Boxes,
      tone: "blue",
    },
    {
      label: "Open orders",
      value: activeOrders,
      Icon: ShoppingBag,
      tone: "violet",
    },
    { label: "Customers", value: customers, Icon: UsersRound, tone: "orange" },
    {
      label: "Total order value",
      value: formatPrice(totalValue),
      Icon: Wallet,
      tone: "green",
    },
  ];
  return (
    <section className="shell shop-page ops-page">
      <header className="ops-heading">
        <h1>Admin dashboard</h1>
        <p>Track sales, manage products, and open the fulfilment queue.</p>
        <div className="ops-actions">
          <a className="button button-primary" href="#inventory">
            Manage inventory
          </a>
          <Link className="button button-outline" href="/staff">
            Open fulfilment <ArrowUpRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </header>
      <dl className="ops-metrics">
        {metrics.map(({ label, value, Icon, tone }) => (
          <div className="ops-metric" data-tone={tone} key={label}>
            <Icon size={22} aria-hidden="true" />
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="ops-charts">
        <section className="ops-panel" aria-labelledby="sales-chart">
          <h2 id="sales-chart">Order value this week</h2>
          <p>Last seven days in Pakistan time, excluding cancelled orders.</p>
          <ol className="ops-bars">
            {days.map(({ label, total }) => (
              <li key={label} aria-label={label + ": " + formatPrice(total)}>
                <span className="ops-bar-track" aria-hidden="true">
                  <span style={{ height: (total / maxSales) * 100 + "%" }} />
                </span>
                <span>{label}</span>
                <small>{formatPrice(total)}</small>
              </li>
            ))}
          </ol>
        </section>
        <section className="ops-panel" aria-labelledby="inventory-chart">
          <h2 id="inventory-chart">Products by category</h2>
          <p>{products.length} active listings</p>
          <ul className="category-chart">
            {categories.map((category) => {
              const count = products.filter(
                (product) => product.category === category.id,
              ).length;
              return (
                <li key={category.id}>
                  <div>
                    <span>{category.label}</span>
                    <strong>{count}</strong>
                  </div>
                  <span className="category-track" aria-hidden="true">
                    <span
                      style={{
                        width:
                          (count / Math.max(products.length, 1)) * 100 + "%",
                      }}
                    />
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      <section className="ops-panel ops-inventory" id="inventory">
        <h2>Inventory</h2>
        <Inventory items={products} />
      </section>
    </section>
  );
}
