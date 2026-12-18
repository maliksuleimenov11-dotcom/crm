import { turso } from "@/lib/turso";
import { success, errorResponse, parseJsonBody } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const contact_id = searchParams.get("contact_id") || "";
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 200);
    const offset = (page - 1) * limit;

    let sql = `SELECT c.*, co.name as contact_name
               FROM calls c
               LEFT JOIN contacts co ON c.contact_id = co.id
               WHERE 1=1`;
    const args: unknown[] = [];

    if (contact_id) {
      sql += ` AND c.contact_id = ?`;
      args.push(contact_id);
    }

    sql += ` ORDER BY c.date DESC LIMIT ? OFFSET ?`;
    args.push(limit, offset);

    const result = await turso.execute({ sql, args });
    return success(result.rows);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения звонков");
  }
}

export async function POST(req: Request) {
  try {
    const body = parseJsonBody(await req.text());
    const id = body.id || uid();
    const now = new Date().toISOString();

    const fields: Record<string, unknown> = {
      id,
      contact_id: body.contact_id ?? null,
      direction: body.direction || "outgoing",
      phone: String(body.phone || "").trim(),
      duration: Number(body.duration) || 0,
      date: body.date || now,
      result: body.result ?? null,
      description: body.description ?? null,
      recording_url: body.recording_url ?? null,
      created_at: now,
    };

    if (!fields.phone) {
      return errorResponse("Телефон обязателен", 400);
    }

    const columns = Object.keys(fields).join(", ");
    const placeholders = Object.keys(fields).map(() => "?").join(", ");
    const values = Object.values(fields);

    const sql = `INSERT INTO calls (${columns}) VALUES (${placeholders})`;
    await turso.execute({ sql, args: values });

    return success({ ...fields, id }, 201);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка создания звонка", 500);
  }
}
