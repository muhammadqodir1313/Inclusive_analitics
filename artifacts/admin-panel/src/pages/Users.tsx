import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface User { id: number; email: string; name: string; role: string; created_at: string; }

const ROLES = { admin: "Admin", teacher: "O'qituvchi", parent: "Ota-ona" };
const ROLE_COLORS: Record<string, string> = {
  admin: "bg-purple-100 text-purple-700",
  teacher: "bg-blue-100 text-blue-700",
  parent: "bg-green-100 text-green-700",
};

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-xl border shadow-xl w-full max-w-md">
        <div className="flex items-center justify-between p-5 border-b">
          <h3 className="font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | null>(null);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState({ email: "", name: "", role: "teacher", password: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => api.users().then(setUsers).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  function openCreate() {
    setForm({ email: "", name: "", role: "teacher", password: "" });
    setError("");
    setModal("create");
  }

  function openEdit(u: User) {
    setEditing(u);
    setForm({ email: u.email, name: u.name, role: u.role, password: "" });
    setError("");
    setModal("edit");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      if (modal === "create") {
        await api.createUser(form);
      } else if (editing) {
        await api.updateUser(editing.id, { name: form.name, role: form.role, password: form.password || undefined });
      }
      setModal(null);
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(u: User) {
    if (!confirm(`${u.name}ni o'chirmoqchimisiz?`)) return;
    await api.deleteUser(u.id);
    load();
  }

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Foydalanuvchilar</h1>
          <p className="text-muted-foreground text-sm mt-1">{users.length} ta foydalanuvchi</p>
        </div>
        <button onClick={openCreate} className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90">
          + Yangi foydalanuvchi
        </button>
      </div>

      <div className="bg-card border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left px-4 py-3 text-muted-foreground font-medium">Ism</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium">Email</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium">Rol</th>
              <th className="text-left px-4 py-3 text-muted-foreground font-medium">Sana</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-b last:border-0 hover:bg-muted/20">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-semibold text-xs">
                      {u.name.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
                    </div>
                    <span className="font-medium text-foreground">{u.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${ROLE_COLORS[u.role] ?? "bg-gray-100 text-gray-700"}`}>
                    {ROLES[u.role as keyof typeof ROLES] ?? u.role}
                  </span>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(u.created_at).toLocaleDateString("uz")}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2 justify-end">
                    <button onClick={() => openEdit(u)} className="text-xs px-3 py-1.5 border rounded-lg hover:bg-muted">Tahrirlash</button>
                    {u.role !== "admin" && (
                      <button onClick={() => handleDelete(u)} className="text-xs px-3 py-1.5 border border-destructive/30 text-destructive rounded-lg hover:bg-destructive/10">O'chirish</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <Modal title={modal === "create" ? "Yangi foydalanuvchi" : "Foydalanuvchini tahrirlash"} onClose={() => setModal(null)}>
          <div className="space-y-4">
            {modal === "create" && (
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Email</label>
                <input className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} placeholder="email@maktab.uz" />
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Ism</label>
              <input className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="To'liq ism" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Rol</label>
              <select className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.role} onChange={e => setForm(f => ({...f, role: e.target.value}))}>
                <option value="teacher">O'qituvchi</option>
                <option value="parent">Ota-ona</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{modal === "edit" ? "Yangi parol (ixtiyoriy)" : "Parol"}</label>
              <input type="password" className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))} placeholder="••••••••" />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2 border rounded-lg text-sm hover:bg-muted">Bekor qilish</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-60">
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
