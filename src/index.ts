#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { handleGenerateDocs } from "./tools/generate-docs.js";

const server = new McpServer({
  name: "doc-generator",
  version: "1.0.0",
}, {
  capabilities: { tools: {} },
});

server.registerTool(
  "generate_docs",
  {
    title: "Generate Docs",
    description: "Produces API documentation from source code",
    inputSchema: {
      code: z.string().describe("The source code to document"),
      language: z.string().describe('Programming language: "python" | "typescript" | "go"'),
      format: z.string().optional().describe("Optional: documentation format (e.g. markdown, jsdoc)"),
    },
  },
  async (input) => {
    try {
      const result = await handleGenerateDocs(input);
      return { content: [{ type: "text" as const, text: JSON.stringify(result, null, 2) }] };
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { content: [{ type: "text" as const, text: JSON.stringify({ error: message }) }] };
    }
  },
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("doc-generator MCP server running on stdio");
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
