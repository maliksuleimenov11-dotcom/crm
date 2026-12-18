import { turso } from "@/lib/turso";
import { success, errorResponse, parseJsonBody, extractId } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    const result = await turso.execute({
      sql: `SELECT * FROM contacts WHERE id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Контакт не найден", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения контакта", 500);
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
    const allowed = [
      "name", "phone", "email", "avatar", "description", "status",
      "responsible_id", "company_id", "custom_fields", "tags", "pipeline_id", "stage_id",
    ];

    for (const key of allowed) {
      if (key in body) {
        if (key === "custom_fields" || key === "tags") {
          fields[key] = body[key] ? JSON.stringify(body[key]) : null;
        } else {
          fields[key] = body[key] ?? null;
        }
      }
    }

    const setClause = Object.keys(fields).map((k) => `${k} = ?`).join(", ");
    const values = Object.values(fields);
    values.push(id);

    const sql = `UPDATE contacts SET ${setClause} WHERE id = ?`;
    await turso.execute({ sql, args: values });

    const result = await turso.execute({
      sql: `SELECT * FROM contacts WHERE id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Контакт не найден", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка обновления контакта", 500);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    await turso.execute({ sql: `DELETE FROM contacts WHERE id = ?`, args: [id] });
    return success({ ok: true });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка удаления контакта", 500);
  }
}
