import { createClient } from "@libsql/client";
import type { Client } from "@libsql/client";

let client: Client | null = null;

export function getTursoClient(): Client {
  if (client) return client;
  const url = process.env.TURSO_DATABASE_URL || "file:local.db";
  if (url.startsWith("file:")) {
    client = createClient({ url });
  } else {
    const authToken = process.env.TURSO_AUTH_TOKEN;
    if (!authToken) {
      throw new Error("TURSO_AUTH_TOKEN is not set");
    }
    client = createClient({ url, authToken });
  }
  return client;
}

export const turso = getTursoClient();
