import { afterEach, describe, expect, it, vi } from "vitest";
import { seedContent } from "./seed-content";

const databaseEnvironment = [
  "TIDB_HOST",
  "TIDB_PORT",
  "TIDB_USER",
  "TIDB_PASSWORD",
  "TIDB_DATABASE",
] as const;

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("TiDB content configuration", () => {
  it("uses bundled content when no connection settings are configured", async () => {
    for (const name of databaseEnvironment) {
      vi.stubEnv(name, "");
    }

    const { getSiteContent } = await import("./database");

    await expect(getSiteContent()).resolves.toEqual(seedContent);
  });

  it("uses bundled content when only the optional port is set", async () => {
    for (const name of databaseEnvironment) {
      vi.stubEnv(name, name === "TIDB_PORT" ? "4000" : "");
    }

    const { getSiteContent } = await import("./database");

    await expect(getSiteContent()).resolves.toEqual(seedContent);
  });

  it("surfaces incomplete connection settings", async () => {
    vi.stubEnv("TIDB_HOST", "db.example");
    for (const name of databaseEnvironment.slice(1)) {
      vi.stubEnv(name, "");
    }

    const { getSiteContent } = await import("./database");

    await expect(getSiteContent()).rejects.toThrow(
      "TiDB is partially configured",
    );
  });
});
