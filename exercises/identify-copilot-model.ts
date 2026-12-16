import { CopilotClient } from "@microsoft/copilot-sdk";

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });

  try {
    const session = await client.createSession({ model: "auto" });
    const response = await session.sendAndWait({
      prompt: "Reply with exactly: Connection successful",
    });

    if (!response) throw new Error("Copilot returned no response.");

    console.log("Response:", response.data.content);
    console.log("Model:", response.data.model ?? "Not reported");
    console.log("Provider:", response.data.providerId ?? "Not reported");
  } finally {
    await client.stop();
  }
}

main().catch((error) => {
  console.error("Copilot connection test failed:", error);
  process.exitCode = 1;
});
