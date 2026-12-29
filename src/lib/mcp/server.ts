import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import { getCatalogItems, getCatalogItemBySlug, getCatalogCategories } from "@/lib/catalog/repository";

function createSkillVerseMcpServer() {
  const server = new McpServer({ name: "skillverse", version: "0.1.0" });

  server.registerTool("search_skills", {
    description: "Search published AI Skills in the public SkillVerse catalog.",
    inputSchema: z.object({ query: z.string().max(120).optional(), category: z.string().max(80).optional() }),
  }, async ({ query, category }) => {
    const items = await getCatalogItems({ type: "skill", query, category });
    return { content: [{ type: "text", text: JSON.stringify(items.map(({ slug, name, short_description, category, version, integration_status }) => ({ slug, name, short_description, category, version, integration_status }))) }] };
  });

  server.registerTool("search_plugins", {
    description: "Search published AI Plugins and their integration status in the public SkillVerse catalog.",
    inputSchema: z.object({ query: z.string().max(120).optional(), category: z.string().max(80).optional() }),
  }, async ({ query, category }) => {
    const items = await getCatalogItems({ type: "plugin", query, category });
    return { content: [{ type: "text", text: JSON.stringify(items.map(({ slug, name, short_description, category, version, integration_status, permissions }) => ({ slug, name, short_description, category, version, integration_status, permissions }))) }] };
  });

  server.registerTool("get_item_details", {
    description: "Read the public details of one published SkillVerse Skill or Plugin by type and slug.",
    inputSchema: z.object({ type: z.enum(["skill", "plugin"]), slug: z.string().min(1).max(100) }),
  }, async ({ type, slug }) => {
    const item = await getCatalogItemBySlug(type, slug);
    if (!item) return { content: [{ type: "text", text: "No published catalog item matches that type and slug." }], isError: true };
    return { content: [{ type: "text", text: JSON.stringify(item) }] };
  });

  server.registerTool("list_categories", {
    description: "List the categories currently represented in the published SkillVerse catalog.",
    inputSchema: z.object({ type: z.enum(["skill", "plugin", "all"]).optional() }),
  }, async ({ type }) => {
    const categories = type === "all"
      ? [...new Set([...(await getCatalogCategories("skill")).slice(1), ...(await getCatalogCategories("plugin")).slice(1)])].sort()
      : await getCatalogCategories(type ?? undefined);
    return { content: [{ type: "text", text: JSON.stringify(categories.filter(value => value !== "All")) }] };
  });

  return server;
}

// The handler creates a fresh MCP server for each request (stateless remote endpoint).
export const skillVerseMcpHandler = createMcpHandler(createSkillVerseMcpServer);
