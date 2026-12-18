import { turso } from "@/lib/turso";
import { success, apiError, parseJsonBody, errorResponse } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const company_id = searchParams.get("company_id") || "";
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 200);
    const offset = (page - 1) * limit;

    let sql = `SELECT * FROM contacts WHERE 1=1`;
    const params: unknown[] = [];

    if (search) {
      sql += ` AND (name LIKE ? OR phone LIKE ? OR email LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    if (status) {
      sql += ` AND status = ?`;
      params.push(status);
    }
    if (company_id) {
      sql += ` AND company_id = ?`;
      params.push(company_id);
    }

    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const result = await turso.execute({ sql, args: params });
    const rows = result.rows;

    return success(rows);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения контактов");
  }
}

export async function POST(req: Request) {
  try {
    const body = parseJsonBody(await req.text());
    const id = body.id || uid();
    const now = new Date().toISOString();

    const fields: Record<string, unknown> = {
      id,
      name: String(body.name || "").trim(),
      phone: body.phone ?? null,
      email: body.email ?? null,
      avatar: body.avatar ?? null,
      description: body.description ?? null,
      status: body.status || "new",
      responsible_id: body.responsible_id ?? null,
      company_id: body.company_id ?? null,
      custom_fields: body.custom_fields ? JSON.stringify(body.custom_fields) : null,
      tags: body.tags ? JSON.stringify(body.tags) : null,
      pipeline_id: body.pipeline_id ?? null,
      stage_id: body.stage_id ?? null,
      created_at: now,
      updated_at: now,
    };

    const columns = Object.keys(fields).join(", ");
    const placeholders = Object.keys(fields).map(() => "?").join(", ");
    const values = Object.values(fields);

    const sql = `INSERT INTO contacts (${columns}) VALUES (${placeholders})`;
    await turso.execute({ sql, args: values });

    return success({ ...fields, id }, 201);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка создания контакта", 500);
  }
}
