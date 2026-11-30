import { member, catalogue } from "@/lib/shop";
import { Inventory } from "@/components/commerce";
export default async function Admin() {
  await member(["ADMIN"]);
  return (
    <section className="shell shop-page">
      <h1>Inventory</h1>
      <Inventory items={await catalogue()} />
    </section>
  );
}
