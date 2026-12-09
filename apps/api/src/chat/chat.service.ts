
import {
  Injectable,
  Inject,
  InternalServerErrorException,
} from '@nestjs/common';

import type { LlmProvider } from './providers/llm-provider.interface.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';

import {
  ExpenseSummarySchema,
  type ExpenseSummary,
} from './schemas/expense-summary.schema.js';

import {
  GeneralChatSchema,
  type GeneralChatResponse,
} from './schemas/general-chat.schema.js';

import { ChatTask } from './dto/chat-request.dto.js';

type ChatResponse = ExpenseSummary | GeneralChatResponse;

@Injectable()
export class ChatService {
  constructor(
    @Inject(LLM_PROVIDER)
    private readonly llmProvider: LlmProvider,
  ) {}

  async sendMessage(
    message: string,
    task: ChatTask,
  ): Promise<ChatResponse> {
    const schema =
      task === ChatTask.GENERAL_CHAT
        ? GeneralChatSchema
        : ExpenseSummarySchema;

    const schemaInstructions =
      task === ChatTask.GENERAL_CHAT
        ? 'Return valid JSON with one field: answer (non-empty string).'
        : `Return valid JSON with:
- totalExpense: non-negative number
- currency: INR, USD, or CAD
- confidence: low, medium, or high.`;

    for (let attempt = 1; attempt <= 2; attempt++) {
      const prompt =
        attempt === 1
          ? `${message}

${schemaInstructions}
Return JSON only.`
          : `${message}

Your previous response did not match the required schema.
${schemaInstructions}
Return JSON only.`;

      const rawResponse = await this.llmProvider.generateResponse(prompt);

      let parsedResponse: unknown;

      try {
        parsedResponse = JSON.parse(rawResponse);
      } catch {
        if (attempt === 2) {
          throw new InternalServerErrorException(
            'The AI provider returned invalid JSON after retry.',
          );
        }

        continue;
      }

      const validationResult = schema.safeParse(parsedResponse);

      if (validationResult.success) {
        return validationResult.data;
      }

      if (attempt === 2) {
        throw new InternalServerErrorException(
          'The AI provider returned an invalid response after retry.',
        );
      }
    }

    throw new InternalServerErrorException(
      'Unable to generate a valid AI response.',
    );
  }
}
