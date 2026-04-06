import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Student {
  id: number; name: string; age: number; grade: string; diagnosis: string | null;
  teacher_name: string | null; teacher_id: number | null;
  history: Array<{ recorded_at: string; academic: number; participation: number; social: number; communication: number; independence: number }>;
}

function iaei(s: Student) {
  const last = s.history[s.history.length - 1];
  if (!last) return null;
  const v = 0.25*last.academic + 0.2*last.participation + 0.2*last.social + 0.2*last.communication + 0.15*last.independence;
  const level = v < 0.4 ? "Past" : v < 0.7 ? "O'rta" : "Yuqori";
  const color = v < 0.4 ? "bg-red-100 text-red-700" : v < 0.7 ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700";
  return { v: Math.round(v * 100), level, color };
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card rounded-xl border shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b sticky top-0 bg-card">
          <h3 className="font-semibold text-foreground">{title}</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export default function Students() {
  const [students, setStudents] = useState<Student[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<"create" | "edit" | "metrics" | null>(null);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState({ name: "", age: "9", grade: "3-sinf", diagnosis: "", teacher_id: "" });
  const [metricsForm, setMetricsForm] = useState({ academic: "0.5", participation: "0.5", social: "0.5", communication: "0.5", independence: "0.5", notes: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => {
    Promise.all([api.students(), api.teachers()])
      .then(([s, t]) => { setStudents(s); setTeachers(t); })
      .finally(() => setLoading(false));
  };
  useEffect(() => { load(); }, []);

  function openCreate() {
    setForm({ name: "", age: "9", grade: "3-sinf", diagnosis: "", teacher_id: teachers[0]?.id?.toString() ?? "" });
    setError("");
    setModal("create");
  }

  function openEdit(s: Student) {
    setEditing(s);
    setForm({ name: s.name, age: String(s.age), grade: s.grade, diagnosis: s.diagnosis ?? "", teacher_id: String(s.teacher_id ?? "") });
    setError("");
    setModal("edit");
  }

  function openMetrics(s: Student) {
    setEditing(s);
    setMetricsForm({ academic: "0.5", participation: "0.5", social: "0.5", communication: "0.5", independence: "0.5", notes: "" });
    setError("");
    setModal("metrics");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      const data = { ...form, age: parseInt(form.age), teacher_id: parseInt(form.teacher_id) || null };
      if (modal === "create") {
        await api.createStudent(data);
      } else if (editing) {
        await api.updateStudent(editing.id, data);
      }
      setModal(null);
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveMetrics() {
    if (!editing) return;
    setSaving(true);
    setError("");
    try {
      const data = {
        academic: parseFloat(metricsForm.academic),
        participation: parseFloat(metricsForm.participation),
        social: parseFloat(metricsForm.social),
        communication: parseFloat(metricsForm.communication),
        independence: parseFloat(metricsForm.independence),
        notes: metricsForm.notes || null,
      };
      await api.addMetrics(editing.id, data);
      setModal(null);
      load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(s: Student) {
    if (!confirm(`${s.name}ni o'chirmoqchimisiz?`)) return;
    await api.deleteStudent(s.id);
    load();
  }

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const MetricSlider = ({ label, field }: { label: string; field: keyof typeof metricsForm }) => (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <label className="text-foreground">{label}</label>
        <span className="font-semibold text-primary">{Math.round(parseFloat(metricsForm[field] as string) * 100)}%</span>
      </div>
      <input type="range" min="0" max="1" step="0.01" value={metricsForm[field]} onChange={e => setMetricsForm(f => ({...f, [field]: e.target.value}))} className="w-full accent-primary" />
    </div>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">O'quvchilar</h1>
          <p className="text-muted-foreground text-sm mt-1">{students.length} ta o'quvchi</p>
        </div>
        <button onClick={openCreate} className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-semibold hover:opacity-90">
          + Yangi o'quvchi
        </button>
      </div>

      <div className="grid gap-4">
        {students.map((s) => {
          const score = iaei(s);
          return (
            <div key={s.id} className="bg-card border rounded-xl p-5">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {s.name.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap">
                    <h3 className="font-semibold text-foreground">{s.name}</h3>
                    {score && (
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${score.color}`}>
                        IFSI: {score.v}% · {score.level}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{s.age} yosh · {s.grade}</p>
                  {s.diagnosis && <p className="text-xs text-muted-foreground mt-0.5">{s.diagnosis}</p>}
                  {s.teacher_name && <p className="text-xs text-muted-foreground mt-0.5">O'qituvchi: {s.teacher_name}</p>}
                  {score && (
                    <div className="flex gap-3 mt-2 flex-wrap">
                      {Object.entries({ "Akademik": score.v }).map(([k, v]) => null)}
                      <p className="text-xs text-muted-foreground">{s.history.length} ta metrik yozuv · Oxirgi: {s.history.length > 0 ? new Date(s.history[s.history.length-1].recorded_at).toLocaleDateString("uz") : "—"}</p>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => openMetrics(s)} className="text-xs px-3 py-1.5 bg-accent/15 text-accent border border-accent/30 rounded-lg hover:bg-accent/25 font-medium">+ Metrik</button>
                  <button onClick={() => openEdit(s)} className="text-xs px-3 py-1.5 border rounded-lg hover:bg-muted">Tahrirlash</button>
                  <button onClick={() => handleDelete(s)} className="text-xs px-3 py-1.5 border border-destructive/30 text-destructive rounded-lg hover:bg-destructive/10">O'chirish</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {(modal === "create" || modal === "edit") && (
        <Modal title={modal === "create" ? "Yangi o'quvchi" : "O'quvchini tahrirlash"} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">To'liq ism</label>
              <input className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} placeholder="Familiya Ismi" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Yosh</label>
                <input type="number" className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.age} onChange={e => setForm(f => ({...f, age: e.target.value}))} min="5" max="18" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Sinf</label>
                <input className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.grade} onChange={e => setForm(f => ({...f, grade: e.target.value}))} placeholder="3-sinf" />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Tashxis</label>
              <input className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.diagnosis} onChange={e => setForm(f => ({...f, diagnosis: e.target.value}))} placeholder="Ixtiyoriy" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">O'qituvchi</label>
              <select className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background" value={form.teacher_id} onChange={e => setForm(f => ({...f, teacher_id: e.target.value}))}>
                <option value="">Tanlanmagan</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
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

      {modal === "metrics" && editing && (
        <Modal title={`Metrik qo'shish: ${editing.name}`} onClose={() => setModal(null)}>
          <div className="space-y-4">
            <MetricSlider label="Akademik rivojlanish" field="academic" />
            <MetricSlider label="Ishtirok etish" field="participation" />
            <MetricSlider label="Ijtimoiy moslashuv" field="social" />
            <MetricSlider label="Muloqot faolligi" field="communication" />
            <MetricSlider label="Mustaqillik" field="independence" />
            <div>
              <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Izoh (ixtiyoriy)</label>
              <textarea className="w-full mt-1.5 px-3 py-2 border rounded-lg text-sm bg-background resize-none" rows={3} value={metricsForm.notes} onChange={e => setMetricsForm(f => ({...f, notes: e.target.value}))} placeholder="Baholash izohi..." />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => setModal(null)} className="flex-1 py-2 border rounded-lg text-sm hover:bg-muted">Bekor qilish</button>
              <button onClick={handleSaveMetrics} disabled={saving} className="flex-1 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90 disabled:opacity-60">
                {saving ? "Saqlanmoqda..." : "Saqlash"}
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
