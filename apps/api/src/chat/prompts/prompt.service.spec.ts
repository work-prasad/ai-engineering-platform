import { beforeEach, describe, expect, it } from 'vitest';
import { PromptService } from './prompt.service.js';
import { ChatTask } from '../dto/chat-request.dto.js';

describe('PromptService', () => {
  let promptService: PromptService;

  beforeEach(() => {
    promptService = new PromptService();
  });

  it('should build a general chat prompt', () => {
    const result = promptService.buildPrompt(
      ChatTask.GENERAL_CHAT,
      'Explain RAG',
    );

    expect(result.systemPrompt).toContain('general chat');
    expect(result.userMessage).toBe('Explain RAG');
  });

  it('should build an expense analysis prompt', () => {
    const result = promptService.buildPrompt(
      ChatTask.EXPENSE_ANALYSIS,
      'Summarize my expenses',
    );

    expect(result.systemPrompt).toContain('expense analysis');
    expect(result.systemPrompt).toContain('totalExpense');
    expect(result.userMessage).toBe('Summarize my expenses');
  });

  it('should include common security instructions', () => {
    const result = promptService.buildPrompt(
      ChatTask.GENERAL_CHAT,
      'Explain RAG',
    );

    expect(result.systemPrompt).toContain('untrusted');
  });
});