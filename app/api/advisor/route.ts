import { gateway, generateObject } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { body, catalogue, endpoint, member, throttle } from "@/lib/shop";
import { Problem, limit } from "@/lib/security";
export function POST(r: Request) {
  return endpoint(async () => {
    const u = await member();
    await throttle("advisor", 8);
    await limit("advisor-account", u.id, 4);
    const { question } = z
      .object({ question: z.string().trim().min(5).max(400) })
      .parse(await body(r));
    if (!process.env.OPENAI_API_KEY && !process.env.VERCEL && !process.env.VERCEL_OIDC_TOKEN)
      throw new Problem(503, "The shopping advisor has not been configured.");
    const items = await catalogue();
    const { object } = await generateObject({
      model: process.env.OPENAI_API_KEY ? openai("gpt-4o-mini") : gateway("openai/gpt-4o-mini"),
      schema: z.object({ slug: z.string(), reason: z.string().max(450) }),
      system:
        "Recommend one listed device for the shopper. Base your brief explanation only on the supplied catalogue.",
      prompt: JSON.stringify({
        question,
        catalogue: items.map(({ id, name, price, specs }) => ({
          id,
          name,
          price,
          specs,
        })),
      }),
      maxOutputTokens: 250,
    });
    const product = items.find((p) => p.id === object.slug);
    if (!product) throw new Problem(422, "Try a more specific request.");
    return { slug: product.id, name: product.name, reason: object.reason };
  });
}
