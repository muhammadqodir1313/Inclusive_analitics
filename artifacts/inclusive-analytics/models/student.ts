import { HistoryEntry } from "./historyEntry";

export interface Student {
  id: string;
  name: string;
  age: number;
  grade: string;
  academic: number;
  participation: number;
  social: number;
  communication: number;
  independence: number;
  history: HistoryEntry[];
}
