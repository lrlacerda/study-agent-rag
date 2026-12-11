import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { buildIndex } from "./corpus.js";
import { runTool } from "./tools.js";

/**
 * Servidor MCP (transporte stdio) que expõe a busca nas notas de estudo como ferramentas.
 * Qualquer cliente MCP (editor, chat, outro agente) pode usar a mesma base de conhecimento.
 */
const index = buildIndex();
const server = new McpServer({ name: "study-agent-rag", version: "0.1.0" });

server.registerTool(
  "search_docs",
  {
    description:
      "Busca trechos relevantes nas notas de estudo sobre IA aplicada. Retorna id, título, score e texto. " +
      "found=false significa que não há base nos documentos.",
    inputSchema: {
      query: z.string().min(1).describe("Consulta em linguagem natural ou palavras-chave."),
      top_k: z.number().int().min(1).max(8).optional().describe("Quantidade de trechos. Padrão 4."),
    },
  },
  async ({ query, top_k }) => {
    const out = runTool(index, "search_docs", { query, top_k });
    return { content: [{ type: "text" as const, text: out.content }], isError: out.isError };
  },
);

server.registerTool(
  "read_chunk",
  {
    description: "Lê o texto completo de um trecho pelo id (ex.: 02-rag-recuperacao-aumentada.md#1).",
    inputSchema: { id: z.string().min(1) },
  },
  async ({ id }) => {
    const out = runTool(index, "read_chunk", { id });
    return { content: [{ type: "text" as const, text: out.content }], isError: out.isError };
  },
);

await server.connect(new StdioServerTransport());
// stdout é reservado ao protocolo MCP; logs vão para stderr.
console.error(`study-agent-rag MCP pronto (${index.size} trechos indexados)`);
