import { request } from '../../api/client';
import type { DiscountMode } from './cart';

export type PaymentMethod = 'CASH' | 'MOBILE_MONEY' | 'CREDIT';

export interface SaleItemInput {
  productId: string;
  quantity: number;
}

export interface SaleInput {
  // one id per sale attempt: retries of the same sale reuse it, so the
  // server can return the original sale instead of charging twice
  transactionId: string;
  items: SaleItemInput[];
  paymentMethod: PaymentMethod;
  amountReceived?: number;
  momoTransactionId?: string;
  // required when the payment method is CREDIT
  customerId?: string;
  dueDate?: string | null;
  discount?: { mode: DiscountMode; value: number };
}

export interface SaleItem {
  productId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalAmount?: number;
}

// the server's figures are the final ones; the on-screen totals are a preview
export interface Sale {
  id?: string;
  receiptNumber?: string;
  transactionId?: string;
  paymentMethod?: PaymentMethod;
  discountAmount?: number;
  subtotalAmount?: number;
  totalAmount?: number;
  changeDue?: number;
  amountReceived?: number;
  momoReference?: string;
  customerId?: string;
  customerName?: string;
  // the customer's balance after a credit sale, when the server sends it
  customerBalance?: number;
  dueDate?: string | null;
  cashierId?: string;
  cashierName?: string;
  items: SaleItem[];
  voided: boolean;
  voidReason?: string;
  voidedBy?: string;
  voidedAt?: string;
  createdAt?: string;
}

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

function normalizeItem(raw: unknown): SaleItem {
  const item = asRecord(raw);

  return {
    productId: asString(item.productId) ?? asString(item.id),
    name: asString(item.name) ?? asString(item.productName) ?? 'Item',
    quantity: asNumber(item.quantity) ?? 0,
    unitPrice: asNumber(item.unitPrice) ?? asNumber(item.price) ?? 0,
    totalAmount: asNumber(item.totalAmount) ?? asNumber(item.lineTotal),
  };
}

// the exact field names are the server's to choose; accept the usual spellings
function normalizeSale(raw: unknown): Sale {
  const sale = asRecord(raw);
  const customer = asRecord(sale.customer);
  const cashier = asRecord(sale.cashier);
  const voidedBy = asRecord(sale.voidedBy);
  const items = asArray(sale.items ?? sale.lines ?? sale.saleItems).map(normalizeItem);
  const method = asString(sale.paymentMethod);
  const totalAmount = asNumber(sale.totalAmount) ?? asNumber(sale.total);

  return {
    id: asString(sale.id),
    receiptNumber: asString(sale.receiptNumber) ?? asString(sale.receiptNo) ?? asString(sale.saleNumber),
    transactionId: asString(sale.transactionId),
    paymentMethod: method === 'CASH' || method === 'MOBILE_MONEY' || method === 'CREDIT' ? method : undefined,
    discountAmount: asNumber(sale.discountAmount),
    subtotalAmount: asNumber(sale.subtotalAmount) ?? asNumber(sale.subtotal),
    totalAmount,
    changeDue: asNumber(sale.changeDue),
    amountReceived: asNumber(sale.amountReceived),
    momoReference: asString(sale.momoReference) ?? asString(sale.momoTransactionId),
    customerId: asString(sale.customerId) ?? asString(customer.id),
    customerName: asString(sale.customerName) ?? asString(customer.name),
    customerBalance: asNumber(sale.customerBalance) ?? asNumber(sale.balanceOwed) ?? asNumber(sale.newBalance) ?? asNumber(customer.balance),
    dueDate: asString(sale.dueDate) ?? null,
    cashierId: asString(sale.cashierId) ?? asString(cashier.id) ?? asString(cashier.userId),
    cashierName: asString(sale.cashierName) ?? asString(cashier.fullName) ?? asString(cashier.name),
    items,
    voided: sale.voided === true || sale.isVoided === true || sale.status === 'VOIDED',
    voidReason: asString(sale.voidReason) ?? asString(sale.voidedReason),
    voidedBy: asString(sale.voidedByName) ?? asString(voidedBy.fullName) ?? asString(voidedBy.name) ?? (typeof sale.voidedBy === 'string' ? sale.voidedBy : undefined),
    voidedAt: asString(sale.voidedAt),
    createdAt: asString(sale.createdAt),
  };
}

export function createSale(input: SaleInput): Promise<Sale> {
  return request<Sale>('/sales', {
    method: 'POST',
    body: input,
    // a sale must never be sent twice by the client, so a dropped request
    // surfaces as an error for a manual retry with the same transactionId
    timeoutMs: 60_000,
    fallbackError: 'Could not record the sale',
  }).then((sale) => (sale && (sale as unknown as Raw).items === undefined && (sale as unknown as Raw).id ? normalizeSale(sale) : sale));
}

export interface SaleFilters {
  from?: string;
  to?: string;
  paymentMethod?: PaymentMethod | '';
  cashierId?: string;
  voided?: boolean;
}

export interface SalesPage {
  sales: Sale[];
  // zero-based, as the API pages
  page: number;
  totalPages: number;
}

export const SALES_PAGE_SIZE = 20;

export async function getSales(filters: SaleFilters, page: number): Promise<SalesPage> {
  const params = new URLSearchParams({ page: String(page), size: String(SALES_PAGE_SIZE) });
  if (filters.from) params.set('from', filters.from);
  if (filters.to) params.set('to', filters.to);
  if (filters.paymentMethod) params.set('paymentMethod', filters.paymentMethod);
  if (filters.cashierId) params.set('cashierId', filters.cashierId);
  params.set('voided', String(filters.voided ?? false));

  const raw: unknown = await request(`/sales?${params}`, { fallbackError: 'Could not load your sales' });
  const record = asRecord(raw);
  const list = Array.isArray(raw) ? raw : asArray(record.content ?? record.sales ?? record.items ?? record.data);
  const totalPages =
    asNumber(record.totalPages) ??
    (asNumber(record.totalElements) !== undefined ? Math.ceil((asNumber(record.totalElements) as number) / SALES_PAGE_SIZE) : list.length < SALES_PAGE_SIZE ? page + 1 : page + 2);

  return { sales: list.map(normalizeSale), page: asNumber(record.page) ?? page, totalPages };
}

export async function getSale(id: string): Promise<Sale> {
  const raw: unknown = await request(`/sales/${id}`, { fallbackError: 'Could not load this sale' });

  return normalizeSale(asRecord(raw).sale ?? raw);
}

export function voidSale(id: string, reason: string): Promise<Sale> {
  return request<Sale>(`/sales/${id}/void`, {
    method: 'POST',
    body: { reason },
    // money-moving: wait for the server, never fire-and-forget
    timeoutMs: 60_000,
    fallbackError: 'Could not void this sale',
  }).then((sale) => normalizeSale(sale));
}
