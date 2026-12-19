import mysql, { type Pool } from "mysql2/promise";
import { siteContentSchema, type SiteContent } from "./content-schema";
import { seedContent } from "./seed-content";

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DatabaseConfigurationError";
  }
}

let pool: Pool | undefined;

function getPool(): Pool | null {
  const values = {
    host: process.env.TIDB_HOST?.trim(),
    port: process.env.TIDB_PORT?.trim() || "4000",
    user: process.env.TIDB_USER?.trim(),
    password: process.env.TIDB_PASSWORD,
    database: process.env.TIDB_DATABASE?.trim(),
  };
  const configured = Boolean(
    values.host ||
      values.user ||
      values.password ||
      values.database,
  );

  if (!configured) {
    return null;
  }

  if (!values.host || !values.user || !values.password || !values.database) {
    throw new DatabaseConfigurationError(
      "TiDB is partially configured. Set TIDB_HOST, TIDB_USER, TIDB_PASSWORD, and TIDB_DATABASE.",
    );
  }

  if (!/^\d+$/.test(values.port)) {
    throw new DatabaseConfigurationError("TIDB_PORT must be a valid port number.");
  }

  if (!pool) {
    pool = mysql.createPool({
      host: values.host,
      port: Number(values.port),
      user: values.user,
      password: values.password,
      database: values.database,
      ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true },
      connectionLimit: 5,
      waitForConnections: true,
      queueLimit: 0,
    });
  }

  return pool;
}

export function isTidbConfigured(): boolean {
  return getPool() !== null;
}

export async function getSiteContent(): Promise<SiteContent> {
  const connectionPool = getPool();
  if (!connectionPool) {
    return seedContent;
  }

  try {
    const [rows] = await connectionPool.query(
      "SELECT payload FROM site_content WHERE content_key = ? LIMIT 1",
      ["main"],
    );
    const row = (rows as Array<{ payload: unknown }>)[0];

    if (!row) {
      return seedContent;
    }

    const payload =
      typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
    return siteContentSchema.parse(payload);
  } catch (error) {
    console.error("TiDB content unavailable; using bundled J-RENO content.", error);
    pool = undefined;
    return seedContent;
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  const connectionPool = getPool();
  if (!connectionPool) {
    throw new DatabaseConfigurationError(
      "TiDB is not configured. Add the connection settings before saving content.",
    );
  }

  await connectionPool.execute(
    `INSERT INTO site_content (content_key, payload)
     VALUES (?, ?)
     ON DUPLICATE KEY UPDATE payload = VALUES(payload)`,
    ["main", JSON.stringify(content)],
  );
}
