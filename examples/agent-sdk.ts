// Claude Agent SDK (TypeScript). Other agent frameworks use a similar MCP config.
// Run with CLEANNOISE_API_KEY set to a key from https://www.cleannoise.app/account
import { query } from "@anthropic-ai/claude-agent-sdk";

for await (const message of query({
  prompt: "Clean the background noise from ./episode-12.mp3 and save the result next to it.",
  options: {
    mcpServers: {
      cleannoise: {
        type: "http",
        url: "https://www.cleannoise.app/api/mcp",
        headers: { Authorization: `Bearer ${process.env.CLEANNOISE_API_KEY}` },
      },
    },
    // curl lets the agent PUT local files to the upload URL
    allowedTools: ["mcp__cleannoise__*", "Bash(curl:*)"],
  },
})) {
  if (message.type === "result") console.log(message);
}
