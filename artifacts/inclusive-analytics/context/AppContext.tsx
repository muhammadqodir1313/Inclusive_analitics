import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";
import { User } from "@/models/user";
import { Student } from "@/models/student";
import { authApi, studentsApi, setToken } from "@/services/apiService";
import { getMockStudents } from "@/services/mockDataService";

interface AppContextType {
  user: User | null;
  students: Student[];
  selectedStudent: Student | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  selectStudent: (student: Student) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, password: string) => {
    try {
      const res = await authApi.login(email, password);
      const apiUser: User = {
        id: String(res.user.id),
        name: res.user.name,
        email: res.user.email,
        role: res.user.role as any,
      };
      setUser(apiUser);
      const apiStudents = await studentsApi.list();
      const list = apiStudents.length > 0 ? apiStudents : getMockStudents();
      setStudents(list);
      setSelectedStudent(list[0]);
      setIsAuthenticated(true);
    } catch {
      // Fallback to mock data if API is unreachable
      const mockStudents = getMockStudents();
      setUser({ id: "1", name: "Aziza Rahimova", email, role: "teacher" as any });
      setStudents(mockStudents);
      setSelectedStudent(mockStudents[0]);
      setIsAuthenticated(true);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    setStudents([]);
    setSelectedStudent(null);
    setIsAuthenticated(false);
  };

  const selectStudent = (student: Student) => {
    setSelectedStudent(student);
  };

  return (
    <AppContext.Provider
      value={{
        user,
        students,
        selectedStudent,
        isAuthenticated,
        login,
        logout,
        selectStudent,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
