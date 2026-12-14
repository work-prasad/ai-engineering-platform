import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { describe, expect, it, vi } from 'vitest';

import { ChatModule } from './chat.module.js';
import { LLM_PROVIDER } from './providers/llm-provider.token.js';
import { CopilotLlmProvider } from './providers/copilot-llm.provider.js';

describe('ChatModule provider selection', () => {
  const copilotProvider = {
    generateResponse: vi.fn(),
  } as unknown as CopilotLlmProvider;

  async function createTestingModule(provider: string | undefined) {
    return Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
        }),
        ChatModule,
      ],
    })
      .overrideProvider(ConfigService)
      .useValue({
        get: vi.fn().mockReturnValue(provider),
      })
      .overrideProvider(CopilotLlmProvider)
      .useValue(copilotProvider)
      .compile();
  }

  it('should select CopilotLlmProvider when configured', async () => {
    const moduleRef = await createTestingModule('copilot');

    expect(moduleRef.get(LLM_PROVIDER)).toBe(copilotProvider);

    await moduleRef.close();
  });

  it('should reject an unsupported provider', async () => {
    await expect(createTestingModule('unknown')).rejects.toThrow(
      'Unsupported LLM provider: unknown',
    );
  });

  it('should reject a missing provider configuration', async () => {
    await expect(createTestingModule(undefined)).rejects.toThrow(
      'Unsupported LLM provider: undefined',
    );
  });
});
