import { approveAll, CopilotClient, defineTool } from "@microsoft/copilot-sdk";
import * as readline from "node:readline";

const getWeather = defineTool("get_weather", {
  description: "Get the current weather for a city",
  parameters: {
    type: "object",
    properties: {
      city: { type: "string", description: "The city name" },
    },
    required: ["city"],
  },
  handler: async ({ city }: { city: string }) => {
    const conditions = ["sunny", "cloudy", "rainy", "partly cloudy"];
    const temp = Math.floor(Math.random() * 30) + 50;
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    return { city, temperature: `${temp}°F`, condition };
  },
});

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    const session = await client.createSession({
      model: "auto",
      events: { streaming: true },
      permissions: { onRequest: approveAll },
      tools: { definitions: [getWeather] },
    });

    session.on("assistant.message_delta", (event) => {
      process.stdout.write(event.data.deltaContent);
    });

    console.log("🌤️  Weather Assistant (type 'exit' to quit)");
    console.log("   Try: What's the weather in Paris?\n");

    while (true) {
      const input = await new Promise<string>((resolve) => rl.question("You: ", resolve));
      if (input.trim().toLowerCase() === "exit") break;
      if (!input.trim()) continue;

      process.stdout.write("Assistant: ");
      await session.sendAndWait({ prompt: input });
      console.log("\n");
    }
  } finally {
    rl.close();
    await client.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
