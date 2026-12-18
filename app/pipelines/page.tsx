import "../styles.css";
import { useState, useEffect } from "react";
import { turso } from "@/lib/turso";
import { StatusBadge } from "@/components/Badge";

export default function PipelinesPage() {
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [stages, setStages] = useState<any[]>([]);
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [p, s, d] = await Promise.all([
          turso.execute({ sql: `SELECT * FROM pipelines ORDER BY sort_order` }),
          turso.execute({ sql: `SELECT * FROM stages ORDER BY pipeline_id, sort_order` }),
          turso.execute({
            sql: `SELECT d.*, s.title as stage_title, s.color as stage_color, p.name as pipeline_name, c.name as contact_name
                  FROM deals d
                  LEFT JOIN stages s ON d.stage_id = s.id
                  LEFT JOIN pipelines p ON d.pipeline_id = p.id
                  LEFT JOIN contacts c ON d.contact_id = c.id
                  WHERE d.status = 'active'`,
          }),
        ]);
        setPipelines(p.rows);
        setStages(s.rows);
        setDeals(d.rows);
      } catch (error) {
        console.error("Load pipelines error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p style={{ padding: 24 }}>Загрузка...</p>;

  const dealsByPipeline: Record<string, any[]> = {};
  for (const d of deals) {
    const pid = d.pipeline_id || "";
    if (!dealsByPipeline[pid]) dealsByPipeline[pid] = [];
    dealsByPipeline[pid].push(d);
  }

  return (
    <section style={{ padding: "24px", maxWidth: "1600px", margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, margin: "0 0 24px" }}>Воронки</h1>
      {pipelines.map((p) => {
        const pipelineStages = stages.filter((s) => s.pipeline_id === p.id);
        const pipelineDeals = dealsByPipeline[p.id] || [];
        return (
          <div key={p.id} style={{ marginBottom: 48 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
              <span
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: p.color || "#1890ff",
                }}
              />
              <h2 style={{ fontSize: 18, fontWeight: 600, margin: 0 }}>{p.name}</h2>
            </div>
            <div
              className="kanban-board"
              style={{ gridTemplateColumns: `repeat(${pipelineStages.length || 1}, minmax(240px, 1fr))` }}
            >
              {pipelineStages.map((s) => {
                const stageDeals = pipelineDeals.filter((d) => d.stage_id === s.id);
                return (
                  <div key={s.id} className="stage-column">
                    <div className="stage-column-header">
                      <span className="stage-column-title">{s.title}</span>
                      <span className="stage-column-count">{stageDeals.length}</span>
                    </div>
                    {stageDeals.length === 0 && (
                      <div className="stage-column-empty">Нет сделок</div>
                    )}
                    {stageDeals.map((d) => (
                      <div key={d.id} className="deal-card" style={{ borderLeftColor: d.stage_color || s.color }}>
                        <div className="deal-title">{d.title}</div>
                        <div className="deal-amount">{d.contact_name ? `Контакт: ${d.contact_name}` : ""}</div>
                        <div style={{ marginTop: 4 }}>
                          <StatusBadge status={d.status || "active"} />
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
              {pipelineStages.length === 0 && (
                <div className="stage-column">
                  <div className="stage-column-empty">Нет этапов</div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </section>
  );
}
