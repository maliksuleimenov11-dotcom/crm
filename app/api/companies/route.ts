import { turso } from "@/lib/turso";
import { success, errorResponse, parseJsonBody } from "@/lib/api";
import { uid } from "@/lib/utils";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const page = Math.max(parseInt(searchParams.get("page") || "1", 10), 1);
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "50", 10), 1), 200);
    const offset = (page - 1) * limit;

    let sql = `SELECT * FROM companies WHERE 1=1`;
    const params: unknown[] = [];

    if (search) {
      sql += ` AND (name LIKE ? OR domain LIKE ? OR email LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const result = await turso.execute({ sql, args: params });
    return success(result.rows);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения компаний");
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
      domain: body.domain ?? null,
      description: body.description ?? null,
      phone: body.phone ?? null,
      email: body.email ?? null,
      address: body.address ?? null,
      created_at: now,
      updated_at: now,
    };

    const columns = Object.keys(fields).join(", ");
    const placeholders = Object.keys(fields).map(() => "?").join(", ");
    const values = Object.values(fields);

    const sql = `INSERT INTO companies (${columns}) VALUES (${placeholders})`;
    await turso.execute({ sql, args: values });

    return success({ ...fields, id }, 201);
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка создания компании", 500);
  }
}
