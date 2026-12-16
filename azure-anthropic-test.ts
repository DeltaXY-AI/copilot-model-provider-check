import { readFileSync } from "node:fs";
import { resolve } from "node:path";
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

    const response = await session.sendAndWait({
      prompt: "What is the capital of Australia?",
    });

    console.log(response?.data.content);
    console.log("Model:", response?.data.model);
  } finally {
    await client.stop();
  }
}

main().catch((error) => {
  console.error("Azure Anthropic test failed:", error);
  process.exitCode = 1;
});
