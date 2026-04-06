import { Student } from "@/models/student";
import { User } from "@/models/user";

const getBaseUrl = () => {
  const domain = process.env["EXPO_PUBLIC_DOMAIN"];
  if (domain) return `https://${domain}/api`;
  return "http://localhost:8080/api";
};

let _token: string | null = null;

export function setToken(t: string | null) { _token = t; }
export function getToken() { return _token; }

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${getBaseUrl()}${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(_token ? { Authorization: `Bearer ${_token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json();
}

interface RawStudent {
  id: number;
  name: string;
  age: number;
  grade: string;
  diagnosis: string | null;
  teacher_name: string | null;
  history: Array<{
    recorded_at: string;
    academic: string | number;
    participation: string | number;
    social: string | number;
    communication: string | number;
    independence: string | number;
  }>;
}

function mapStudent(raw: RawStudent): Student {
  const last = raw.history[raw.history.length - 1];
  return {
    id: String(raw.id),
    name: raw.name,
    age: raw.age,
    grade: raw.grade,
    academic: last ? Number(last.academic) : 0.5,
    participation: last ? Number(last.participation) : 0.5,
    social: last ? Number(last.social) : 0.5,
    communication: last ? Number(last.communication) : 0.5,
    independence: last ? Number(last.independence) : 0.5,
    history: raw.history.map((h) => ({
      date: h.recorded_at,
      academic: Number(h.academic),
      participation: Number(h.participation),
      social: Number(h.social),
      communication: Number(h.communication),
      independence: Number(h.independence),
    })),
  };
}

export const authApi = {
  login: async (email: string, password: string) => {
    const res = await request<{ token: string; user: { id: number; name: string; email: string; role: string } }>(
      "POST", "/auth/login", { email, password }
    );
    setToken(res.token);
    return res;
  },
  me: () => request<{ id: number; name: string; email: string; role: string }>("GET", "/auth/me"),
};

export const studentsApi = {
  list: async (): Promise<Student[]> => {
    const rows = await request<RawStudent[]>("GET", "/admin/students");
    return rows.map(mapStudent);
  },
};
