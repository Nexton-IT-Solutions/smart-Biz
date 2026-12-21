import { request } from '../../api/client';
import type { Role } from '../auth/api';

export type StaffStatus = 'ACTIVE' | 'DISABLED' | 'TEMPORARY_PASSWORD';

export interface StaffMember {
  id: string;
  fullName: string;
  email?: string;
  phone?: string | null;
  role?: Role;
  status: StaffStatus;
  mustChangePassword?: boolean;
  temporaryPasswordExpiresAt?: string;
  canAddProducts: boolean;
  canRecordExpenses: boolean;
}

export interface NewStaffInput {
  fullName: string;
  email: string;
  phone?: string;
}

type Raw = Record<string, unknown>;

function asRecord(value: unknown): Raw {
  return value !== null && typeof value === 'object' ? (value as Raw) : {};
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value !== '' ? value : undefined;
}

function normalizeMember(raw: unknown): StaffMember {
  const member = asRecord(raw);
  const rawStatus = asString(member.status);
  const disabled = member.disabled === true || member.active === false || member.isActive === false || rawStatus === 'DISABLED';
  const mustChange = member.mustChangePassword === true;
  const temporary = rawStatus === 'TEMPORARY_PASSWORD' || mustChange;

  return {
    id: asString(member.id) ?? asString(member.userId) ?? '',
    fullName: asString(member.fullName) ?? asString(member.name) ?? 'Staff member',
    email: asString(member.email),
    phone: asString(member.phone) ?? null,
    role: member.role === 'OWNER' || member.role === 'CASHIER' || member.role === 'ADMIN' ? member.role : undefined,
    status: disabled ? 'DISABLED' : temporary ? 'TEMPORARY_PASSWORD' : 'ACTIVE',
    mustChangePassword: mustChange ? true : undefined,
    temporaryPasswordExpiresAt: asString(member.temporaryPasswordExpiresAt) ?? asString(member.tempPasswordExpiresAt),
    canAddProducts: member.canAddProducts === true,
    canRecordExpenses: member.canRecordExpenses === true,
  };
}

export async function getStaff(): Promise<StaffMember[]> {
  const raw: unknown = await request('/staff', { fallbackError: 'Could not load your staff' });
  const record = asRecord(raw);
  const list = Array.isArray(raw) ? raw : Array.isArray(record.content) ? record.content : Array.isArray(record.staff) ? record.staff : [];

  return list.map(normalizeMember);
}

export function createStaff(input: NewStaffInput): Promise<StaffMember> {
  return request<StaffMember>('/staff', { method: 'POST', body: input, fallbackError: 'Could not add the cashier' }).then(normalizeMember);
}

export function disableStaff(id: string): Promise<StaffMember> {
  return request<StaffMember>(`/staff/${id}/disable`, { method: 'POST', fallbackError: 'Could not disable this staff member' }).then(normalizeMember);
}

export function enableStaff(id: string): Promise<StaffMember> {
  return request<StaffMember>(`/staff/${id}/enable`, { method: 'POST', fallbackError: 'Could not enable this staff member' }).then(normalizeMember);
}

export function updateStaffPermissions(id: string, permissions: { canAddProducts: boolean; canRecordExpenses: boolean }): Promise<StaffMember> {
  return request<StaffMember>(`/staff/${id}/permissions`, { method: 'PUT', body: permissions, fallbackError: 'Could not save the permissions' }).then(normalizeMember);
}
