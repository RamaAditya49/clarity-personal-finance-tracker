/**
 * Minimal real-world demo: One Durable Object instance per entity (User, ChatBoard), with Indexes for listing.
 */
import { IndexedEntity } from "./core-utils";
import type { User, Chat, ChatMessage, Transaction, Category, Budget } from "@shared/types";
import { MOCK_CHAT_MESSAGES, MOCK_CHATS, MOCK_USERS } from "@shared/mock-data";
// USER ENTITY: one DO instance per user
export class UserEntity extends IndexedEntity<User> {
  static readonly entityName = "user";
  static readonly indexName = "users";
  static readonly initialState: User = { id: "", name: "" };
  static seedData = MOCK_USERS;
}
// CHAT BOARD ENTITY: one DO instance per chat board, stores its own messages
export type ChatBoardState = Chat & { messages: ChatMessage[] };
const SEED_CHAT_BOARDS: ChatBoardState[] = MOCK_CHATS.map(c => ({
  ...c,
  messages: MOCK_CHAT_MESSAGES.filter(m => m.chatId === c.id),
}));
export class ChatBoardEntity extends IndexedEntity<ChatBoardState> {
  static readonly entityName = "chat";
  static readonly indexName = "chats";
  static readonly initialState: ChatBoardState = { id: "", title: "", messages: [] };
  static seedData = SEED_CHAT_BOARDS;
  async listMessages(): Promise<ChatMessage[]> {
    const { messages } = await this.getState();
    return messages;
  }
  async sendMessage(userId: string, text: string): Promise<ChatMessage> {
    const msg: ChatMessage = { id: crypto.randomUUID(), chatId: this.id, userId, text, ts: Date.now() };
    await this.mutate(s => ({ ...s, messages: [...s.messages, msg] }));
    return msg;
  }
}
// TRANSACTION ENTITY
export class TransactionEntity extends IndexedEntity<Transaction> {
  static readonly entityName = "transaction";
  static readonly indexName = "transactions";
  static readonly initialState: Transaction = {
    id: "",
    type: "expense",
    amount: 0,
    category: "",
    description: "",
    date: new Date().toISOString(),
  };
}
// CATEGORY ENTITY
const SEED_CATEGORIES: Category[] = [
  // Income
  { id: crypto.randomUUID(), name: "Salary", type: "income" },
  { id: crypto.randomUUID(), name: "Freelance", type: "income" },
  { id: crypto.randomUUID(), name: "Investment", type: "income" },
  // Expense
  { id: crypto.randomUUID(), name: "Groceries", type: "expense" },
  { id: crypto.randomUUID(), name: "Rent/Mortgage", type: "expense" },
  { id: crypto.randomUUID(), name: "Utilities", type: "expense" },
  { id: crypto.randomUUID(), name: "Transport", type: "expense" },
  { id: crypto.randomUUID(), name: "Dining Out", type: "expense" },
];
export class CategoryEntity extends IndexedEntity<Category> {
  static readonly entityName = "category";
  static readonly indexName = "categories";
  static readonly initialState: Category = {
    id: "",
    name: "",
    type: "expense",
  };
  static seedData = SEED_CATEGORIES;
}
// BUDGET ENTITY
export class BudgetEntity extends IndexedEntity<Budget> {
  static readonly entityName = "budget";
  static readonly indexName = "budgets";
  static readonly initialState: Budget = {
    id: "",
    categoryId: "",
    categoryName: "",
    amount: 0,
    month: "", // YYYY-MM
  };
}