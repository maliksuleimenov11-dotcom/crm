import "../styles.css";
import { useState, useEffect } from "react";
import { turso } from "@/lib/turso";
import { Modal } from "@/components/Modal";

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", domain: "", phone: "", email: "" });

  useEffect(() => {
    async function load() {
      try {
        const result = await turso.execute({ sql: `SELECT * FROM companies ORDER BY created_at DESC` });
        setCompanies(result.rows);
      } catch (error) {
        console.error("Load companies error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const id = Date.now().toString(36);
      await turso.execute({
        sql: `INSERT INTO companies (id, name, domain, phone, email, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [id, form.name, form.domain || null, form.phone || null, form.email || null, new Date().toISOString(), new Date().toISOString()],
      });
      setOpen(false);
      setForm({ name: "", domain: "", phone: "", email: "" });
      const result = await turso.execute({ sql: `SELECT * FROM companies ORDER BY created_at DESC` });
      setCompanies(result.rows);
    } catch (error) {
      console.error("Submit error:", error);
    }
  };

  if (loading) return <p style={{ padding: 24 }}>Загрузка...</p>;

  return (
    <section style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: 24, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Компании</h1>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>Создать компанию</button>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Компания">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Название*</label>
            <input className="form-input" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Домен</label>
            <input className="form-input" type="text" value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Телефон</label>
            <input className="form-input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 24 }}>
            <button type="submit" className="btn btn-primary">Сохранить</button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Отмена</button>
          </div>
        </form>
      </Modal>

      <div style={{ overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Название</th>
              <th>Домен</th>
              <th>Телефон</th>
              <th>Email</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 500 }}>{c.name}</td>
                <td>{c.domain || "—"}</td>
                <td>{c.phone || "—"}</td>
                <td>{c.email || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
