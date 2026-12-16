import { approveAll, CopilotClient, defineTool } from "@microsoft/copilot-sdk";

const getWeather = defineTool("get_weather", {
  description: "Get the current weather for a city",
  parameters: {
    type: "object",
    properties: {
      city: { type: "string", description: "The city name" },
    },
    required: ["city"],
  },
  handler: async (args: { city: string }) => {
    const conditions = ["sunny", "cloudy", "rainy", "partly cloudy"];
    const temp = Math.floor(Math.random() * 30) + 50;
    const condition = conditions[Math.floor(Math.random() * conditions.length)];
    return { city: args.city, temperature: `${temp}°F`, condition };
  },
});

async function main() {
  const client = new CopilotClient({ mode: "coding-agent" });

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
    session.on("session.idle", () => console.log());

    await session.sendAndWait({
      prompt:
        "What's the weather like in Seattle and Tokyo? Use the get_weather tool for both cities.",
    });
  } finally {
    await client.stop();
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
