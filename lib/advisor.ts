import { z } from "zod";
import {
  categories,
  formatPrice,
  type Product,
  type SpecKey,
} from "@/data/products";

export const advisorRequest = z
  .object({
    question: z.string().trim().max(400).optional(),
    category: z
      .enum(["any", ...categories.map((category) => category.id)])
      .default("any"),
    budget: z.number().int().positive().max(5_000_000).optional(),
  })
  .refine(
    (input) =>
      input.category !== "any" ||
      !!input.budget ||
      (input.question?.length ?? 0) >= 5,
    {
      message: "Enter a question, category, or budget.",
    },
  );

const categoryHints = {
  phones: /\b(?:smartphones?|phones?|mobiles?|iphone(?:s)?)\b/i,
  laptops: /\b(?:laptops?|notebooks?|macbooks?|galaxy books?)\b/i,
  audio: /\b(?:earbuds?|headphones?|earphones?|airpods?|headsets?)\b/i,
  tablets: /\b(?:tablets?|ipads?)\b/i,
  wearables:
    /\b(?:smart ?watch(?:es)?|watch(?:es)?|fitness bands?|wearables?)\b/i,
};
const priorities: { filter: RegExp; fields: SpecKey[] }[] = [
  { filter: /camera|photo|video recording/i, fields: ["camera"] },
  { filter: /battery|charge|runtime/i, fields: ["battery", "charging"] },
  {
    filter: /gaming|performance|editing|programming|student work/i,
    fields: ["chip", "memory", "display"],
  },
  { filter: /noise|commut|travel/i, fields: ["noise", "weight"] },
  { filter: /drawing|stylus|note.taking/i, fields: ["pencil", "display"] },
];

export function shortlist(
  products: Product[],
  input: z.infer<typeof advisorRequest>,
) {
  const question = input.question ?? "";
  const category =
    input.category === "any"
      ? categories.find(({ id }) => categoryHints[id].test(question))?.id
      : input.category;
  const budgetHint = question.match(
    /(?:under|up to|below|budget(?: of)?|max(?:imum)?)\s*(?:rs\.?\s*|pkr\s*)?([\d,]+(?:\.\d+)?)\s*(k|lakh)?\b/i,
  );
  const inferredBudget = budgetHint
    ? Number(budgetHint[1].replaceAll(",", "")) *
      (budgetHint[2]?.toLowerCase() === "lakh"
        ? 100_000
        : budgetHint[2]?.toLowerCase() === "k"
          ? 1_000
          : 1)
    : undefined;
  const budget = input.budget ?? inferredBudget;
  const words = new Set(
    question
      .toLowerCase()
      .match(/[a-z]{3,}/g)
      ?.filter(
        (word) =>
          ![
            "need",
            "want",
            "with",
            "under",
            "below",
            "budget",
            "recommend",
            "good",
            "for",
            "the",
            "and",
          ].includes(word),
      ) ?? [],
  );
  const fields = priorities
    .filter(({ filter }) => filter.test(question))
    .flatMap(({ fields }) => fields);
  const candidates = products
    .filter(
      (p) =>
        (!category || p.category === category) &&
        (budget === undefined || p.price <= budget),
    )
    .map((product) => {
      const searchable = [
        product.name,
        product.brand,
        product.description,
        ...Object.values(product.specs),
      ]
        .join(" ")
        .toLowerCase();
      const score =
        [...words].reduce(
          (sum, word) => sum + (searchable.includes(word) ? 1 : 0),
          0,
        ) + fields.filter((key) => product.specs[key]).length;
      return { product, score };
    })
    .sort((a, b) => b.score - a.score || a.product.price - b.product.price)
    .map(({ product }) => product);
  return { candidates, budget, fields };
}

export function catalogueReason(
  product: Product,
  budget: number | undefined,
  fields: SpecKey[],
) {
  const useful = fields.find((key) => product.specs[key]);
  const spec = useful ? product.specs[useful] : undefined;
  const opening =
    budget === undefined
      ? `Listed at ${formatPrice(product.price)}.`
      : `At ${formatPrice(product.price)}, it fits your ${formatPrice(budget)} budget.`;
  return (
    opening +
    " " +
    (spec ? `A relevant listed spec is ${spec}.` : product.description)
  );
}
