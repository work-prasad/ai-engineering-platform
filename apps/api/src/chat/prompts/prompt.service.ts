import { Injectable } from '@nestjs/common';

import { ChatTask } from '../dto/chat-request.dto.js';

import {
  COMMON_SYSTEM_INSTRUCTIONS,
} from './common.instructions.js';

import {
  GENERAL_CHAT_PROMPT,
} from './templates/general-chat.prompt.js';

import {
  EXPENSE_ANALYSIS_PROMPT,
} from './templates/expense-analysis.prompt.js';

export interface PromptContext {
  systemPrompt: string;
  userMessage: string;
}

@Injectable()
export class PromptService {
  buildPrompt(
    task: ChatTask,
    message: string,
  ): PromptContext {
    const taskInstructions =
      task === ChatTask.GENERAL_CHAT
        ? GENERAL_CHAT_PROMPT
        : EXPENSE_ANALYSIS_PROMPT;

    return {
      systemPrompt: [
        COMMON_SYSTEM_INSTRUCTIONS,
        taskInstructions,
      ].join('\n\n'),
      userMessage: message,
    };
  }
}