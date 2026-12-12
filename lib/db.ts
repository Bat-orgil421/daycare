import { Pool, type PoolConfig, type QueryResult, type QueryResultRow } from "pg";

const globalForPg = globalThis as unknown as {
  pgPool?: Pool;
};

function getConnectionString(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL environment variable is not set. Please check your .env file."
    );
  }
  return url;
}

function getSslConfig(connectionString: string): PoolConfig["ssl"] {
  const sslMode = process.env.DATABASE_SSL?.trim().toLowerCase();
  const caCert = process.env.DATABASE_CA_CERT?.trim().replace(/\\n/g, "\n");

  if (sslMode === "disable" || sslMode === "false") {
    return false;
  }

  if (caCert) {
    return { rejectUnauthorized: true, ca: caCert };
  }

  if (sslMode === "verify-full") {
    return { rejectUnauthorized: true };
  }

  if (sslMode === "require") {
    return { rejectUnauthorized: false };
  }

  const isLocalHost =
    connectionString.includes("localhost") ||
    connectionString.includes("127.0.0.1");
  if (isLocalHost) {
    return false;
  }

  return process.env.NODE_ENV === "production"
    ? { rejectUnauthorized: true }
    : { rejectUnauthorized: false };
}

const connectionString = getConnectionString();

export const pool =
  globalForPg.pgPool ??
  new Pool({
    connectionString,
    ssl: getSslConfig(connectionString),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });

if (process.env.NODE_ENV !== "production") {
  globalForPg.pgPool = pool;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}
