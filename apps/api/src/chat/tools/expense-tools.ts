import { Injectable } from '@nestjs/common';
import { z } from 'zod';

const MonthlyExpensesInputSchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
});

@Injectable()
export class ExpenseTools {
  getMonthlyExpenses(month: string) {
    // Demo data only. This is not connected to a real database.
    const demoExpenses = [
      { category: 'Food', amount: 4500 },
      { category: 'Transport', amount: 1800 },
      { category: 'Utilities', amount: 2200 },
      { category: 'Shopping', amount: 3000 },
    ];

    return {
      month,
      currency: 'INR',
      total: demoExpenses.reduce((sum, item) => sum + item.amount, 0),
      expenses: demoExpenses,
      dataSource: 'demo',
    };
  }
}