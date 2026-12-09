
import { CopilotClient } from '@microsoft/copilot-sdk';


async function main() {
  const client = new CopilotClient({
    mode: 'coding-agent',
  });

  let session: Awaited<ReturnType<typeof client.createSession>> | undefined;

  try {
    await client.start();

    session = await client.createSession({
      model: 'auto',
    });

    const response = await session.sendAndWait({
      prompt: 'Explain RAG in two simple sentences.',
    });

    console.log('Copilot response:');
    console.log(response?.data.content);
  } finally {
    if (session) {
      await session.disconnect();
    }

    await client.stop();
  }
}


main().catch((error: unknown) => {
  console.error('Copilot SDK test failed:', error);
  process.exitCode = 1;
});
