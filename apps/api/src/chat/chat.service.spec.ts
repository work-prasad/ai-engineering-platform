import { Test, TestingModule } from '@nestjs/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatService } from './chat.service.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';
import { ChatTask } from './dto/chat-request.dto.js';
import { PromptService } from './prompts/prompt.service.js';
import type { PromptContext } from './prompts/prompt.service.js';

describe('ChatService', () => {
  let chatService: ChatService;

  const mockLlmProvider = {
    generateResponse: vi.fn(),
  };

  const mockPromptService = {
    buildPrompt: vi.fn().mockReturnValue({
      systemPrompt: 'Test system instructions',
      userMessage: 'Test user message',
    }),
  };

  beforeEach(async () => {
    mockLlmProvider.generateResponse.mockReset();
    mockPromptService.buildPrompt.mockReset();

    mockPromptService.buildPrompt.mockImplementation((_task, message) => ({
      systemPrompt: 'Test system instructions',
      userMessage: message,
    }));

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        {
          provide: LLM_PROVIDER,
          useValue: mockLlmProvider,
        },
        {
          provide: PromptService,
          useValue: mockPromptService,
        },
      ],
    }).compile();

    chatService = module.get<ChatService>(ChatService);
  });

  it('should delegate the message to the LLM provider', async () => {
    const mockResponse = {
      totalExpense: 15000,
      currency: 'INR',
      confidence: 'high',
    };

    mockLlmProvider.generateResponse.mockResolvedValue(
      JSON.stringify(mockResponse),
    );

    const result = await chatService.sendMessage(
      'Summarize expenses',
      ChatTask.EXPENSE_ANALYSIS,
    );

    expect(mockLlmProvider.generateResponse).toHaveBeenCalledWith(
      expect.stringContaining('Summarize expenses'),
    );

    expect(result).toEqual(mockResponse);
  });

  it('should reject malformed JSON from the LLM provider', async () => {
    mockLlmProvider.generateResponse.mockResolvedValue(
      'This is not valid JSON',
    );

    await expect(
      chatService.sendMessage('Summarize expenses', ChatTask.EXPENSE_ANALYSIS),
    ).rejects.toThrow('The AI provider returned invalid JSON after retry.');
  });

  it('should reject an invalid confidence value', async () => {
    mockLlmProvider.generateResponse.mockResolvedValue(
      JSON.stringify({
        totalExpense: 15000,
        currency: 'INR',
        confidence: 'very-high',
      }),
    );

    await expect(
      chatService.sendMessage('Summarize expenses', ChatTask.EXPENSE_ANALYSIS),
    ).rejects.toThrow(
      'The AI provider returned an invalid response after retry.',
    );
  });

  it('should reject a negative expense amount', async () => {
    mockLlmProvider.generateResponse.mockResolvedValue(
      JSON.stringify({
        totalExpense: -15000,
        currency: 'INR',
        confidence: 'high',
      }),
    );

    await expect(
      chatService.sendMessage('Summarize expenses', ChatTask.EXPENSE_ANALYSIS),
    ).rejects.toThrow(
      'The AI provider returned an invalid response after retry.',
    );
  });

  it('should retry and return a valid response', async () => {
    mockLlmProvider.generateResponse
      .mockResolvedValueOnce('invalid JSON')
      .mockResolvedValueOnce(
        JSON.stringify({
          totalExpense: 15000,
          currency: 'INR',
          confidence: 'high',
        }),
      );

    const result = await chatService.sendMessage(
      'Summarize expenses',
      ChatTask.EXPENSE_ANALYSIS,
    );

    expect(mockLlmProvider.generateResponse).toHaveBeenCalledTimes(2);
    expect(result).toHaveProperty('totalExpense', 15000);
  });

  it('should stop after two invalid responses', async () => {
    mockLlmProvider.generateResponse
      .mockResolvedValueOnce('invalid JSON')
      .mockResolvedValueOnce('invalid JSON');

    await expect(
      chatService.sendMessage('Summarize expenses', ChatTask.EXPENSE_ANALYSIS),
    ).rejects.toThrow('The AI provider returned invalid JSON after retry.');

    expect(mockLlmProvider.generateResponse).toHaveBeenCalledTimes(2);
  });

  it('should return a valid general chat response', async () => {
    const mockResponse = {
      answer: 'RAG retrieves relevant external information for an LLM.',
    };

    mockLlmProvider.generateResponse.mockResolvedValue(
      JSON.stringify(mockResponse),
    );

    const result = await chatService.sendMessage(
      'Explain RAG',
      ChatTask.GENERAL_CHAT,
    );

    expect(result).toEqual(mockResponse);
    expect(mockLlmProvider.generateResponse).toHaveBeenCalledTimes(1);
  });

  it('should use PromptService for general chat', async () => {
    const promptContext: PromptContext = {
      systemPrompt: 'You are a general chat assistant.',
      userMessage: 'Explain RAG',
    };

    mockPromptService.buildPrompt.mockReturnValue(promptContext);

    mockLlmProvider.generateResponse.mockResolvedValue(
      JSON.stringify({
        answer: 'RAG retrieves relevant information.',
      }),
    );

    await chatService.sendMessage('Explain RAG', ChatTask.GENERAL_CHAT);

    expect(mockPromptService.buildPrompt).toHaveBeenCalledWith(
      ChatTask.GENERAL_CHAT,
      'Explain RAG',
    );
  });
});
