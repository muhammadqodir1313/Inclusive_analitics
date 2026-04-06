import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AuthProvider, useAuth } from "@/lib/auth";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Users from "@/pages/Users";
import Students from "@/pages/Students";

const queryClient = new QueryClient();

const NAV = [
  { href: "/", label: "Boshqaruv", icon: "📊" },
  { href: "/users", label: "Foydalanuvchilar", icon: "👥" },
  { href: "/students", label: "O'quvchilar", icon: "📚" },
];

function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  return (
    <aside className="w-64 bg-sidebar text-sidebar-foreground flex flex-col min-h-screen shrink-0">
      <div className="p-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-white/20 rounded-xl flex items-center justify-center text-lg">📊</div>
          <div>
            <p className="font-bold text-sm leading-tight">Inklyuziv Analitika</p>
            <p className="text-xs text-white/70">Admin Panel</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {NAV.map((n) => (
          <Link key={n.href} href={n.href}>
            <a className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              (n.href === "/" ? location === "/" : location.startsWith(n.href))
                ? "bg-white/20 font-semibold"
                : "hover:bg-white/10 text-white/80"
            }`}>
              <span>{n.icon}</span>
              {n.label}
            </a>
          </Link>
        ))}
      </nav>
      <div className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-xs font-bold">
            {user?.name?.split(" ").map(n => n[0]).join("").slice(0,2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-white/70 truncate">{user?.email}</p>
          </div>
        </div>
        <button onClick={logout} className="w-full text-xs py-1.5 border border-white/20 rounded-lg text-white/80 hover:bg-white/10 transition-colors">
          Chiqish
        </button>
      </div>
    </aside>
  );
}

function AppLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 overflow-auto bg-background">
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/users" component={Users} />
          <Route path="/students" component={Students} />
        </Switch>
      </main>
    </div>
  );
}

function Inner() {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Login />;
  return <AppLayout />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Inner />
        </WouterRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
