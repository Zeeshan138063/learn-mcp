import { exports } from "cloudflare:workers";
import { McpServer } from "@modelcontextprotocol/server";
import { describe, expect, it, vi } from "vitest";

const PROTOCOL_VERSION = "2026-07-28";

type ToolResult = {
	isError?: boolean;
	content: { type: string; text: string }[];
	structuredContent?: Record<string, string>;
};

// Calls one tool the way an AI app does: a JSON message sent by POST to /mcp.
async function callTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
	const response = await exports.default.fetch("https://example.com/mcp", {
		method: "POST",
		headers: {
			"content-type": "application/json",
			accept: "application/json, text/event-stream",
			"mcp-protocol-version": PROTOCOL_VERSION,
			"mcp-method": "tools/call",
			"mcp-name": name,
		},
		body: JSON.stringify({
			jsonrpc: "2.0",
			id: 1,
			method: "tools/call",
			params: {
				name,
				arguments: args,
				// There is no handshake, so every request says who is calling and what it supports.
				_meta: {
					"io.modelcontextprotocol/protocolVersion": PROTOCOL_VERSION,
					"io.modelcontextprotocol/clientInfo": { name: "test", version: "1.0.0" },
					"io.modelcontextprotocol/clientCapabilities": {},
				},
			},
		}),
	});
	expect(response.status).toBe(200);
	const body = (await response.json()) as { result: ToolResult };
	return body.result;
}

describe("greet", () => {
	it("greets the person by name", async () => {
		const result = await callTool("greet", { name: "Ayesha" });
		expect(result.structuredContent?.greeting).toContain("Ayesha");
	});

	it("rejects a missing or blank name", async () => {
		expect((await callTool("greet", {})).isError).toBe(true);
		expect((await callTool("greet", { name: "   " })).isError).toBe(true);
	});

	// All 20 requests use the same message id on purpose, so a mix-up can't be
	// hidden by different ids.
	it("keeps 20 requests sent at once separate", async () => {
		const names = Array.from({ length: 20 }, (_, i) => `Person-${i + 1}`);
		const results = await Promise.all(names.map((name) => callTool("greet", { name })));
		const greetings = results.map((result) => result.structuredContent?.greeting);
		expect(greetings).toEqual(names.map((name) => `Hello, ${name}! Welcome to Stockroom.`));
	});
});

describe("stateless server", () => {
	// greet answers so fast that requests rarely overlap, so the test above can
	// pass even with one shared server. This one checks the rule directly: each
	// request must build its own server, which registers both tools again.
	it("builds a new server for every request", async () => {
		const registerTool = vi.spyOn(McpServer.prototype, "registerTool");
		try {
			await Promise.all([1, 2, 3].map((n) => callTool("greet", { name: `Person-${n}` })));
			expect(new Set(registerTool.mock.contexts).size).toBe(3);
		} finally {
			registerTool.mockRestore();
		}
	});
});

describe("get_time", () => {
	it("uses the timezone it is given", async () => {
		const result = await callTool("get_time", { timezone: "Asia/Karachi" });
		expect(result.structuredContent?.timezone).toBe("Asia/Karachi");
		expect(result.structuredContent?.localTime).toContain("GMT+5");
	});

	it("uses UTC when no timezone is given", async () => {
		const result = await callTool("get_time", {});
		expect(result.structuredContent?.timezone).toBe("UTC");
	});

	it("explains an unknown timezone instead of crashing", async () => {
		const result = await callTool("get_time", { timezone: "Mars/Base" });
		expect(result.isError).toBe(true);
		expect(result.content[0]?.text).toContain("Asia/Karachi");
	});
});
