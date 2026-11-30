import { body, cart, changeCart, endpoint, member, throttle } from "@/lib/shop";
export function GET() {
  return endpoint(async () => {
    const u = await member();
    await throttle("cart-read", 90);
    return cart(u.id);
  });
}
export function PUT(r: Request) {
  return endpoint(async () => {
    const u = await member();
    await throttle("cart-write", 45);
    await changeCart(u.id, await body(r));
  });
}
