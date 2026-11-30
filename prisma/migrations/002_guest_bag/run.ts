import { db } from "../../../lib/prisma";

async function migrate() {
  await db.$runCommandRaw({
    createIndexes: "GuestBagItem",
    indexes: [
      {
        key: { bagId: 1, productId: 1, variant: 1 },
        name: "GuestBagItem_bagId_productId_variant_key",
        unique: true,
      },
      {
        key: { expiresAt: 1 },
        name: "guest_bag_expiry",
        expireAfterSeconds: 0,
      },
    ],
  });
}

migrate().finally(() => db.$disconnect());
