export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}
export interface Transaction {
  id: string;
  type: "income" | "expense";
  amount: number; // in cents
  category: string;
  description: string;
  date: string; // ISO 8601 string
}
export interface Category {
  id: string;
  name: string;
  type: "income" | "expense";
}
export interface Budget {
  id: string; // YYYY-MM:categoryId
  categoryId: string;
  categoryName: string;
  amount: number; // in cents
  month: string; // YYYY-MM
}
// Minimal real-world chat example types (shared by frontend and worker)
export interface User {
  id: string;
  name: string;
}
export interface Chat {
  id: string;
  title: string;
}
export interface ChatMessage {
  id: string;
  chatId: string;
  userId: string;
  text: string;
  ts: number; // epoch millis
}