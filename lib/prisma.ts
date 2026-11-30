import { PrismaClient } from "@prisma/client";
const shared = globalThis as unknown as { database?: PrismaClient };
export const db = (shared.database ??= new PrismaClient());
