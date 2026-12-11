import type { Bm25Index } from "./bm25.js";

/** Abaixo deste score, a busca é considerada sem resultado relevante (guardrail contra respostas inventadas). */
export const MIN_SCORE = Number(process.env.MIN_SCORE ?? 1.0);

export interface ToolDef {
  name: string;
  description: string;
  input_schema: {
    type: "object";
    properties: Record<string, unknown>;
    required: string[];
  };
}

/** Definições das ferramentas, no formato de tool use da API do Claude. */
export const TOOL_DEFS: ToolDef[] = [
  {
    name: "search_docs",
    description:
      "Busca trechos relevantes nas notas de estudo (IA generativa, RAG, agentes, MCP, avaliação, Foundry). " +
      "Use sempre antes de responder perguntas sobre esses temas. Retorna trechos com id, título e score. " +
      "Se found for false, não há base nos documentos para responder.",
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Consulta em linguagem natural ou palavras-chave." },
        top_k: { type: "integer", description: "Quantidade de trechos (1 a 8). Padrão 4." },
      },
      required: ["query"],
    },
  },
  {
    name: "read_chunk",
    description: "Lê o texto completo de um trecho a partir do seu id (ex.: 02-rag-recuperacao-aumentada.md#1).",
    input_schema: {
      type: "object",
      properties: { id: { type: "string", description: "Id do trecho, como retornado por search_docs." } },
      required: ["id"],
    },
  },
];

export interface ToolResult {
  /** Texto (JSON) devolvido ao modelo. */
  content: string;
  isError: boolean;
}

/** Executa uma ferramenta pelo nome. Entradas são validadas; erros voltam como mensagem clara ao modelo. */
export function runTool(index: Bm25Index, name: string, input: unknown): ToolResult {
  const args = (input ?? {}) as Record<string, unknown>;
  try {
    if (name === "search_docs") {
      const query = typeof args.query === "string" ? args.query.trim() : "";
      if (!query) return { content: JSON.stringify({ error: "O campo 'query' é obrigatório." }), isError: true };
      const k = Math.min(8, Math.max(1, Number.isInteger(args.top_k) ? (args.top_k as number) : 4));
      const hits = index.search(query, k).filter((h) => h.score >= MIN_SCORE);
      return {
        content: JSON.stringify({
          found: hits.length > 0,
          results: hits.map((h) => ({
            id: h.chunk.id,
            heading: h.chunk.heading,
            score: Number(h.score.toFixed(2)),
            text: h.chunk.text,
          })),
        }),
        isError: false,
      };
    }
    if (name === "read_chunk") {
      const id = typeof args.id === "string" ? args.id : "";
      const chunk = index.getChunk(id);
      if (!chunk) return { content: JSON.stringify({ error: `Trecho '${id}' não encontrado.` }), isError: true };
      return { content: JSON.stringify(chunk), isError: false };
    }
    return { content: JSON.stringify({ error: `Ferramenta desconhecida: ${name}` }), isError: true };
  } catch (e) {
    return { content: JSON.stringify({ error: String(e) }), isError: true };
  }
}
