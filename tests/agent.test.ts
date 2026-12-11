import { describe, expect, it } from "vitest";
import { runAgent, type MessagesClient } from "../src/agent.js";
import { buildIndex } from "../src/corpus.js";
import { Tracer } from "../src/trace.js";

/** Cliente simulado: devolve respostas pré-definidas e guarda o que o agente enviou. */
function mockClient(script: any[]): MessagesClient & { calls: any[] } {
  const calls: any[] = [];
  let i = 0;
  return {
    calls,
    messages: {
      async create(params: any) {
        calls.push(JSON.parse(JSON.stringify(params)));
        const r = script[Math.min(i++, script.length - 1)];
        return { usage: { input_tokens: 10, output_tokens: 5 }, ...r };
      },
    },
  };
}

const toolUse = (query: string) => ({
  stop_reason: "tool_use",
  content: [{ type: "tool_use", id: "tu_1", name: "search_docs", input: { query } }],
});
const finalText = (text: string) => ({ stop_reason: "end_turn", content: [{ type: "text", text }] });

describe("runAgent (laço de tool use)", () => {
  const index = buildIndex();

  it("chama a busca, devolve o resultado ao modelo e conclui", async () => {
    const client = mockClient([toolUse("o que é RAG"), finalText("RAG combina busca e geração [02-rag-recuperacao-aumentada.md#0]")]);
    const tracer = new Tracer();
    const r = await runAgent("O que é RAG?", { client, index, tracer });

    expect(r.fallback).toBe(false);
    expect(r.steps).toBe(2);
    expect(r.answer).toContain("RAG");
    expect(r.retrieved.some((id) => id.startsWith("02-rag"))).toBe(true);

    // a 2ª chamada ao modelo carrega o tool_result com os trechos
    const second = client.calls[1].messages.at(-1);
    expect(second.content[0].type).toBe("tool_result");
    expect(JSON.parse(second.content[0].content).found).toBe(true);

    // observabilidade: modelo x2, ferramenta x1, final x1
    expect(tracer.events.map((e) => e.type)).toEqual(["model_call", "tool_call", "model_call", "final"]);
  });

  it("repassa found=false ao modelo quando não há base nos documentos", async () => {
    const client = mockClient([toolUse("receita de bolo"), finalText("Não encontrei isso nas notas.")]);
    const r = await runAgent("Receita de bolo?", { client, index });
    expect(r.retrieved).toEqual([]);
    const toolResult = client.calls[1].messages.at(-1).content[0];
    expect(JSON.parse(toolResult.content).found).toBe(false);
  });

  it("aplica o fallback ao atingir o limite de passos", async () => {
    const client = mockClient([toolUse("rag")]); // pede ferramenta para sempre
    const tracer = new Tracer();
    const r = await runAgent("loop", { client, index, maxSteps: 3, tracer });
    expect(r.fallback).toBe(true);
    expect(r.steps).toBe(3);
    expect(client.calls).toHaveLength(3);
    expect(tracer.events.at(-1)?.type).toBe("fallback");
  });

  it("envia ferramentas e instruções de sistema na chamada", async () => {
    const client = mockClient([finalText("ok")]);
    await runAgent("oi", { client, index });
    expect(client.calls[0].tools.map((t: any) => t.name)).toEqual(["search_docs", "read_chunk"]);
    expect(client.calls[0].system).toContain("search_docs");
  });
});
