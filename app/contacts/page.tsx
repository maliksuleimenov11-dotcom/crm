import "../styles.css";
import { useState, useEffect } from "react";
import { turso } from "@/lib/turso";
import { StatusBadge, Badge } from "@/components/Badge";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Modal } from "@/components/Modal";
import { StatusBadge as StatusBadgeComp } from "@/components/Badge";

export default function ContactsPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", status: "new", company_id: "" });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const result = await turso.execute({ sql: `SELECT * FROM contacts ORDER BY created_at DESC` });
        setContacts(result.rows);
      } catch (error) {
        console.error("Load contacts error:", error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await turso.execute({
          sql: `UPDATE contacts SET name = ?, phone = ?, email = ?, status = ?, company_id = ?, updated_at = ? WHERE id = ?`,
          args: [form.name, form.phone ?? null, form.email ?? null, form.status, form.company_id ?? null, new Date().toISOString(), editingId],
        });
        setEditingId(null);
      } else {
        const id = Date.now().toString(36);
        await turso.execute({
          sql: `INSERT INTO contacts (id, name, phone, email, status, company_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [id, form.name, form.phone ?? null, form.email ?? null, form.status, form.company_id ?? null, new Date().toISOString(), new Date().toISOString()],
        });
      }
      setOpen(false);
      load();
    } catch (error) {
      console.error("Submit error:", error);
    }
  };

  const handleEdit = async (id: string) => {
    const result = await turso.execute({ sql: `SELECT * FROM contacts WHERE id = ?`, args: [id] });
    const row = result.rows[0];
    if (row) {
      setForm({ name: row.name, phone: row.phone ?? "", email: row.email ?? "", status: row.status ?? "new", company_id: row.company_id ?? "" });
      setEditingId(id);
      setOpen(true);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("Удалить контакт?")) {
      await turso.execute({ sql: `DELETE FROM contacts WHERE id = ?`, args: [id] });
      load();
    }
  };

  if (loading) return <p>Загрузка...</p>;

  return (
    <section style={{ padding: "24px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>Контакты</h1>
        <button className="btn btn-primary" onClick={() => setOpen(true)}>Создать контакт</button>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Контакт">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Имя*</label>
            <input className="form-input" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          </div>
          <div className="form-group">
            <label className="form-label">Телефон</label>
            <input className="form-input" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input className="form-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Статус</label>
            <select className="form-select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="new">Новый</option>
              <option value="follow-up">Follow-up</option>
              <option value="contacted">Связались</option>
              <option value="converted">Конвертирован</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Компания</label>
            <select className="form-select" value={form.company_id ?? ""} onChange={(e) => setForm({ ...form, company_id: e.target.value || undefined })}>
              <option value="">Без компании</option>
              <option value="company_1">Тестовая компания</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 24 }}>
            <button type="submit" className="btn btn-primary">Сохранить</button>
            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}}{/Закрыть/}
          </div>
        </form>
      </Modal>

      <div style={{ marginTop: 32, overflowX: "auto" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Имя</th>
              <th>Телефон</th>
              <th>Email</th>
              <th>Статус</th>
              <th>Компания</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((c) => (
              <tr key={c.id}>
                <td style={{ fontWeight: 500 }}>{c.name}</td>
                <td>{c.phone || "—"}</td>
                <td>{c.email || "—"}</td>
                <td><StatusBadgeComp status={c.status || "new"} /></td>
                <td>{c.company_id || "—"}</td>
                <td>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(c.id)}>Редактировать</button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
