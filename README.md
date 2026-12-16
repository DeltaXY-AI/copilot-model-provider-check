# Copilot SDK Examples

A collection of TypeScript exercises built with `@microsoft/copilot-sdk`. They cover local Copilot authentication, automatic model selection, streaming output, custom tools, system instructions, Azure Anthropic BYOK, and a document-analysis chat workflow.

## Prerequisites

- Node.js 20 or later
- Install dependencies:

  ```powershell
  npm install @microsoft/copilot-sdk tsx dotenv
  ```

Examples using `model: "auto"` use existing Copilot authentication on the local machine, such as a GitHub Copilot sign-in through VS Code or the Copilot CLI.

## Exercises

| File | Exercise | Run command |
| --- | --- | --- |
| `exercises/identify-copilot-model.ts` | Identify the model selected by Copilot and the request provider using local Copilot authentication. | `npx tsx exercises/identify-copilot-model.ts` |
| `exercises/index.ts` | Send a basic prompt through Azure Anthropic BYOK and log the response metadata. | `npx tsx exercises/index.ts` |
| `exercises/streaming.ts` | Print answer chunks as they arrive and inspect the final response metadata. | `npx tsx exercises/streaming.ts` |
| `exercises/system-message.ts` | Add a system message to control the assistant's behavior. | `npx tsx exercises/system-message.ts` |
| `exercises/weather-tool.ts` | Register a custom `get_weather` tool and let Copilot call it. | `npx tsx exercises/weather-tool.ts` |
| `exercises/weather-assistant.ts` | Run an interactive weather assistant with streaming and a custom tool. Type `exit` to quit. | `npx tsx exercises/weather-assistant.ts` |
| `exercises/azure-anthropic-test.ts` | Verify an Azure Anthropic BYOK connection and print the resolved model. | `npx tsx exercises/azure-anthropic-test.ts` |
| `benchmark.ts` | Interactive document-analysis benchmark using Azure Anthropic BYOK, a PDF attachment, and tool/reasoning event logging. | `npx tsx benchmark.ts` |
| `server.ts` + `chat.html` | Run a local browser chat UI for document analysis. | `npx tsx server.ts` then open `http://localhost:4000` |

## Local Copilot model/provider check

Run:

```powershell
npx tsx exercises/identify-copilot-model.ts
```

Example output:

```text
Response: Connection successful
Model: mai-code-2-flash
Provider: copilot
```

The model can differ by account entitlement, organization policy, availability, and automatic routing. `Model` or `Provider` may be `Not reported` when the runtime does not return that metadata.

## Azure Anthropic examples

These files require a `.env` file in the repository root:

- `exercises/index.ts`
- `exercises/azure-anthropic-test.ts`
- `benchmark.ts`
- `server.ts`

Create `.env` locally (it is ignored by Git):

```env
AZURE_ANTHROPIC_ENDPOINT=https://your-endpoint
AZURE_ANTHROPIC_API_KEY=your-api-key
MODEL_NAME=your-model-or-deployment-name
```

Do not commit or share this file.

## Benchmark exercise

`benchmark.ts` is an interactive document-analysis exercise, rather than a performance benchmark with timings.

It performs the following workflow:

1. Loads Azure Anthropic configuration from `.env`.
2. Creates a Copilot session configured to use the specified Anthropic model.
3. Attaches `Emirates Policy files/a10_01_financial_inclusion_policy.pdf` to the first prompt.
4. Lets you ask follow-up questions in a terminal loop.
5. Logs model reasoning events and tool-execution start events when they are emitted.
6. Prints the final answer and model name after each question.
7. Removes the attachment after the first request, while retaining the session conversation for follow-up questions.

Run it with:

```powershell
npx tsx benchmark.ts
```

Example prompts:

```text
You> Summarize the policy.
You> What are the main compliance requirements?
You> exit
```

The sample PDF is included at:

```text
documents/emirates-policy/a10_01_financial_inclusion_policy.pdf
```

Copy it to the path expected by the script:

```text
Emirates Policy files/a10_01_financial_inclusion_policy.pdf
```

or update the file path in `benchmark.ts`.

## Sample results

`results/Benchmark_Copilot_vs_Expected.xlsx` contains the benchmark comparison results used during this exercise.

## Security

- `.env*` is ignored by Git.
- Do not commit API keys, endpoint secrets, or source documents containing confidential information.
- `exercises/weather-tool.ts` and `exercises/weather-assistant.ts` use `approveAll` for their local demo tool. Only use automatic approval for tools you trust.
