import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface Stats {
  users: { total: number; byRole: Record<string, number> };
  students: { total: number };
  metrics: { total: number };
}

function StatCard({ label, value, icon, color }: { label: string; value: number | string; icon: string; color: string }) {
  return (
    <div className="bg-card border rounded-xl p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${color}`}>{icon}</div>
      <div>
        <p className="text-2xl font-bold text-foreground">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.stats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-48">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Boshqaruv Paneli</h1>
        <p className="text-muted-foreground text-sm mt-1">Tizim statistikasi va umumiy ko'rinish</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Jami foydalanuvchilar" value={stats?.users.total ?? 0} icon="👥" color="bg-primary/10 text-primary" />
        <StatCard label="O'qituvchilar" value={stats?.users.byRole?.teacher ?? 0} icon="🎓" color="bg-blue-100 text-blue-700" />
        <StatCard label="Ota-onalar" value={stats?.users.byRole?.parent ?? 0} icon="👨‍👩‍👧" color="bg-green-100 text-green-700" />
        <StatCard label="O'quvchilar" value={stats?.students.total ?? 0} icon="📚" color="bg-accent/10 text-accent" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-card border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Foydalanuvchilar taqsimoti</h3>
          <div className="space-y-3">
            {[
              { role: "admin", label: "Adminlar", color: "bg-purple-500" },
              { role: "teacher", label: "O'qituvchilar", color: "bg-primary" },
              { role: "parent", label: "Ota-onalar", color: "bg-green-500" },
            ].map((r) => {
              const count = stats?.users.byRole?.[r.role] ?? 0;
              const total = stats?.users.total ?? 1;
              const pct = Math.round((count / total) * 100);
              return (
                <div key={r.role}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-foreground">{r.label}</span>
                    <span className="text-muted-foreground">{count}</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className={`h-full ${r.color} rounded-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-card border rounded-xl p-5">
          <h3 className="font-semibold text-foreground mb-4">Tizim ma'lumotlari</h3>
          <div className="space-y-3">
            {[
              { label: "Jami o'quvchilar", value: stats?.students.total ?? 0 },
              { label: "Metrik yozuvlar", value: stats?.metrics.total ?? 0 },
              { label: "O'rtacha metrik/o'quvchi", value: stats && stats.students.total ? Math.round((stats.metrics.total ?? 0) / stats.students.total) : 0 },
            ].map((item) => (
              <div key={item.label} className="flex justify-between items-center py-2 border-b last:border-0">
                <span className="text-sm text-muted-foreground">{item.label}</span>
                <span className="font-semibold text-foreground">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
