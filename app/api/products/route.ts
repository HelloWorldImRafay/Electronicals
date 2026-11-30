import { db } from "@/lib/prisma";
import {
  body,
  catalogue,
  endpoint,
  member,
  present,
  productInput,
  throttle,
} from "@/lib/shop";
export function GET(r: Request) {
  return endpoint(async () => {
    await throttle("catalogue", 120);
    const url = new URL(r.url);
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const cat = url.searchParams.get("category");
    return (await catalogue()).filter(
      (p) => (!cat || cat === p.category) && p.name.toLowerCase().includes(q),
    );
  });
}
export function POST(r: Request) {
  return endpoint(async () => {
    await member(["ADMIN"]);
    await throttle("inventory", 30);
    const data = productInput.parse(await body(r));
    return present(await db.product.create({ data: { ...data, views: [] } }));
  }, 201);
}
