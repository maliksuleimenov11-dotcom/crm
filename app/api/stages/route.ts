import { turso } from "@/lib/turso";
import { success, errorResponse } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const pipeline_id = searchParams.get("pipeline_id");

    let sql = `SELECT * FROM stages WHERE 1=1`;
    const args: unknown[] = [];

    if (pipeline_id) {
      sql += ` AND pipeline_id = ?`;
      args.push(pipeline_id);
    }

    sql += ` ORDER BY sort_order ASC, created_at ASC`;

    const result = await turso.execute({ sql, args });
    return success(result.rows);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения этапов");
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

    if (!body.pipeline_id) {
      return errorResponse("pipeline_id обязателен", 400);
    }

    const sql = `INSERT INTO stages (id, pipeline_id, title, color, sort_order, is_default, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    await turso.execute({
      sql,
      args: [
        id,
        body.pipeline_id,
        String(body.title || "Новый этап").trim(),
        body.color || "#1890ff",
        Number(body.sort_order) || 0,
        body.is_default ? 1 : 0,
        now,
        now,
      ],
    });

    const result = await turso.execute({
      sql: `SELECT * FROM stages WHERE id = ?`,
      args: [id],
    });
    return success(result.rows[0], 201);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка создания этапа", 500);
  }
}
