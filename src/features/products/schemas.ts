import { z } from 'zod';
import { MONEY_PATTERN } from '../../lib/money';

// inputs stay as text and are turned into numbers when sending
const money = z.string().trim().regex(MONEY_PATTERN, 'Enter an amount like 12 or 12.50.');
const optionalMoney = z.string().trim().refine((value) => value === '' || MONEY_PATTERN.test(value), 'Enter an amount like 12 or 12.50.');
const optionalWhole = z.string().trim().regex(/^\d*$/, 'Enter a whole number, 0 or more.');

export const productSchema = z.object({
  name: z.string().trim().min(1, 'Enter the product name.').max(255, 'Use 255 characters or fewer.'),
  categoryId: z.string(),
  sellingPrice: money,
  purchasePrice: optionalMoney,
  quantity: optionalWhole,
  minStockThreshold: optionalWhole,
});

export const restockSchema = z.object({
  quantity: z
    .string()
    .trim()
    .refine((value) => /^\d+$/.test(value) && +value >= 1 && +value <= 1_000_000, 'Enter a whole number from 1 to 1,000,000.'),
  unitCost: money,
});

export type ProductFormInputs = z.infer<typeof productSchema>;
export type RestockFormInputs = z.infer<typeof restockSchema>;
