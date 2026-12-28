import { defineConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default defineConfig({
	worker: {
		name: "learn-mcp-step-01",
		// Which version of Cloudflare's runtime behaviour we build against (a UTC date).
		compatibilityDate: "2026-12-16",
		entrypoint,
	},
});
