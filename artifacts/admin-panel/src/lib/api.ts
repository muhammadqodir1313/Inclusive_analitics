const BASE = import.meta.env.BASE_URL;
const API = `${window.location.origin}/api`;

function getToken() {
  return localStorage.getItem("admin_token");
}

function headers(extra?: Record<string, string>) {
  const token = getToken();
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra,
  };
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method,
    headers: headers(),
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: number; name: string; email: string; role: string } }>(
      "POST", "/auth/login", { email, password }
    ),
  me: () => request<{ id: number; name: string; email: string; role: string }>("GET", "/auth/me"),
  stats: () => request<any>("GET", "/admin/stats"),
  users: () => request<any[]>("GET", "/admin/users"),
  createUser: (data: any) => request<any>("POST", "/admin/users", data),
  updateUser: (id: number, data: any) => request<any>("PUT", `/admin/users/${id}`, data),
  deleteUser: (id: number) => request<any>("DELETE", `/admin/users/${id}`),
  students: () => request<any[]>("GET", "/admin/students"),
  createStudent: (data: any) => request<any>("POST", "/students", data),
  updateStudent: (id: number, data: any) => request<any>("PUT", `/students/${id}`, data),
  deleteStudent: (id: number) => request<any>("DELETE", `/students/${id}`),
  addMetrics: (studentId: number, data: any) => request<any>("POST", `/students/${studentId}/metrics`, data),
  teachers: async () => {
    const users = await request<any[]>("GET", "/admin/users");
    return users.filter((u) => u.role === "teacher");
  },
};
