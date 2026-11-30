import { put } from "@vercel/blob";
import { endpoint, member, throttle } from "@/lib/shop";
import { Problem } from "@/lib/security";
import sharp from "sharp";
export function POST(r: Request) {
  return endpoint(async () => {
    await member(["ADMIN"]);
    await throttle("upload", 8);
    if (r.headers.get("origin") !== new URL(r.url).origin)
      throw new Problem(403, "Origin denied.");
    if (
      !r.body ||
      !["image/png", "image/jpeg", "image/webp"].includes(
        r.headers.get("content-type") ?? "",
      )
    )
      throw new Problem(415, "Choose a PNG, JPEG or WebP image.");
    const reader = r.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 3000000) {
        await reader.cancel();
        throw new Problem(413, "Maximum image size is 3 MB.");
      }
      chunks.push(value);
    }
    const input = sharp(Buffer.concat(chunks), { limitInputPixels: 16000000 });
    const meta = await input.metadata().catch(() => null);
    if (!meta || !["png", "jpeg", "webp"].includes(meta.format ?? ""))
      throw new Problem(400, "Invalid image.");
    const image = await input
      .resize({ width: 1600, withoutEnlargement: true })
      .webp()
      .toBuffer();
    return {
      url: (
        await put("products/" + crypto.randomUUID() + ".webp", image, {
          access: "public",
          contentType: "image/webp",
        })
      ).url,
    };
  }, 201);
}
