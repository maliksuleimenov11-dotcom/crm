import { turso } from "@/lib/turso";
import { success, errorResponse, parseJsonBody, extractId } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    const result = await turso.execute({
      sql: `SELECT * FROM pipelines WHERE id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Воронка не найдена", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения воронки", 500);
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    const body = parseJsonBody(await req.text());
    const fields: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    const allowed = ["name", "description", "color", "sort_order", "is_main"];

    for (const key of allowed) {
      if (key in body) fields[key] = body[key] ?? null;
    }

    const setClause = Object.keys(fields).map((k) => `${k} = ?`).join(", ");
    const values = [...Object.values(fields), id];

    const sql = `UPDATE pipelines SET ${setClause} WHERE id = ?`;
    await turso.execute({ sql, args: values });

    const result = await turso.execute({
      sql: `SELECT * FROM pipelines WHERE id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Воронка не найдена", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка обновления воронки", 500);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    await turso.execute({ sql: `DELETE FROM pipelines WHERE id = ?`, args: [id] });
    return success({ ok: true });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка удаления воронки", 500);
  }
}
