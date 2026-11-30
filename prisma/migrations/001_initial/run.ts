import { db } from "../../../lib/prisma";
async function migrate() {
  await db.$runCommandRaw({
    createIndexes: "RateBucket",
    indexes: [
      { key: { expiresAt: 1 }, name: "rate_expiry", expireAfterSeconds: 0 },
    ],
  });
  await db.$runCommandRaw({
    createIndexes: "User",
    indexes: [
      {
        key: { googleId: 1 },
        name: "google_subject",
        unique: true,
        partialFilterExpression: { googleId: { $type: "string" } },
      },
    ],
  });
}
migrate().finally(() => db.$disconnect());
