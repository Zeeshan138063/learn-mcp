import { McpServer } from "@modelcontextprotocol/server";
import { createMcpHandler } from "agents/mcp/server";
import { z } from "zod";

// The factory: it runs once per request and builds a fresh server each time,
// so nothing from one user's request can leak into another's.
function createServer(): McpServer {
	const server = new McpServer({ name: "learn-mcp-step-01", version: "1.0.0" });

	server.registerTool(
		"greet",
		{
			title: "Greet someone",
			// The model reads this to decide when to call the tool.
			description:
				"Returns a friendly greeting for one person. Use it when the user asks to greet, welcome or say hello to someone by name.",
			inputSchema: z.object({
				name: z
					.string()
					.trim()
					.min(1)
					.max(100)
					.describe("The name of the person to greet, for example Ayesha"),
			}),
			outputSchema: z.object({ greeting: z.string() }),
			// Hints for the AI app: this tool changes nothing and calls no outside service.
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ name }) => {
			const greeting = `Hello, ${name}! Welcome to Stockroom.`;
			return {
				// Plain text for the model to read, and the same answer as data for programs.
				content: [{ type: "text", text: greeting }],
				structuredContent: { greeting },
			};
		},
	);

	server.registerTool(
		"get_time",
		{
			title: "Get the current time",
			description:
				"Returns the current date and time in one timezone. Use it when the user asks what time or date it is, here or in a particular place. Without a timezone it answers in UTC.",
			inputSchema: z.object({
				timezone: z
					.string()
					.max(64)
					.optional()
					.describe("An IANA timezone name, for example Asia/Karachi. Defaults to UTC."),
			}),
			outputSchema: z.object({
				timezone: z.string(),
				localTime: z.string(),
				utc: z.string(),
			}),
			annotations: { readOnlyHint: true, openWorldHint: false },
		},
		async ({ timezone = "UTC" }) => {
			const now = new Date();
			let localTime: string;
			try {
				localTime = new Intl.DateTimeFormat("en-GB", {
					dateStyle: "full",
					timeStyle: "long",
					timeZone: timezone,
				}).format(now);
			} catch {
				// An unknown timezone throws. Tell the model how to fix it so it can try again.
				return {
					isError: true,
					content: [
						{
							type: "text",
							text: `"${timezone}" is not a known timezone. Use an IANA name such as Asia/Karachi or Europe/London.`,
						},
					],
				};
			}
			return {
				content: [{ type: "text", text: `It is ${localTime} (${timezone}).` }],
				structuredContent: { timezone, localTime, utc: now.toISOString() },
			};
		},
	);

	return server;
}

// The handler is created once, when the Worker starts. That is safe because it
// holds no request data. It answers MCP requests at /mcp.
const handleMcp = createMcpHandler(createServer,{route:"/mcp"});

export default {
	fetch(request, env, ctx) {
		return handleMcp(request, env, ctx);
	},
} satisfies ExportedHandler;
