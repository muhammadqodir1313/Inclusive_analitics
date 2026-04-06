import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
} from "react";
import { User } from "@/models/user";
import { Student } from "@/models/student";
import { getMockUser, getMockStudents } from "@/services/mockDataService";

interface AppContextType {
  user: User | null;
  students: Student[];
  selectedStudent: Student | null;
  isAuthenticated: boolean;
  login: (email: string, _password: string) => Promise<void>;
  logout: () => void;
  selectStudent: (student: Student) => void;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = async (email: string, _password: string) => {
    await new Promise((res) => setTimeout(res, 800));
    if (!email.includes("@")) {
      throw new Error("Invalid email address");
    }
    const mockUser = getMockUser();
    const mockStudents = getMockStudents();
    setUser({ ...mockUser, email });
    setStudents(mockStudents);
    setSelectedStudent(mockStudents[0]);
    setIsAuthenticated(true);
  };

  const logout = () => {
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
