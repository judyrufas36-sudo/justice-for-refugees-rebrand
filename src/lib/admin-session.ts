import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "jreno_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 8 * 60 * 60;

export class AdminConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AdminConfigurationError";
  }
}

export function getAdminConfiguration():
  | { email: string; password: string; sessionSecret: string }
  | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const sessionSecret = process.env.ADMIN_SESSION_SECRET;

  if (!email && !password && !sessionSecret) {
    return null;
  }

  if (!email || !password || !sessionSecret || sessionSecret.length < 32) {
    throw new AdminConfigurationError(
      "Set ADMIN_EMAIL, ADMIN_PASSWORD, and an ADMIN_SESSION_SECRET of at least 32 characters.",
    );
  }

  return { email, password, sessionSecret };
}

function sign(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return (
    leftBuffer.length === rightBuffer.length &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

export function createAdminSession(
  email: string,
  secret: string,
  now = Date.now(),
): string {
  const expiresAt = now + ADMIN_SESSION_TTL_SECONDS * 1000;
  const payload = `${email.toLowerCase()}.${expiresAt}`;
  return `${expiresAt}.${sign(payload, secret)}`;
}

export function verifyAdminSession(
  token: string,
  email: string,
  secret: string,
  now = Date.now(),
): boolean {
  const [expiresAtText, signature, extra] = token.split(".");
  if (!expiresAtText || !signature || extra !== undefined) {
    return false;
  }

  const expiresAt = Number(expiresAtText);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) {
    return false;
  }

  const expected = sign(`${email.toLowerCase()}.${expiresAt}`, secret);
  return safeEqual(signature, expected);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const config = getAdminConfiguration();
  if (!config) {
    return false;
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return Boolean(
    token &&
      verifyAdminSession(token, config.email, config.sessionSecret),
  );
}
