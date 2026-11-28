import jwt from "jsonwebtoken";
import { env } from "../env.ts";

interface TokenPayload {
  sub: string;
}

const TOKEN_TTL = "30d";

export function signToken(userId: string): string {
  return jwt.sign({ sub: userId } satisfies TokenPayload, env.jwtSecret, { expiresIn: TOKEN_TTL });
}

/** Returns the user id inside a valid token, or null. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.jwtSecret) as TokenPayload;
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}
