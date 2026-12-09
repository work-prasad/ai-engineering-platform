
import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ChatController } from './chat.controller.js';
import { ChatService } from './chat.service.js';
import { ChatTask } from './dto/chat-request.dto.js';

describe('ChatController', () => {
  let chatController: ChatController;

  const mockChatService = {
    sendMessage: vi.fn(),
  };

  beforeEach(async () => {
    mockChatService.sendMessage.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ChatController],
      providers: [
        {
          provide: ChatService,
          useValue: mockChatService,
        },
      ],
    }).compile();

    chatController = module.get<ChatController>(ChatController);
  });

  it('should handle general chat requests', async () => {
    const mockResponse = {
      answer: 'RAG retrieves relevant information for an LLM.',
    };

    mockChatService.sendMessage.mockResolvedValue(mockResponse);

    const result = await chatController.sendMessage({
      message: 'Explain RAG',
      task: ChatTask.GENERAL_CHAT,
    });

    expect(mockChatService.sendMessage).toHaveBeenCalledWith(
      'Explain RAG',
      ChatTask.GENERAL_CHAT,
    );

    expect(result).toEqual({
      response: mockResponse,
    });
  });

  it('should handle expense analysis requests', async () => {
    const mockResponse = {
      totalExpense: 15000,
      currency: 'INR',
      confidence: 'high',
    };

    mockChatService.sendMessage.mockResolvedValue(mockResponse);

    const result = await chatController.sendMessage({
      message: 'Summarize expenses',
      task: ChatTask.EXPENSE_ANALYSIS,
    });

    expect(mockChatService.sendMessage).toHaveBeenCalledWith(
      'Summarize expenses',
      ChatTask.EXPENSE_ANALYSIS,
    );

    expect(result).toEqual({
      response: mockResponse,
    });
  });
});
