import { z } from 'zod';
import { isGhanaPhone } from '../../lib/phone';

// these match the backend's rules, so most mistakes are caught before sending
const email = z.string().trim().min(1, 'Enter your email address.').pipe(z.email('Enter a valid email address.'));

const newPassword = z.string().min(8, 'Use at least 8 characters.').max(72, 'Use 72 characters or fewer.');

export const registerSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your full name.').max(255, 'Use 255 characters or fewer.'),
  businessName: z.string().trim().min(1, 'Enter your business name.').max(255, 'Use 255 characters or fewer.'),
  categoryId: z.string(),
  phone: z
    .string()
    .trim()
    .refine((value) => value === '' || isGhanaPhone(value), 'Enter a Ghana number, like 024 412 3456.'),
  email,
  password: newPassword,
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password.'),
});

export const forgotPasswordSchema = z.object({ email });

export const resetPasswordSchema = z.object({
  otp: z.string().length(6, 'Enter all 6 digits.'),
  newPassword,
});

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, 'Enter your temporary password.'), newPassword })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ['newPassword'],
    message: 'Choose a different password from the temporary one.',
  });

export type ChangePasswordFormInputs = z.infer<typeof changePasswordSchema>;
export type ForgotPasswordFormInputs = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordFormInputs = z.infer<typeof resetPasswordSchema>;
export type RegisterFormInputs = z.infer<typeof registerSchema>;
export type LoginFormInputs = z.infer<typeof loginSchema>;
