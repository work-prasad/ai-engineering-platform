
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { describe, expect, it } from 'vitest';

import { ChatRequestDto } from './dto/chat-request.dto.js';
import { ChatTask } from './dto/chat-request.dto.js';

describe('ChatRequestDto validation', () => {
  const validationPipe = new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  });

  const metadata = {
    type: 'body' as const,
    metatype: ChatRequestDto,
    data: '',
  };

  it('should accept a valid general chat request', async () => {
    const result = await validationPipe.transform(
      {
        message: 'Explain RAG',
        task: ChatTask.GENERAL_CHAT,
      },
      metadata,
    );

    expect(result).toBeInstanceOf(ChatRequestDto);
    expect(result.task).toBe(ChatTask.GENERAL_CHAT);
  });

  it('should reject a request with missing task', async () => {
    await expect(
      validationPipe.transform(
        { message: 'Explain RAG' },
        metadata,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject an invalid task value', async () => {
    await expect(
      validationPipe.transform(
        {
          message: 'Explain RAG',
          task: 'unknown_task',
        },
        metadata,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject a request with missing message', async () => {
    await expect(
      validationPipe.transform(
        { task: ChatTask.GENERAL_CHAT },
        metadata,
      ),
    ).rejects.toThrow(BadRequestException);
  });

  it('should reject unexpected properties', async () => {
    await expect(
      validationPipe.transform(
        {
          message: 'Explain RAG',
          task: ChatTask.GENERAL_CHAT,
          admin: true,
        },
        metadata,
      ),
    ).rejects.toThrow(BadRequestException);
  });
});

