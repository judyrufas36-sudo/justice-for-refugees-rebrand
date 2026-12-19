import { describe, expect, it } from "vitest";
import {
  createAdminSession,
  verifyAdminSession,
} from "./admin-session";

const secret = "local-test-secret-that-is-at-least-32-characters";
const now = 1_800_000_000_000;

describe("admin sessions", () => {
  it("accepts a signed, unexpired session for its configured admin", () => {
    const token = createAdminSession("admin@example.org", secret, now);

    expect(
      verifyAdminSession(token, "admin@example.org", secret, now + 1000),
    ).toBe(true);
  });

  it("rejects an expired, altered, or mismatched session", () => {
    const token = createAdminSession("admin@example.org", secret, now);
    const [expiry, signature] = token.split(".");

    expect(
      verifyAdminSession(token, "admin@example.org", secret, now + 8 * 60 * 60 * 1000),
    ).toBe(false);
    expect(
      verifyAdminSession(`${expiry}.${signature}x`, "admin@example.org", secret, now),
    ).toBe(false);
    expect(
      verifyAdminSession(token, "other@example.org", secret, now),
    ).toBe(false);
  });
});
