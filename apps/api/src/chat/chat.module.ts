
import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';
import { CopilotLlmProvider } from './providers/copilot-llm.provider.js';

@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    {
      provide: LLM_PROVIDER,
      useClass: CopilotLlmProvider,
    },
  ],
})
export class ChatModule {}
