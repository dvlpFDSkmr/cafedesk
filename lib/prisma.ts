// One shared database connection for all API files
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// adapter helps us to connect to the DB
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// keep one copy, so saving a file does not open a new connection every time
const saved = globalThis as unknown as { prisma?: PrismaClient };

// if copy of connection exists in saved, use that, else create a new connection
export const prisma = saved.prisma ?? new PrismaClient({ adapter });
saved.prisma = prisma;