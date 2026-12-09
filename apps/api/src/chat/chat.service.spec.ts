
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatService } from './chat.service.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';

describe('ChatService', () => {
  let chatService: ChatService;

  const mockLlmProvider = {
    generateResponse: vi.fn(),
  };

  beforeEach(async () => {
    mockLlmProvider.generateResponse.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: LLM_PROVIDER,
          useValue: mockLlmProvider,
        },
      ],
    }).compile();

    chatService = module.get<ChatService>(ChatService);
  });

  it('should delegate the message to the LLM provider', async () => {
    mockLlmProvider.generateResponse.mockResolvedValue(
      'This is a test AI response',
    );

    const result = await chatService.sendMessage('Explain RAG');

    expect(mockLlmProvider.generateResponse).toHaveBeenCalledWith(
      'Explain RAG',
    );
    expect(result).toBe('This is a test AI response');
  });
});
