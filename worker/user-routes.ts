import { Hono } from "hono";
import type { Env } from './core-utils';
import { UserEntity, ChatBoardEntity, TransactionEntity, CategoryEntity, BudgetEntity } from "./entities";
import { ok, bad, notFound, isStr, Index } from './core-utils';
import { z } from 'zod';
import type { Transaction, Category, Budget } from "@shared/types";
import { format } from "date-fns";
const transactionSchema = z.object({
  type: z.enum(["income", "expense"]),
  amount: z.number().int().positive(),
  category: z.string().min(1),
  description: z.string().min(1),
  date: z.string().datetime(),
});
const categorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["income", "expense"]),
});
const budgetSchema = z.object({
  categoryId: z.string().min(1),
  amount: z.number().int().positive(),
});
export function userRoutes(app: Hono<{ Bindings: Env }>) {
  app.get('/api/test', (c) => c.json({ success: true, data: { name: 'CF Workers Demo' }}));
  // TRANSACTIONS
  app.get('/api/transactions', async (c) => {
    const { items } = await TransactionEntity.list(c.env);
    return ok(c, items);
  });
  app.post('/api/transactions', async (c) => {
    const body = await c.req.json();
    const parsed = transactionSchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid transaction data');
    }
    const newTransaction: Transaction = {
      id: crypto.randomUUID(),
      ...parsed.data,
    };
    const created = await TransactionEntity.create(c.env, newTransaction);
    return ok(c, created);
  });
  app.put('/api/transactions/:id', async (c) => {
    const id = c.req.param('id');
    const body = await c.req.json();
    const parsed = transactionSchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid transaction data');
    }
    const entity = new TransactionEntity(c.env, id);
    if (!(await entity.exists())) {
      return notFound(c, 'Transaction not found');
    }
    const updatedTransactionData: Transaction = {
      id,
      ...parsed.data,
    };
    await entity.save(updatedTransactionData);
    return ok(c, updatedTransactionData);
  });
  app.delete('/api/transactions/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await TransactionEntity.delete(c.env, id);
    if (!deleted) {
      return notFound(c, 'Transaction not found');
    }
    return ok(c, { id, deleted });
  });
  // CATEGORIES
  app.get('/api/categories', async (c) => {
    await CategoryEntity.ensureSeed(c.env);
    const { items } = await CategoryEntity.list(c.env);
    return ok(c, items);
  });
  app.post('/api/categories', async (c) => {
    const body = await c.req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid category data');
    }
    const newCategory: Category = {
      id: crypto.randomUUID(),
      ...parsed.data,
    };
    const created = await CategoryEntity.create(c.env, newCategory);
    return ok(c, created);
  });
  app.put('/api/categories/:id', async (c) => {
    const id = c.req.param('id');
    const body = await c.req.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid category data');
    }
    const entity = new CategoryEntity(c.env, id);
    if (!(await entity.exists())) {
      return notFound(c, 'Category not found');
    }
    const updatedCategoryData: Category = { id, ...parsed.data };
    await entity.save(updatedCategoryData);
    return ok(c, updatedCategoryData);
  });
  app.delete('/api/categories/:id', async (c) => {
    const id = c.req.param('id');
    const deleted = await CategoryEntity.delete(c.env, id);
    if (!deleted) {
      return notFound(c, 'Category not found');
    }
    return ok(c, { id, deleted });
  });
  // BUDGETS
  app.get('/api/budgets', async (c) => {
    const { items } = await BudgetEntity.list(c.env);
    return ok(c, items);
  });
  app.post('/api/budgets', async (c) => {
    const body = await c.req.json();
    const parsed = budgetSchema.safeParse(body);
    if (!parsed.success) {
      return bad(c, 'Invalid budget data');
    }
    const { categoryId, amount } = parsed.data;
    const categoryEntity = new CategoryEntity(c.env, categoryId);
    if (!(await categoryEntity.exists())) {
      return notFound(c, 'Category not found');
    }
    const category = await categoryEntity.getState();
    const month = format(new Date(), "yyyy-MM");
    const budgetId = `${month}:${categoryId}`;
    const budget: Budget = {
      id: budgetId,
      categoryId,
      categoryName: category.name,
      amount,
      month,
    };
    const budgetEntity = new BudgetEntity(c.env, budgetId);
    const isNew = !(await budgetEntity.exists());
    await budgetEntity.save(budget);
    if (isNew) {
      const index = new Index<string>(c.env, BudgetEntity.indexName);
      await index.add(budgetId);
    }
    return ok(c, budget);
  });
  // USERS
  app.get('/api/users', async (c) => {
    await UserEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await UserEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.post('/api/users', async (c) => {
    const { name } = (await c.req.json()) as { name?: string };
    if (!name?.trim()) return bad(c, 'name required');
    return ok(c, await UserEntity.create(c.env, { id: crypto.randomUUID(), name: name.trim() }));
  });
  // CHATS
  app.get('/api/chats', async (c) => {
    await ChatBoardEntity.ensureSeed(c.env);
    const cq = c.req.query('cursor');
    const lq = c.req.query('limit');
    const page = await ChatBoardEntity.list(c.env, cq ?? null, lq ? Math.max(1, (Number(lq) | 0)) : undefined);
    return ok(c, page);
  });
  app.post('/api/chats', async (c) => {
    const { title } = (await c.req.json()) as { title?: string };
    if (!title?.trim()) return bad(c, 'title required');
    const created = await ChatBoardEntity.create(c.env, { id: crypto.randomUUID(), title: title.trim(), messages: [] });
    return ok(c, { id: created.id, title: created.title });
  });
  // MESSAGES
  app.get('/api/chats/:chatId/messages', async (c) => {
    const chat = new ChatBoardEntity(c.env, c.req.param('chatId'));
    if (!await chat.exists()) return notFound(c, 'chat not found');
    return ok(c, await chat.listMessages());
  });
  app.post('/api/chats/:chatId/messages', async (c) => {
    const chatId = c.req.param('chatId');
    const { userId, text } = (await c.req.json()) as { userId?: string; text?: string };
    if (!isStr(userId) || !text?.trim()) return bad(c, 'userId and text required');
    const chat = new ChatBoardEntity(c.env, chatId);
    if (!await chat.exists()) return notFound(c, 'chat not found');
    return ok(c, await chat.sendMessage(userId, text.trim()));
  });
  // DELETE: Users
  app.delete('/api/users/:id', async (c) => ok(c, { id: c.req.param('id'), deleted: await UserEntity.delete(c.env, c.req.param('id')) }));
  app.post('/api/users/deleteMany', async (c) => {
    const { ids } = (await c.req.json()) as { ids?: string[] };
    const list = ids?.filter(isStr) ?? [];
    if (list.length === 0) return bad(c, 'ids required');
    return ok(c, { deletedCount: await UserEntity.deleteMany(c.env, list), ids: list });
  });
  // DELETE: Chats
  app.delete('/api/chats/:id', async (c) => ok(c, { id: c.req.param('id'), deleted: await ChatBoardEntity.delete(c.env, c.req.param('id')) }));
  app.post('/api/chats/deleteMany', async (c) => {
    const { ids } = (await c.req.json()) as { ids?: string[] };
    const list = ids?.filter(isStr) ?? [];
    if (list.length === 0) return bad(c, 'ids required');
    return ok(c, { deletedCount: await ChatBoardEntity.deleteMany(c.env, list), ids: list });
  });
}