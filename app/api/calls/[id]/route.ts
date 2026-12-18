import { turso } from "@/lib/turso";
import { success, errorResponse, extractId } from "@/lib/api";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    const result = await turso.execute({
      sql: `SELECT c.*, co.name as contact_name FROM calls c LEFT JOIN contacts co ON c.contact_id = co.id WHERE c.id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Звонок не найден", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения звонка", 500);
  }
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    const body = await req.text().then((t) => {
      try {
        return JSON.parse(t);
      } catch {
        return {};
      }
    });
    const fields: Record<string, unknown> = {};

    const allowed = ["contact_id", "direction", "phone", "duration", "date", "result", "description", "recording_url"];
    for (const key of allowed) {
      if (key in body) fields[key] = body[key] ?? null;
    }

    if (Object.keys(fields).length === 0) {
      return errorResponse("Нет полей для обновления", 400);
    }

    const setClause = Object.keys(fields).map((k) => `${k} = ?`).join(", ");
    const values = [...Object.values(fields), id];

    const sql = `UPDATE calls SET ${setClause} WHERE id = ?`;
    await turso.execute({ sql, args: values });

    const result = await turso.execute({
      sql: `SELECT * FROM calls WHERE id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Звонок не найден", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка обновления звонка", 500);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    await turso.execute({ sql: `DELETE FROM calls WHERE id = ?`, args: [id] });
    return success({ ok: true });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка удаления звонка", 500);
  }
}
