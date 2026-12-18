import { turso } from "@/lib/turso";
import { success, errorResponse, parseJsonBody } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const pipeline_id = searchParams.get("pipeline_id") || "";
    const stage_id = searchParams.get("stage_id") || "";
    const contact_id = searchParams.get("contact_id") || "";
    const status = searchParams.get("status") || "";
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 200);
    const offset = (page - 1) * limit;

    let sql = `SELECT d.*, p.name as pipeline_name, s.title as stage_title, s.color as stage_color, c.name as contact_name, co.name as company_name
               FROM deals d
               LEFT JOIN pipelines p ON d.pipeline_id = p.id
               LEFT JOIN stages s ON d.stage_id = s.id
               LEFT JOIN contacts c ON d.contact_id = c.id
               LEFT JOIN companies co ON d.company_id = co.id
               WHERE 1=1`;
    const args: unknown[] = [];

    if (search) {
      sql += ` AND (d.title LIKE ? OR c.name LIKE ? OR co.name LIKE ?)`;
      const like = `%${search}%`;
      args.push(like, like, like);
    }
    if (pipeline_id) {
      sql += ` AND d.pipeline_id = ?`;
      args.push(pipeline_id);
    }
    if (stage_id) {
      sql += ` AND d.stage_id = ?`;
      args.push(stage_id);
    }
    if (contact_id) {
      sql += ` AND d.contact_id = ?`;
      args.push(contact_id);
    }
    if (status) {
      sql += ` AND d.status = ?`;
      args.push(status);
    }

    sql += ` ORDER BY d.created_at DESC LIMIT ? OFFSET ?`;
    args.push(limit, offset);

    const result = await turso.execute({ sql, args });
    return success(result.rows);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения сделок");
  }
}

export async function POST(req: Request) {
  try {
    const body = parseJsonBody(await req.text());
    const id = body.id || uid();
    const now = new Date().toISOString();

    const fields: Record<string, unknown> = {
      id,
      title: String(body.title || "").trim(),
      pipeline_id: body.pipeline_id ?? null,
      stage_id: body.stage_id ?? null,
      contact_id: body.contact_id ?? null,
      company_id: body.company_id ?? null,
      amount: body.amount ? Number(body.amount) : null,
      currency: body.currency || "RUB",
      probability: Number(body.probability) || 0,
      status: body.status || "active",
      description: body.description ?? null,
      expected_close_date: body.expected_close_date ?? null,
      created_at: now,
      updated_at: now,
    };

    const columns = Object.keys(fields).join(", ");
    const placeholders = Object.keys(fields).map(() => "?").join(", ");
    const values = Object.values(fields);

    const sql = `INSERT INTO deals (${columns}) VALUES (${placeholders})`;
    await turso.execute({ sql, args: values });

    return success({ ...fields, id }, 201);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка создания сделки", 500);
  }
}
