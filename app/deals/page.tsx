import "../styles.css";
import { useState, useEffect } from "react";
import { turso } from "@/lib/turso";
import { StatusBadge } from "@/components/Badge";

export default function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const result = await turso.execute({
          sql: `SELECT d.*, p.name as pipeline_name, s.title as stage_title, s.color as stage_color, c.name as contact_name, co.name as company_name
                FROM deals d
                LEFT JOIN pipelines p ON d.pipeline_id = p.id
                LEFT JOIN stages s ON d.stage_id = s.id
                LEFT JOIN contacts c ON d.contact_id = c.id
                LEFT JOIN companies co ON d.company_id = co.id
                ORDER BY d.updated_at DESC`,
        });
        setDeals(result.rows);
      } catch (error) {
        console.error("Load deals error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p style={{ padding: 24 }}>Загрузка...</p>;

  return (
    <section style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, margin: "0 0 24px" }}>Сделки</h1>
      <div style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Воронка</th>
              <th>Этап</th>
              <th>Контакт</th>
              <th>Компания</th>
              <th>Сумма</th>
              <th>Статус</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id}>
                <td style={{ fontWeight: 500 }}>{d.title}</td>
                <td>{d.pipeline_name || "—"}</td>
                <td>{d.stage_title || "—"}</td>
                <td>{d.contact_name || "—"}</td>
                <td>{d.company_name || "—"}</td>
                <td>{d.amount ? `${d.amount} ${d.currency || "RUB"}` : "—"}</td>
                <td><StatusBadge status={d.status || "active"} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
