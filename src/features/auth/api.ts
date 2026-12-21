import { request } from '../../api/client';

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  businessName: string;
  phone?: string;
  categoryId?: string;
}

export interface RegisteredAccount {
  userId: string;
  email: string;
  message: string;
}

export type Role = 'OWNER' | 'CASHIER' | 'ADMIN';

export interface Session {
  accessToken: string;
  userId: string;
  fullName: string;
  email: string;
  role: Role;
  businessId: string | null;
  mustChangePassword: boolean;
  // how long the access token lives, when the server sends it: the client
  // refreshes just before it elapses instead of waiting for a 401
  expiresInMs?: number;
}

export interface BusinessCategory {
  id: string;
  name: string;
}

interface MessageReply {
  message: string;
}

export function registerAccount(input: RegisterInput): Promise<RegisteredAccount> {
  return request('/auth/register', { method: 'POST', body: input, fallbackError: 'Could not create your account' });
}

export function login(input: { email: string; password: string }): Promise<Session> {
  return request('/auth/login', { method: 'POST', body: input, fallbackError: 'Could not sign you in' });
}

export function logout(): Promise<MessageReply> {
  return request('/auth/logout', { method: 'POST', fallbackError: 'Could not sign out' });
}

export function verifyEmail(input: { email: string; otp: string }): Promise<MessageReply & Partial<Session>> {
  return request('/auth/verify-email', { method: 'POST', body: input, fallbackError: 'Could not verify your email' });
}

export function resendOtp(email: string): Promise<MessageReply> {
  return request('/auth/resend-otp', { method: 'POST', body: { email }, fallbackError: 'Could not send a new code' });
}

export function getBusinessCategories(): Promise<BusinessCategory[]> {
  return request('/business-categories', { fallbackError: 'Could not load categories' });
}

export function forgotPassword(email: string): Promise<MessageReply> {
  return request('/auth/forgot-password', { method: 'POST', body: { email }, fallbackError: 'Could not send a reset code' });
}

export function resetPassword(input: { email: string; otp: string; newPassword: string }): Promise<MessageReply> {
  return request('/auth/reset-password', { method: 'POST', body: input, fallbackError: 'Could not reset your password' });
}

export function changePassword(input: { currentPassword: string; newPassword: string }): Promise<MessageReply> {
  return request('/auth/change-password', { method: 'POST', body: input, fallbackError: 'Could not change your password' });
}
