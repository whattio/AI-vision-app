#!/usr/bin/env node

/**
 * whatt.io AI Vision (My Product Passports) — Stdio MCP Server
 * https://github.com/whattio/AI-vision-app
 *
 * Standalone Model Context Protocol (MCP) server over standard I/O (stdio).
 * Compatible with Claude Desktop, Cursor, Antigravity, Asgaard OS, and any MCP-compliant AI client.
 *
 * Copyright (c) 2026 Asgaard Technology / whatt.io (created by Stefan Larsson)
 * License: GNU AGPLv3 + Dual Commercial License (see LICENSE and COMMERCIAL-LICENSE.md)
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { VISION_MCP_TOOLS } from './tools.js';
import { executeVisionTool } from './handler.js';

const server = new Server(
  {
    name: "vision-database",
    version: "1.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: VISION_MCP_TOOLS
  };
});

// Call a specific tool
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    const result = await executeVisionTool(name, args || {});
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `[Vision MCP Error] ${error.message}`
        }
      ]
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal error starting Vision MCP server:", err);
  process.exit(1);
});
