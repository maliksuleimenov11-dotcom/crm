import "../styles.css";
import { useState, useEffect } from "react";
import { turso } from "@/lib/turso";
import { StatusBadge, Badge } from "@/components/Badge";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({});
  const [recentDeals, setRecentDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [contacts, companies, activeDeals, pipelines, recent] = await Promise.all([
          turso.execute({ sql: `SELECT COUNT(*) as count FROM contacts` }),
          turso.execute({ sql: `SELECT COUNT(*) as count FROM companies` }),
          turso.execute({ sql: `SELECT COUNT(*) as count FROM deals WHERE status = 'active'` }),
          turso.execute({ sql: `SELECT COUNT(*) as count FROM pipelines` }),
          turso.execute({
            sql: `SELECT d.*, s.title as stage_title, s.color as stage_color, p.name as pipeline_name, c.name as contact_name
                  FROM deals d
                  LEFT JOIN stages s ON d.stage_id = s.id
                  LEFT JOIN pipelines p ON d.pipeline_id = p.id
                  LEFT JOIN contacts c ON d.contact_id = c.id
                  WHERE d.status = 'active'
                  ORDER BY d.updated_at DESC LIMIT 5`,
          }),
        ]);
        setStats({
          contacts: contacts.rows[0]?.count || 0,
          companies: companies.rows[0]?.count || 0,
          activeDeals: activeDeals.rows[0]?.count || 0,
          pipelines: pipelines.rows[0]?.count || 0,
        });
        setRecentDeals(recent.rows);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p style={{ padding: 24 }}>Загрузка...</p>;

  return (
    <section style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "24px", marginBottom: 32 }}>
        <div className="stat-card">
          <div style={{ fontSize: 18, color: "#64748b", marginBottom: 8 }}>Контакты</div>
          <div className="stat-value" style={{ color: "#1890ff" }}>{stats.contacts}</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: 18, color: "#64748b", marginBottom: 8 }}>Компании</div>
          <div className="stat-value" style={{ color: "#1890ff" }}>{stats.companies}</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: 18, color: "#64748b", marginBottom: 8 }}>Активные сделки</div>
          <div className="stat-value" style={{ color: "#1890ff" }}>{stats.activeDeals}</div>
        </div>
        <div className="stat-card">
          <div style={{ fontSize: 18, color: "#64748b", marginBottom: 8 }}>Воронки</div>
          <div className="stat-value" style={{ color: "#1890ff" }}>{stats.pipelines}</div>
        </div>
      </div>

      <div style={{ marginTop: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 16 }}>Последние сделки</h2>
        <div style={{ overflowX: "auto" }}>
          <table className="table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Воронка</th>
                <th>Этап</th>
                <th>Контакт</th>
                <th>Сумма</th>
                <th>Обновлено</th>
              </tr>
            </thead>
            <tbody>
              {recentDeals.map((d) => (
                <tr key={d.id}>
                  <td style={{ fontWeight: 500 }}>{d.title}</td>
                  <td>{d.pipeline_name || "—"}</td>
                  <td>
                    {d.stage_title && (
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 4,
                          fontSize: 11,
                          fontWeight: 600,
                          backgroundColor: `${d.stage_color || "#1890ff"}20`,
                          color: d.stage_color || "#1890ff",
                        }}
                      >
                        {d.stage_title}
                      </span>
                    )}
                  </td>
                  <td>{d.contact_name || "—"}</td>
                  <td>{d.amount ? `${d.amount} ${d.currency || "RUB"}` : "—"}</td>
                  <td>{formatDateTime(d.updated_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
