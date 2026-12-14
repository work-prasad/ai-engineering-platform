import { Module } from '@nestjs/common';

import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';
import { CopilotLlmProvider } from './providers/copilot-llm.provider.js';
import { PromptService } from './prompts/prompt.service.js';
import { ExpenseTools } from './tools/expense-tools.js';
import { ConfigService } from '@nestjs/config';

@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    PromptService,
    ExpenseTools,
    CopilotLlmProvider,
    {
      provide: LLM_PROVIDER,
      useFactory: (
        configService: ConfigService,
        copilotProvider: CopilotLlmProvider,
      ) => {
        const provider = configService.get<string>('LLM_PROVIDER');

        switch (provider) {
          case 'copilot':
            return copilotProvider;

          default:
            throw new Error(`Unsupported LLM provider: ${provider}`);
        }
      },
      inject: [ConfigService, CopilotLlmProvider],
    },
  ],
})
export class ChatModule {}
