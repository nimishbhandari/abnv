import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";
import { env } from "./env.ts";

let client: PrismaClient | undefined;

/** One Prisma client per process (and per warm serverless instance). */
export function db(): PrismaClient {
  if (!client) {
    const adapter = new PrismaPg({ connectionString: env.databaseUrl, max: env.databasePoolMax });
    client = new PrismaClient({ adapter });
  }
  return client;
}

export type Db = PrismaClient;
export type Tx = Parameters<Parameters<PrismaClient["$transaction"]>[0]>[0];
