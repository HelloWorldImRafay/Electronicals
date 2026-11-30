"use client";
import { useRouter } from "next/navigation";
import { useComparison } from "./compare-state";
import { ProductImage } from "./product-image";
import type { Product } from "@/data/products";
export function PairSuggestion({
  device,
  items,
}: {
  device: Product;
  items: Product[];
}) {
  const { pair } = useComparison();
  const router = useRouter();
  const rival = items
    .filter((p) => p.category === device.category && p.id !== device.id)
    .sort(
      (a, b) =>
        Math.abs(a.price - device.price) - Math.abs(b.price - device.price),
    )[0];
  if (!rival) return null;
  return (
    <aside className="shop-line compare-suggestion">
      <div className="suggestion-device">
        <ProductImage id={rival.id} src={rival.image} alt="" sizes="84px" />
        <div>
          <h2>Compare with {rival.name}</h2>
          <p>Closest price among other devices in this category.</p>
        </div>
      </div>
      <button
        className="button button-outline"
        onClick={() => {
          pair(device.id, rival.id);
          router.push("/compare");
        }}
      >
        Compare both
      </button>
    </aside>
  );
}
