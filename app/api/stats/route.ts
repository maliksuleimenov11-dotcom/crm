import { turso } from "@/lib/turso";
import { success, errorResponse } from "@/lib/api";

export async function GET() {
  try {
    const [
      contactsCount,
      companiesCount,
      dealsCount,
      dealsByStatus,
      pipelinesCount,
      recentCalls,
      upcomingTasks,
    ] = await Promise.all([
      turso.execute({ sql: `SELECT COUNT(*) as count FROM contacts` }),
      turso.execute({ sql: `SELECT COUNT(*) as count FROM companies` }),
      turso.execute({ sql: `SELECT COUNT(*) as count FROM deals WHERE status = 'active'` }),
      turso.execute({
        sql: `SELECT status, COUNT(*) as count FROM deals WHERE status = 'active' GROUP BY status`,
      }),
      turso.execute({ sql: `SELECT COUNT(*) as count FROM pipelines` }),
      turso.execute({
        sql: `SELECT c.*, co.name as contact_name FROM calls c LEFT JOIN contacts co ON c.contact_id = co.id ORDER BY c.date DESC LIMIT 5`,
      }),
      turso.execute({
        sql: `SELECT t.*, co.name as contact_name FROM tasks t LEFT JOIN contacts co ON t.contact_id = co.id WHERE t.status = 'pending' ORDER BY t.due_date ASC LIMIT 5`,
      }),
    ]);

    const totalAmount = await turso.execute({
      sql: `SELECT COALESCE(SUM(amount), 0) as total FROM deals WHERE status = 'active'`,
    });

    const dealsByStage = await turso.execute({
      sql: `SELECT s.title as stage, s.color, COUNT(*) as count
            FROM deals d
            JOIN stages s ON d.stage_id = s.id
            WHERE d.status = 'active'
            GROUP BY s.id
            ORDER BY s.sort_order`,
    });

    const dealsByPipeline = await turso.execute({
      sql: `SELECT p.name as pipeline, p.color, COUNT(*) as count, COALESCE(SUM(d.amount), 0) as total_amount
            FROM deals d
            JOIN pipelines p ON d.pipeline_id = p.id
            WHERE d.status = 'active'
            GROUP BY p.id
            ORDER BY p.sort_order`,
    });

    return success({
      contacts: contactsCount.rows[0]?.count || 0,
      companies: companiesCount.rows[0]?.count || 0,
      activeDeals: dealsCount.rows[0]?.count || 0,
      pipelines: pipelinesCount.rows[0]?.count || 0,
      totalPipelineValue: totalAmount.rows[0]?.total || 0,
      dealsByStatus: dealsByStatus.rows,
      dealsByStage: dealsByStage.rows,
      dealsByPipeline: dealsByPipeline.rows,
      recentCalls: recentCalls.rows,
      upcomingTasks: upcomingTasks.rows,
    });
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "Ошибка получения статистики");
  }
}
