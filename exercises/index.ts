import "dotenv/config";
import { CopilotClient } from "@microsoft/copilot-sdk";

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });

  try {
    const session = await client.createSession({
      model: process.env.MODEL_NAME!,
      github: { capi: { enabled: false } },
      inference: {
        defaultProvider: "azure-anthropic",
        providers: [
          {
            name: "azure-anthropic",
            type: "anthropic",
            baseUrl: process.env.AZURE_ANTHROPIC_ENDPOINT!,
            apiKey: process.env.AZURE_ANTHROPIC_API_KEY!,
          },
        ],
      },
    });

    console.log("Session details:");
    console.dir(session, { depth: null });

    const response = await session.sendAndWait({ prompt: "What is 2 + 2?" });
    console.log("Response content:", response?.data.content);
    console.log("Full response (look for model/usage metadata):");
    console.dir(response, { depth: null });
  } finally {
    await client.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});