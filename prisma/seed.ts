import { products } from "../data/products";
import { db } from "../lib/prisma";
import { hash } from "bcryptjs";
async function seed() {
  for (const { id, views, ...p } of products)
    await db.product.upsert({
      where: { slug: id },
      create: { ...p, slug: id, views: [...(views ?? [])] },
      update: {},
    });
  for (const role of ["USER", "ADMIN", "STAFF"] as const) {
    const password = process.env["SEED_" + role + "_PASSWORD"];
    if (!password || password.length < 14)
      throw Error("Set unique SEED passwords of at least 14 characters.");
    const email = role.toLowerCase() + "@electronicals.test";
    await db.user.upsert({
      where: { email },
      create: { email, role, password: await hash(password, 12) },
      update: {},
    });
  }
}
seed().finally(() => db.$disconnect());
