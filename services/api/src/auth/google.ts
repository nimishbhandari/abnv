import { OAuth2Client } from "google-auth-library";
import { env } from "../env.ts";
import { HttpError, unauthorized } from "../lib/http-error.ts";

export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
}

let client: OAuth2Client | undefined;

/** Verifies a Google Identity Services ID token (the "credential" from the sign-in button). */
export async function verifyGoogleCredential(credential: string): Promise<GoogleProfile> {
  const audience = env.googleClientId;
  if (!audience) throw new HttpError(503, "Google sign-in is not set up yet.");
  client ??= new OAuth2Client(audience);

  const ticket = await client.verifyIdToken({ idToken: credential, audience }).catch(() => null);
  const payload = ticket?.getPayload();
  if (!payload?.sub || !payload.email || !payload.email_verified) {
    throw unauthorized("Google sign-in failed. Please try again.");
  }
  return { googleId: payload.sub, email: payload.email.toLowerCase(), name: payload.name ?? "" };
}
