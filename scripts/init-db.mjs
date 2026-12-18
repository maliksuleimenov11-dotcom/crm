import { createClient } from "@libsql/client";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function main() {
  const url = process.env.TURSO_DATABASE_URL || "file:local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!url) {
    console.error("❌ TURSO_DATABASE_URL not set");
    process.exit(1);
  }

  let client;
  if (url.startsWith("file:")) {
    client = createClient({ url });
  } else {
    if (!authToken) {
      console.error("❌ TURSO_AUTH_TOKEN required for remote database");
      process.exit(1);
    }
    client = createClient({ url, authToken });
  }

  const schemaPath = join(__dirname, "../schema.sql");
  const sql = readFileSync(schemaPath, "utf-8");

  console.log("📦 Initializing database schema...");
  console.log(`🔗 Connected to: ${url}`);

  try {
    const statements = sql.split(";").map((s) => s.trim()).filter(Boolean);
    for (const stmt of statements) {
      await client.execute(stmt);
    }
    console.log("✅ Database initialized successfully");
  } catch (error) {
    console.error("❌ Failed to initialize database:", error);
    process.exit(1);
  } finally {
    await client.close();
  }
}

main();
