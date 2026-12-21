import { request } from '../../api/client';
import type { Role } from '../auth/api';

export interface Profile {
  userId: string;
  fullName: string;
  email: string;
  phone: string | null;
  location?: string | null;
  businessId: string | null;
  businessName: string | null;
  businessCategory: string | null;
  role: Role;
  emailVerified: boolean;
  canRecordExpenses: boolean;
  canAddProducts: boolean;
}

// a full replace: anything left out is cleared
export interface ProfileInput {
  fullName: string;
  location?: string;
  phone: string | null;
}

export function getProfile(): Promise<Profile> {
  return request('/auth/me', { fallbackError: 'Could not load your profile' });
}

export function updateProfile(input: ProfileInput): Promise<Profile> {
  return request('/auth/me', { method: 'PUT', body: input, fallbackError: 'Could not save your profile' });
}
