# Copilot Model and Provider Check

A standalone TypeScript utility that identifies the model Microsoft Copilot selects and the provider handling the request.

## What it does

1. Creates a Copilot SDK client in `coding-agent` mode.
2. Starts a session with `model: "auto"` so Copilot selects the available model.
3. Sends a test prompt.
4. Prints the returned `model` and `providerId` metadata.
5. Stops the client cleanly.

No API key, Azure credentials, or `.env` file is used. The script tests the Copilot authentication already present on the local computer, such as a GitHub Copilot sign-in through VS Code or the Copilot CLI.

## Prerequisites

- Node.js 20 or later
- A Microsoft/GitHub Copilot account authenticated on the local machine

## Install

```powershell
npm install @microsoft/copilot-sdk tsx
```

## Run

```powershell
npx tsx identify-copilot-model.ts
```

## Example output

```text
Response: Connection successful
Model: mai-code-2-flash
Provider: copilot
```

The selected model can vary based on account entitlement, organization policy, model availability, and automatic routing. A value may appear as `Not reported` if the runtime does not provide it.

## Security

Do not add credentials to this repository. The script uses existing local Copilot authentication and never prints tokens.
