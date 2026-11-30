import type { Product } from "@/data/products";
export function choices(spec?: string) {
  if (!spec) return [];
  const options = spec.includes(" / ")
    ? spec.split(" / ")
    : spec.includes("–2 TB SSD")
      ? [
          ...(spec.startsWith("256") ? ["256 GB"] : []),
          "512 GB",
          "1 TB",
          "2 TB",
        ]
      : spec === "128 GB–1 TB"
        ? ["128 GB", "256 GB", "512 GB", "1 TB"]
        : [];
  return options.map((v) => (/^\d+$/.test(v) ? v + " GB" : v));
}
export function configuration(
  product: Product,
  options: Record<string, string>,
  finishes: readonly string[],
) {
  const result: string[] = [];
  for (const k of ["chip", "memory", "storage", "finish"] as const) {
    const list = k === "finish" ? finishes : choices(product.specs[k]);
    const value = options[k] ?? list[0];
    if (value && !list.includes(value)) return null;
    if (value) result.push(value);
  }
  return result.join(" · ");
}
