import { CopilotClient } from "@microsoft/copilot-sdk";

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });

  try {
    const session = await client.createSession({
      model: "auto",
      systemMessage: {
        content: "You are a helpful assistant for our engineering team. Always be concise.",
      },
    });

    const response = await session.sendAndWait({
      prompt: "Explain what a TypeScript interface is.",
    });
    console.log(response?.data.content);
    console.log("Model:", response?.data.model);
  } finally {
    await client.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
