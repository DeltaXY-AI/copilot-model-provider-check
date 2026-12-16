import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { CopilotClient } from "@microsoft/copilot-sdk";

function loadDotEnv() {
  const path = resolve(".env");
  const text = readFileSync(path, "utf8");

  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (!match) continue;

    const [, key, rawValue] = match;
    const value = rawValue.replace(/^(["'])(.*)\1$/, "$2");
    process.env[key] ??= value;
  }
}

loadDotEnv();

const endpoint = process.env.AZURE_ANTHROPIC_ENDPOINT;
const model = process.env.MODEL_NAME;
const apiKey = process.env.AZURE_ANTHROPIC_API_KEY;

if (!endpoint || !model || !apiKey) {
  throw new Error(
    "Missing AZURE_ANTHROPIC_ENDPOINT, MODEL_NAME, or AZURE_ANTHROPIC_API_KEY in .env",
  );
}

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });

  try {
    const session = await client.createSession({
      model,
      github: { capi: { enabled: false } },
      inference: {
        reasoningEffort: "medium",
        defaultProvider: "azure-anthropic",
        providers: [
          {
            name: "azure-anthropic",
            type: "anthropic",
            baseUrl: endpoint,
            apiKey,
          },
        ],
      },
    });

    session.on((event) => {
      if (event.type === "tool.execution_start")
        console.log(
          "[tool]",
          event.data.toolName,
          JSON.stringify(event.data.arguments),
        );
      if (event.type === "assistant.reasoning")
        console.log("[thinking]", event.data.content);
    });

    const file = resolve(
      "Emirates Policy files/a10_01_financial_inclusion_policy.pdf",
    );
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    let attachments = [
      {
        type: "file" as const,
        path: file,
        displayName: "a10_01_financial_inclusion_policy.pdf",
      },
    ];
    while (true) {
      const prompt = await rl.question("\nYou> ");
      if (prompt.trim() === "exit") break;
      const response = await session.sendAndWait(
        { prompt, attachments },
        600_000,
      );
      attachments = [];
      console.log("\nCopilot>", response?.data.content);
      console.log("Model:", response?.data.model);
    }
    rl.close();
  } finally {
    await client.stop();
  }
}

main().catch((error) => {
  console.error("Azure Anthropic test failed:", error);
  process.exitCode = 1;
});
