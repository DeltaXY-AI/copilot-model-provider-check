import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createServer } from "node:http";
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

  let log: string[] = [];
  const session = await client.createSession({
    model,
    github: { capi: { enabled: false } },
    permissions: {
      onRequest: (request) => {
        const ok = request.kind === "read" || request.kind === "shell" || request.kind === "url";
        log.push(`[permission] ${request.kind}${request.kind === "url" ? " " + request.url : ""} → ${ok ? "approved" : "rejected"}`);
        return ok ? { kind: "approve-once" } : { kind: "reject" };
      },
    },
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

  const folders = process.argv.length > 2 ? process.argv.slice(2) : ["Emirates Policy files", "CBUAE regulation"];
  let attachments = folders.map((f) => ({ type: "directory" as const, path: resolve(f), displayName: f }));
  console.log("Attached folders:", folders.join(", "));
  session.on((event) => {
    if (event.type === "tool.execution_start") log.push(`[tool] ${event.data.toolName} ${JSON.stringify(event.data.arguments)}`);
    if (event.type === "assistant.reasoning") log.push(`[thinking] ${event.data.content}`);
  });

  createServer(async (req, res) => {
    if (req.method === "GET" && req.url === "/") {
      res.writeHead(200, { "content-type": "text/html" }).end(readFileSync("chat.html")); return; }
    if (req.method !== "POST" || req.url !== "/chat") { res.writeHead(404).end(); return; }
    let body = ""; for await (const chunk of req) body += chunk;
    log = [];
    const response = await session.sendAndWait({ prompt: JSON.parse(body).prompt, attachments }, 600_000);
    attachments = [];
    res.writeHead(200, { "content-type": "application/json" })
      .end(JSON.stringify({ answer: response?.data.content, model: response?.data.model, log }));
  }).listen(4000, () => console.log("Chat server on http://localhost:4000"));
}

main().catch((error) => {
  console.error("Chat server failed:", error);
  process.exitCode = 1;
});
