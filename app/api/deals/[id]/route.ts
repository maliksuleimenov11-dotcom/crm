import { turso } from "@/lib/turso";
import { success, errorResponse, parseJsonBody, extractId } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    const result = await turso.execute({
      sql: `SELECT d.*, p.name as pipeline_name, s.title as stage_title, s.color as stage_color,
                   c.name as contact_name, c.phone as contact_phone, c.email as contact_email,
                   co.name as company_name
            FROM deals d
            LEFT JOIN pipelines p ON d.pipeline_id = p.id
            LEFT JOIN stages s ON d.stage_id = s.id
            LEFT JOIN contacts c ON d.contact_id = c.id
            LEFT JOIN companies co ON d.company_id = co.id
            WHERE d.id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Сделка не найдена", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения сделки", 500);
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
      "title", "pipeline_id", "stage_id", "contact_id", "company_id",
      "amount", "currency", "probability", "status", "description", "expected_close_date",
    ];

    for (const key of allowed) {
      if (key in body) fields[key] = body[key] ?? null;
    }

    const setClause = Object.keys(fields).map((k) => `${k} = ?`).join(", ");
    const values = [...Object.values(fields), id];

    const sql = `UPDATE deals SET ${setClause} WHERE id = ?`;
    await turso.execute({ sql, args: values });

    const result = await turso.execute({
      sql: `SELECT * FROM deals WHERE id = ?`,
      args: [id],
    });
    if (result.rows.length === 0) return errorResponse("Сделка не найдена", 404);
    return success(result.rows[0]);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка обновления сделки", 500);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const id = extractId(params.id);
  if (!id) return errorResponse("ID не указан", 400);

  try {
    await turso.execute({ sql: `DELETE FROM deals WHERE id = ?`, args: [id] });
    return success({ ok: true });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка удаления сделки", 500);
  }
}
