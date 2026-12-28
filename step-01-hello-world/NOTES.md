# Step 01: Hello World

**Live MCP URL:** https://learn-mcp-step-01.zeeshan-nu.workers.dev/mcp

A minimal remote MCP server on Cloudflare Workers with two tools, `greet` and `get_time`. It is stateless: every request builds a new server, so nothing is kept between calls.

## Run, test and deploy

Run these inside `step-01-hello-world/`.

| What | Command |
| --- | --- |
| Install packages | `npm install` |
| Run locally (http://localhost:5173/mcp) | `npm run dev` |
| Run the tests (7 tests, in the Workers runtime) | `npm test` |
| Type-check | `npm run typecheck` |
| Sign in to Cloudflare (once) | `npx cf auth login` |
| Deploy | `npm run deploy` |

Try the tools in the MCP Inspector, locally or against the live URL:

```bash
npx @modelcontextprotocol/inspector@2.19.0 --transport http --server-url https://learn-mcp-step-01.zeeshan-nu.workers.dev/mcp --protocol-era modern
```

## Decisions

- Replaced Vite+ (from Cloudflare's starter) with plain Vite and Vitest, because `vite-plus` 1.4.0 had two high-severity security advisories. `npm audit` now finds 0 vulnerabilities.
- Added a seventh test, "builds a new server for every request". Breaking a throwaway copy on purpose showed that the 20-requests test alone passes even with one shared server, because `greet` answers too fast for requests to overlap.

## Tested in

- Claude (custom connector, no sign-in): `claude.png`
- ChatGPT (ChatGPT Plugins, no authentication): `chatgpt.png`

## Key terms

| Term | Meaning |
| --- | --- |
| **MCP (Model Context Protocol)** | A shared protocol: the rules for how AI apps and tool servers talk (what a request, a reply and a tool list look like). Claude, ChatGPT and my Worker share no code, only these rules, which is why one server works in both |
| **Protocol** | An agreed set of rules for exchanging messages, like a common language two strangers both speak. HTTP is another example |
| **Host** | The AI app the user talks to, such as Claude or ChatGPT. It decides which tool to use and writes the final answer the user reads |
| **Client (MCP client)** | Software inside the host that opens the connection and sends the request to the server. Every host has its own: Anthropic wrote Claude's, OpenAI wrote ChatGPT's |
| **Server (MCP server)** | My Cloudflare Worker, `learn-mcp-step-01`. It lists its tools and runs them when asked. Cloudflare is where it runs, the Worker is the server |
| **Transport** | The road messages travel on. Remote servers use **Streamable HTTP**: ordinary web requests to `/mcp`. Not the same as the client, which travels on the road |
| **Tool** | A function I implemented that the model can call, such as `greet`. It has a name, a description, an input schema and a handler |
| **Tool description** | Plain-English text that tells the model when to use the tool. The model chooses tools by reading it |
| **Input schema** | The rules for what the model must send, written with Zod, for example `name` is required text |
| **Stateless** | The server remembers nothing between calls. `createServer` runs on every request, so each call gets a new server |
| **Factory** | A function that builds a new object each time it's called. `createServer` is my server factory |
| **Worker** | A small program that runs on Cloudflare's servers around the world, with no machine for me to manage |
| **Deploy** | Put the code online at a public address |
| **MCP Inspector** | A test page for listing and calling a server's tools without an AI app, to check the server on its own |
| **Annotations** | Hints for the host about a tool, such as `readOnlyHint: true`, meaning it changes nothing, so ChatGPT doesn't ask the user to confirm |

**One message, end to end:** I type a request → the **host** picks the `greet` tool → its **client** sends the request over **Streamable HTTP** to `/mcp` → my **server** runs `greet` and replies → the **host** writes the final answer (ChatGPT added emojis; the greeting itself came from my server).

## What I learned

- The host is the app that uses our MCP server, like Claude or ChatGPT.
- The client is software inside the host. Claude has its own client, and ChatGPT wrote its own.
- The server is the Cloudflare Worker where our MCP server actually runs.
- Tools are the functions we implemented.

## Reflection

- What I learned: the roles of host, client, server and tools, and that one server works in both Claude and ChatGPT.
- What was hard, and how I got past it: figuring out what the client is. I learned it from Claude and explored more.
- What I will learn next on my own: explore the practice questions in detail, then create my own cross-questions based on what I know.
