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

let poolInstance: Pool | undefined = globalForPg.pgPool;

function createPool(): Pool {
  const connectionString = getConnectionString();
  return new Pool({
    connectionString,
    ssl: getSslConfig(connectionString),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
  });
}

/**
 * Lazily initializes and returns the shared PostgreSQL connection pool.
 */
export function getPool(): Pool {
  if (!poolInstance) {
    poolInstance = createPool();
    if (process.env.NODE_ENV !== "production") {
      globalForPg.pgPool = poolInstance;
    }
  }
  return poolInstance;
}

export const pool: Pool = new Proxy({} as Pool, {
  get(_target, prop) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  return getPool().query<T>(text, params);
}
