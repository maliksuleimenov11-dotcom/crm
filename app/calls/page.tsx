import "../styles.css";
import { useState, useEffect } from "react";
import { turso } from "@/lib/turso";
import { StatusBadge } from "@/components/Badge";

export default function CallsPage() {
  const [calls, setCalls] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const result = await turso.execute({
          sql: `SELECT c.*, co.name as contact_name FROM calls c LEFT JOIN contacts co ON c.contact_id = co.id
                ORDER BY c.date DESC`,
        });
        setCalls(result.rows);
      } catch (error) {
        console.error("Load calls error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p style={{ padding: 24 }}>Загрузка...</p>;

  return (
    <section style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ fontSize: 24, fontWeight: 600, margin: "0 0 24px" }}>Звонки</h1>
      <div style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Контакт</th>
              <th>Телефон</th>
              <th>Направление</th>
              <th>Длительность</th>
              <th>Дата</th>
              <th>Результат</th>
            </tr>
          </thead>
          <tbody>
            {calls.map((c) => (
              <tr key={c.id}>
                <td>{c.contact_name || "—"}</td>
                <td>{c.phone}</td>
                <td><StatusBadge status={c.direction} /></td>
                <td>{c.duration ? `${c.duration} сек` : "—"}</td>
                <td>{c.date ? new Date(c.date).toLocaleString("ru-RU") : "—"}</td>
                <td>{c.result || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
