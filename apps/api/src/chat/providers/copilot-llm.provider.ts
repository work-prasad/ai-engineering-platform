import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { CopilotClient } from '@microsoft/copilot-sdk';

import type { LlmProvider } from './llm-provider.interface.js';
import { defineTool } from '@microsoft/copilot-sdk';
import { z } from 'zod';
import { ExpenseTools } from '../tools/expense-tools.js';

@Injectable()
export class CopilotLlmProvider
  implements LlmProvider, OnModuleInit, OnModuleDestroy
{
  constructor(private readonly expenseTools: ExpenseTools) {}

  private readonly client = new CopilotClient({
    mode: 'coding-agent',
  });

  async onModuleInit(): Promise<void> {
    await this.client.start();
  }

  async onModuleDestroy(): Promise<void> {
    await this.client.stop();
  }

  async generateResponse(prompt: string): Promise<string> {
    const session = await this.client.createSession({
      model: 'auto',
      tools: {
        definitions: [
          defineTool('get_monthly_expenses', {
            description:
              'Retrieve the monthly expense summary for a given month. Use YYYY-MM format.',
            parameters: z.object({
              month: z.string().regex(/^\d{4}-\d{2}$/),
            }),
            handler: async ({ month }) => {
              console.log('[AI Tool] Invoked with month:', month);

              const result = this.expenseTools.getMonthlyExpenses(month);

              console.log('[AI Tool] Result:', result);

              return result;
            },
            idempotent: true,
            skipPermission: true,
          }),
        ],
      },
    });

    session.on('tool.execution_start', (event) => {
      console.log('[AI Event] Tool execution started:', event);
    });

    session.on('tool.execution_complete', (event) => {
      console.log('[AI Event] Tool execution completed:', event);
    });

    session.on('assistant.message', (event) => {
      console.log('[AI Event] Assistant message:', event.data.content);
    });

    console.log('[AI Tool] get_monthly_expenses registered');

    try {
      const response = await session.sendAndWait({ prompt });
      const content = response?.data.content;

      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('Copilot returned an empty response.');
      }

      return content;
    } finally {
      await session.disconnect();
    }
  }
}
