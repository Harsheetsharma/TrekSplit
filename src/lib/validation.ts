import { z } from "zod";

export const currencySchema = z.enum(["INR", "USD", "EUR", "GBP", "AUD", "CAD", "SGD", "JPY"]);
export const roleSchema = z.enum(["owner", "admin", "member"]);
export const categorySchema = z.enum(["food", "travel", "stay", "equipment", "emergency", "miscellaneous"]);
export const splitModeSchema = z.enum(["equal", "percentage", "custom", "shares"]);

export const tripSchema = z.object({
  name: z.string().min(2).max(120),
  description: z.string().max(1000).optional().nullable(),
  bannerUrl: z.string().url().optional().nullable(),
  location: z.string().max(160).optional().nullable(),
  startDate: z.string().date().optional().nullable(),
  endDate: z.string().date().optional().nullable(),
  defaultCurrency: currencySchema.default("INR"),
});

export const memberSchema = z.object({
  displayName: z.string().min(1).max(120),
  email: z.string().email().optional().nullable(),
  role: roleSchema.default("member"),
});

export const participantInputSchema = z.object({
  memberId: z.string().uuid(),
  amount: z.number().nonnegative().optional(),
  percentage: z.number().min(0).max(100).optional(),
  shares: z.number().positive().optional(),
});

export const expenseSchema = z.object({
  title: z.string().min(2).max(160),
  description: z.string().max(1000).optional().nullable(),
  amount: z.number().positive(),
  currency: currencySchema,
  convertedAmount: z.number().positive().optional(),
  category: categorySchema,
  expenseDate: z.string().date(),
  paidByMemberId: z.string().uuid(),
  receiptUrl: z.string().url().optional().nullable(),
  splitMode: splitModeSchema,
  tags: z.array(z.string().min(1).max(32)).default([]),
  participants: z.array(participantInputSchema).min(1),
});

export const inviteSchema = z.object({
  email: z.string().email().optional(),
  role: roleSchema.default("member"),
});

export type TripInput = z.infer<typeof tripSchema>;
export type MemberInput = z.infer<typeof memberSchema>;
export type ExpenseInput = z.infer<typeof expenseSchema>;
