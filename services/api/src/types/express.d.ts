import type { Company, Membership } from "../generated/prisma/client.ts";

declare global {
  namespace Express {
    interface Request {
      /** The store this request is for (single seller today, picked by x-company later). */
      company: Company;
      /** Set when a valid bearer token was sent. */
      userId?: string;
      /** Set by requireMember on admin routes. */
      membership?: Membership;
    }
  }
}

export {};
