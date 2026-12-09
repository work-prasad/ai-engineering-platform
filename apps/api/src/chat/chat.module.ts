
import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { MockLlmProvider } from './providers/mock-llm.provider.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';

@Module({
  controllers: [ChatController],
  providers: [
    ChatService,
    {
      provide: LLM_PROVIDER,
      useClass: MockLlmProvider,
    },
  ],
})
export class ChatModule {}
