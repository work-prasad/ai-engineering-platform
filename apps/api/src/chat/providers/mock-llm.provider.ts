
import { Injectable } from '@nestjs/common';
import { LlmProvider } from './llm-provider.interface.js';

@Injectable()
export class MockLlmProvider implements LlmProvider {
  async generateResponse(prompt: string): Promise<string> {
    return `Mock AI response for: ${prompt}`;
  }
}
