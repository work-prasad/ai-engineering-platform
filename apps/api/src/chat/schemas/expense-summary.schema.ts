
import { z } from 'zod';

export const ExpenseSummarySchema = z.object({
  totalExpense: z.number().nonnegative(),
  currency: z.enum(['INR', 'USD', 'CAD']),
  confidence: z.enum(['low', 'medium', 'high']),
});

export type ExpenseSummary = z.infer<
  typeof ExpenseSummarySchema
>;
