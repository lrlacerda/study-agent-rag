import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

/** Teste de integração: sobe o servidor MCP de verdade (stdio) e conversa com ele como um cliente. */
describe("servidor MCP", () => {
  let client: Client;

  beforeAll(async () => {
    const transport = new StdioClientTransport({ command: "npx", args: ["tsx", "src/mcp-server.ts"] });
    client = new Client({ name: "teste", version: "0.0.0" });
    await client.connect(transport);
  }, 60_000);

  afterAll(async () => {
    await client?.close();
  });

  it("lista as ferramentas", async () => {
    const { tools } = await client.listTools();
    expect(tools.map((t) => t.name).sort()).toEqual(["read_chunk", "search_docs"]);
  });

  it("search_docs responde via protocolo", async () => {
    const res: any = await client.callTool({ name: "search_docs", arguments: { query: "o que é MCP" } });
    const payload = JSON.parse(res.content[0].text);
    expect(payload.found).toBe(true);
    expect(payload.results[0].id).toMatch(/^04-mcp/);
  });

  it("devolve erro para trecho inexistente", async () => {
    const res: any = await client.callTool({ name: "read_chunk", arguments: { id: "zzz#0" } });
    expect(res.isError).toBe(true);
  });
});
