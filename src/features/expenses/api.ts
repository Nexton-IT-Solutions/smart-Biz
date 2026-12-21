import { request } from '../../api/client';

export interface Expense {
  id: string;
  name: string;
  amount: number;
  categoryId?: string | null;
  categoryName?: string;
  // yyyy-mm-dd
  date: string;
  note?: string;
  createdByName?: string;
  createdAt?: string;
}

export interface ExpenseInput {
  name: string;
  amount: number;
  categoryId?: string | null;
  date: string;
  note?: string;
  // adds only: reused on retry so a dropped request never double-counts
  transactionId?: string;
}

export interface ExpenseCategory {
  id: string;
  name: string;
}

export interface ExpenseSummary {
  total: number;
  count: number;
  byCategory: { categoryId?: string; categoryName: string; total: number }[];
}

export interface ExpenseFilters {
  from?: string;
  to?: string;
  categoryId?: string;
  search?: string;
  createdBy?: string;
}

export const EXPENSES_PAGE_SIZE = 20;

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw {
  return value !== null && typeof value === 'object' ? (value as Raw) : {};
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function listFrom(raw: unknown, keys: string[]): unknown[] {
  if (Array.isArray(raw)) return raw;

  const record = asRecord(raw);
  for (const key of keys) {
    if (Array.isArray(record[key])) return record[key] as unknown[];
  }

  return [];
}

function normalizeExpense(raw: unknown): Expense {
  const expense = asRecord(raw);
  const category = asRecord(expense.category);
  const creator = asRecord(expense.createdBy);

  return {
    id: asString(expense.id) ?? '',
    name: asString(expense.name) ?? 'Expense',
    amount: asNumber(expense.amount) ?? asNumber(expense.totalAmount) ?? 0,
    categoryId: asString(expense.categoryId) ?? asString(category.id) ?? null,
    categoryName: asString(expense.categoryName) ?? asString(category.name),
    date: asString(expense.date) ?? (asString(expense.createdAt)?.slice(0, 10) ?? ''),
    note: asString(expense.note),
    createdByName: asString(expense.createdByName) ?? asString(creator.fullName) ?? asString(creator.name),
    createdAt: asString(expense.createdAt),
  };
}

function normalizeCategory(raw: unknown): ExpenseCategory {
  const category = asRecord(raw);

  return { id: asString(category.id) ?? '', name: asString(category.name) ?? 'Category' };
}

export async function getExpenses(filters: ExpenseFilters, page: number): Promise<{ expenses: Expense[]; page: number; totalPages: number }> {
  const params = new URLSearchParams({ page: String(page), size: String(EXPENSES_PAGE_SIZE) });
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.categoryId) params.set('categoryId', filters.categoryId);
  if (filters.search?.trim()) params.set('search', filters.search.trim());
  if (filters.createdBy) params.set('createdBy', filters.createdBy);

  const raw: unknown = await request(`/expenses?${params}`, { fallbackError: 'Could not load your expenses' });
  const list = listFrom(raw, ['content', 'expenses', 'items', 'data']);
  const record = asRecord(raw);
  const totalPages =
    asNumber(record.totalPages) ??
    (asNumber(record.totalElements) !== undefined ? Math.ceil((asNumber(record.totalElements) as number) / EXPENSES_PAGE_SIZE) : list.length < EXPENSES_PAGE_SIZE ? page + 1 : page + 2);

  return {
    expenses: list.map(normalizeExpense),
    page: asNumber(record.page) ?? page,
    totalPages,
  };
}

export async function getExpense(id: string): Promise<Expense> {
  const raw: unknown = await request(`/expenses/${id}`, { fallbackError: 'Could not load this expense' });
  const record = asRecord(raw);

  return normalizeExpense(record.expense ?? raw);
}

export async function getExpenseSummary(from: string, to: string): Promise<ExpenseSummary> {
  const raw: unknown = await request(`/expenses/summary?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`, {
    fallbackError: 'Could not load the summary',
  });
  const record = asRecord(raw);
  const byCategory = listFrom(raw, ['byCategory', 'categories', 'breakdown']).map((entry) => {
    const row = asRecord(entry);

    return {
      categoryId: asString(row.categoryId) ?? asString(row.id),
      categoryName: asString(row.categoryName) ?? asString(row.name) ?? 'Uncategorised',
      total: asNumber(row.total) ?? asNumber(row.totalAmount) ?? asNumber(row.amount) ?? 0,
    };
  });

  return {
    total: asNumber(record.total) ?? asNumber(record.totalAmount) ?? byCategory.reduce((sum, row) => sum + row.total, 0),
    count: asNumber(record.count) ?? asNumber(record.totalCount) ?? 0,
    byCategory: byCategory.sort((a, b) => b.total - a.total),
  };
}

export function createExpense(input: ExpenseInput): Promise<Expense> {
  return request<Expense>('/expenses', { method: 'POST', body: input, timeoutMs: 60_000, fallbackError: 'Could not add the expense' }).then(normalizeExpense);
}

export function updateExpense(id: string, input: ExpenseInput): Promise<Expense> {
  return request<Expense>(`/expenses/${id}`, { method: 'PUT', body: input, fallbackError: 'Could not save the expense' }).then(normalizeExpense);
}

export function deleteExpense(id: string): Promise<void> {
  return request(`/expenses/${id}`, { method: 'DELETE', fallbackError: 'Could not delete the expense' });
}

export async function getExpenseCategories(): Promise<ExpenseCategory[]> {
  const raw: unknown = await request('/expense-categories', { fallbackError: 'Could not load expense categories' });

  return listFrom(raw, ['content', 'categories', 'items', 'data']).map(normalizeCategory);
}

export function createExpenseCategory(name: string): Promise<ExpenseCategory> {
  return request<ExpenseCategory>('/expense-categories', { method: 'POST', body: { name }, fallbackError: 'Could not create the category' }).then(normalizeCategory);
}

export function updateExpenseCategory(id: string, name: string): Promise<ExpenseCategory> {
  return request<ExpenseCategory>(`/expense-categories/${id}`, { method: 'PUT', body: { name }, fallbackError: 'Could not rename the category' }).then(normalizeCategory);
}

export function deleteExpenseCategory(id: string): Promise<void> {
  return request(`/expense-categories/${id}`, { method: 'DELETE', fallbackError: 'Could not delete the category' });
}
