import { z } from "zod";
import { best, endpoint, throttle } from "@/lib/shop";
export function GET(r: Request) {
  return endpoint(async () => {
    await throttle("rankings", 90);
    return best(
      z
        .enum(["week", "month", "year"])
        .parse(new URL(r.url).searchParams.get("period") ?? "week"),
    );
  });
}
