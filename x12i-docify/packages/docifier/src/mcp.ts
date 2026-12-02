import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  createDocifierReader,
  missingCenterKeys,
  type ReaderScope,
} from "@x12i/docifier-reader";
import { z } from "zod";
import { createDocifierWriter } from "./writer.js";

const READ_TOOLS = [
  "list_packages",
  "get_package",
  "search",
  "list_records",
  "get_record",
  "get_markdown",
  "neighbors",
  "path",
] as const;

export function mcpToolNames(env: Record<string, string | undefined> = process.env): string[] {
  const names: string[] = [...READ_TOOLS];
  if (env.DOCIFIER_WRITE === "1" && missingCenterKeys(env).length === 0) {
    names.push("push_package");
  }
  return names;
}

function text(value: unknown) {
  return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}

export async function startMcp(options: { cwd: string; homeDir: string }): Promise<void> {
  const server = new McpServer({ name: "docifier", version: "1.0.0" });
  const enabled = new Set(mcpToolNames(process.env));
  const open = (scope?: ReaderScope) =>
    createDocifierReader({
      scope: scope ?? "all",
      cwd: options.cwd,
      homeDir: options.homeDir,
    });

  if (enabled.has("list_packages")) {
    server.registerTool(
      "list_packages",
      {
        description: "List knowledge packages in the docifier center for the chosen install scope.",
        inputSchema: { scope: z.enum(["project", "global", "all"]).optional() },
      },
      async ({ scope }) => {
        const reader = await open(scope);
        try {
          return text(await reader.packages());
        } finally {
          await reader.close();
        }
      },
    );
  }

  if (enabled.has("get_package")) {
    server.registerTool(
      "get_package",
      {
        description: "Read one knowledge package summary and SDK meta.",
        inputSchema: { name: z.string() },
      },
      async ({ name }) => {
        const reader = await open("all");
        try {
          const sdk = await reader.use(name);
          return text({ packages: await reader.packages(), meta: sdk.meta() });
        } finally {
          await reader.close();
        }
      },
    );
  }

  if (enabled.has("search")) {
    server.registerTool(
      "search",
      {
        description: "Search the selected knowledge packages.",
        inputSchema: {
          query: z.string(),
          scope: z.enum(["project", "global", "all"]).optional(),
        },
      },
      async ({ query, scope }) => {
        const reader = await open(scope);
        try {
          return text(await reader.search(query));
        } finally {
          await reader.close();
        }
      },
    );
  }

  if (enabled.has("list_records")) {
    server.registerTool(
      "list_records",
      {
        description: "List knowledge records in one package.",
        inputSchema: { name: z.string(), type: z.string().optional() },
      },
      async ({ name, type }) => {
        const reader = await open("all");
        try {
          return text(await reader.listRecords(name, type));
        } finally {
          await reader.close();
        }
      },
    );
  }

  if (enabled.has("get_record") || enabled.has("get_markdown")) {
    const handler = async ({ name, kind, id }: { name: string; kind: string; id: string }) => {
      const reader = await open("all");
      try {
        return text({ name, kind, id, markdown: await reader.getMarkdown(name, kind, id) });
      } finally {
        await reader.close();
      }
    };
    const schema = {
      description: "Read one knowledge record as markdown.",
      inputSchema: { name: z.string(), kind: z.string(), id: z.string() },
    };
    if (enabled.has("get_record")) server.registerTool("get_record", schema, handler);
    if (enabled.has("get_markdown")) server.registerTool("get_markdown", schema, handler);
  }

  if (enabled.has("neighbors")) {
    server.registerTool(
      "neighbors",
      {
        description: "List catalog-graph neighbors of a Nexum node id.",
        inputSchema: { nodeId: z.string() },
      },
      async ({ nodeId }) => {
        const reader = await open("all");
        try {
          return text(await reader.neighbors(nodeId));
        } finally {
          await reader.close();
        }
      },
    );
  }

  if (enabled.has("path")) {
    server.registerTool(
      "path",
      {
        description: "Find a catalog-graph path between two Nexum node ids.",
        inputSchema: { fromId: z.string(), toId: z.string() },
      },
      async ({ fromId, toId }) => {
        const reader = await open("all");
        try {
          return text(await reader.path(fromId, toId));
        } finally {
          await reader.close();
        }
      },
    );
  }

  if (enabled.has("push_package")) {
    server.registerTool(
      "push_package",
      {
        description: "Push one docify.config.json library into the hybrid-db center.",
        inputSchema: { config: z.string() },
      },
      async ({ config }) => {
        const writer = await createDocifierWriter({ homeDir: options.homeDir });
        try {
          return text(await writer.push(config));
        } finally {
          await writer.close();
        }
      },
    );
  }

  await server.connect(new StdioServerTransport());
}
