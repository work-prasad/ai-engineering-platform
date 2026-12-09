
import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { CopilotClient } from '@microsoft/copilot-sdk';

import type { LlmProvider } from './llm-provider.interface.js';

@Injectable()
export class CopilotLlmProvider
  implements LlmProvider, OnModuleInit, OnModuleDestroy
{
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
    });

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
