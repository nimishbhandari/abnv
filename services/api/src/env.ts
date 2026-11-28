function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name} (see .env.example)`);
  return value;
}

function list(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Read lazily so a missing variable fails the request that needs it, with a clear message. */
export const env = {
  get databaseUrl() {
    return required("DATABASE_URL");
  },
  /** Local PGlite accepts one connection at a time, so .env sets this to 1 there. */
  get databasePoolMax() {
    return Number(process.env.DATABASE_POOL_MAX || 5);
  },
  get jwtSecret() {
    return required("JWT_SECRET");
  },
  get defaultCompanySlug() {
    return process.env.DEFAULT_COMPANY_SLUG || "abnv";
  },
  get corsOrigins() {
    return list(process.env.CORS_ORIGINS);
  },
  get googleClientId() {
    return process.env.GOOGLE_CLIENT_ID ?? "";
  },
  get smtp() {
    return {
      host: process.env.SMTP_HOST ?? "",
      port: Number(process.env.SMTP_PORT || 587),
      user: process.env.SMTP_USER ?? "",
      pass: process.env.SMTP_PASS ?? "",
      from: process.env.MAIL_FROM || "abnv <no-reply@example.com>",
    };
  },
  get adminUrl() {
    return process.env.ADMIN_URL || "http://localhost:5174";
  },
  get isProduction() {
    return process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production";
  },
};
