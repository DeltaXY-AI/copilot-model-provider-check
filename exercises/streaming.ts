import { CopilotClient } from "@microsoft/copilot-sdk";

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });

  try {
    const session = await client.createSession({
      model: "auto",
    });

    // Listen for response chunks.
    session.on("assistant.message_delta", (event) => {
      process.stdout.write(event.data.deltaContent);
    });

    session.on("session.idle", () => {
      console.log();
    });

    const response = await session.sendAndWait({
      prompt: "Tell me a short joke",
    });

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
