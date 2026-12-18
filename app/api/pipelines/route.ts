import { turso } from "@/lib/turso";
import { success, errorResponse } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const result = await turso.execute({
      sql: `SELECT * FROM pipelines ORDER BY sort_order ASC, created_at ASC`,
    });
    return success(result.rows);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения воронок");
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.text().then((t) => {
      try {
        return JSON.parse(t);
      } catch {
        return {};
      }
    });
    const id = body.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const now = new Date().toISOString();

    const sql = `INSERT INTO pipelines (id, name, description, color, sort_order, is_main, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    await turso.execute({
      sql,
      args: [
        id,
        String(body.name || "Новая воронка").trim(),
        body.description ?? null,
        body.color || "#1890ff",
        Number(body.sort_order) || 0,
        body.is_main ? 1 : 0,
        now,
        now,
      ],
    });

    const result = await turso.execute({
      sql: `SELECT * FROM pipelines WHERE id = ?`,
      args: [id],
    });
    return success(result.rows[0], 201);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка создания воронки", 500);
  }
}
