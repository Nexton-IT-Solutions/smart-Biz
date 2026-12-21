import { request } from '../../api/client';

export interface Customer {
  id: string;
  name: string;
  phone: string | null;
  // what they owe the business on credit, in cedis (0 when settled)
  balance: number;
  createdAt?: string;
}

export interface CustomerInput {
  name: string;
  phone?: string;
}

export type RepaymentMethod = 'CASH' | 'MOBILE_MONEY';

export interface RepaymentInput {
  amount: number;
  method: RepaymentMethod;
  // one id per repayment attempt, reused on retry like a sale's
  transactionId: string;
}

export interface CustomerTransaction {
  id: string;
  kind: 'credit_sale' | 'repayment' | string;
  // always a positive figure; the kind says which way it moves the balance
  amount: number;
  method?: string;
  receiptNumber?: string;
  saleId?: string;
  dueDate?: string | null;
  voided: boolean;
  createdAt?: string;
}

export interface Debtor extends Customer {
  overdueAmount: number;
  isOverdue: boolean;
}

export const CUSTOMERS_PAGE_SIZE = 20;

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

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function normalizeCustomer(raw: unknown): Customer {
  const customer = asRecord(raw);

  return {
    id: asString(customer.id) ?? '',
    name: asString(customer.name) ?? asString(customer.fullName) ?? 'Customer',
    phone: asString(customer.phone) ?? null,
    balance: asNumber(customer.balance) ?? asNumber(customer.balanceOwed) ?? asNumber(customer.amountOwed) ?? asNumber(customer.debt) ?? 0,
    createdAt: asString(customer.createdAt),
  };
}

function pageOf(raw: unknown, page: number, list: unknown[]) {
  const record = asRecord(raw);
  const totalPages =
    asNumber(record.totalPages) ??
    (asNumber(record.totalElements) !== undefined
      ? Math.ceil((asNumber(record.totalElements) as number) / CUSTOMERS_PAGE_SIZE)
      : list.length < CUSTOMERS_PAGE_SIZE
        ? page + 1
        : page + 2);

  return { page: asNumber(record.page) ?? page, totalPages };
}

export async function getCustomersPage(search: string, hasDebt: boolean, page: number): Promise<{ customers: Customer[]; page: number; totalPages: number }> {
  const params = new URLSearchParams({ page: String(page), size: String(CUSTOMERS_PAGE_SIZE) });
  if (search.trim()) params.set('search', search.trim());
  params.set('hasDebt', String(hasDebt));

  const raw: unknown = await request(`/customers?${params}`, { fallbackError: 'Could not load your customers' });
  const record = asRecord(raw);
  const list = Array.isArray(raw) ? raw : asArray(record.content ?? record.customers ?? record.items ?? record.data);

  return { customers: list.map(normalizeCustomer), ...pageOf(raw, page, list) };
}

export async function getCustomers(search = ''): Promise<Customer[]> {
  const result = await getCustomersPage(search, false, 0);

  return result.customers;
}

export async function getCustomer(id: string): Promise<Customer> {
  const raw: unknown = await request(`/customers/${id}`, { fallbackError: 'Could not load this customer' });
  const record = asRecord(raw);

  return normalizeCustomer(record.customer ?? raw);
}

export function createCustomer(input: CustomerInput): Promise<Customer> {
  return request<Customer>('/customers', { method: 'POST', body: input, fallbackError: 'Could not add the customer' }).then(normalizeCustomer);
}

export function updateCustomer(id: string, input: CustomerInput): Promise<Customer> {
  return request<Customer>(`/customers/${id}`, { method: 'PUT', body: input, fallbackError: 'Could not save the customer' }).then(normalizeCustomer);
}

function normalizeTransaction(raw: unknown): CustomerTransaction {
  const entry = asRecord(raw);
  const sale = asRecord(entry.sale);
  const typeText = `${asString(entry.type) ?? asString(entry.kind) ?? asString(entry.transactionType) ?? ''}`.toLowerCase();
  const kind = typeText.includes('repay') ? 'repayment' : typeText.includes('credit') || typeText.includes('sale') ? 'credit_sale' : typeText || 'credit_sale';

  return {
    id: asString(entry.id) ?? asString(entry.transactionId) ?? '',
    kind,
    amount: Math.abs(asNumber(entry.amount) ?? asNumber(entry.totalAmount) ?? 0),
    method: asString(entry.method) ?? asString(entry.paymentMethod),
    receiptNumber: asString(entry.receiptNumber) ?? asString(sale.receiptNumber),
    saleId: asString(entry.saleId) ?? asString(sale.id) ?? (kind === 'credit_sale' ? asString(entry.referenceId) : undefined),
    dueDate: asString(entry.dueDate) ?? asString(sale.dueDate) ?? null,
    voided: entry.voided === true || entry.isVoided === true || entry.status === 'VOIDED' || sale.voided === true,
    createdAt: asString(entry.createdAt),
  };
}

export async function getCustomerTransactions(id: string, page: number): Promise<{ transactions: CustomerTransaction[]; page: number; totalPages: number }> {
  const raw: unknown = await request(`/customers/${id}/transactions?page=${page}&size=${CUSTOMERS_PAGE_SIZE}`, {
    fallbackError: 'Could not load the statement',
  });
  const record = asRecord(raw);
  const list = Array.isArray(raw) ? raw : asArray(record.content ?? record.transactions ?? record.items ?? record.data);

  return { transactions: list.map(normalizeTransaction), ...pageOf(raw, page, list) };
}

export function createRepayment(id: string, input: RepaymentInput): Promise<Customer> {
  return request<Customer>(`/customers/${id}/repayments`, { method: 'POST', body: input, timeoutMs: 60_000, fallbackError: 'Could not record the repayment' }).then(
    (customer) => normalizeCustomer(customer),
  );
}

export async function getDebtors(): Promise<Debtor[]> {
  const raw: unknown = await request('/customers/debtors', { fallbackError: 'Could not load your debtors' });
  const record = asRecord(raw);
  const list = Array.isArray(raw) ? raw : asArray(record.content ?? record.debtors ?? record.items ?? record.data);

  return list
    .map((entry) => {
      const customer = normalizeCustomer(entry);
      const row = asRecord(entry);
      const isOverdue = row.isOverdue === true || row.hasOverdue === true || row.overdue === true;

      return {
        ...customer,
        overdueAmount: asNumber(row.overdueAmount) ?? (isOverdue ? customer.balance : 0),
        isOverdue,
      };
    })
    .sort((a, b) => b.balance - a.balance);
}
