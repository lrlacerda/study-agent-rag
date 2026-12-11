import { describe, expect, it } from "vitest";
import { Bm25Index, tokenize } from "../src/bm25.js";
import { chunkMarkdown } from "../src/chunk.js";
import { buildIndex } from "../src/corpus.js";
import { runTool } from "../src/tools.js";

describe("tokenize", () => {
  it("remove acentos, stopwords e plural simples", () => {
    expect(tokenize("As ALUCINAÇÕES dos modelos")).toEqual(["alucinacoe", "modelo"]);
  });
});

describe("chunkMarkdown", () => {
  it("divide por títulos e gera ids estáveis", () => {
    const md = "# Título\n\nIntro.\n\n## Seção A\n\nTexto A.\n\n## Seção B\n\nTexto B.";
    const chunks = chunkMarkdown("x.md", md);
    expect(chunks.map((c) => c.heading)).toEqual(["Título", "Seção A", "Seção B"]);
    expect(chunks.map((c) => c.id)).toEqual(["x.md#0", "x.md#1", "x.md#2"]);
  });

  it("quebra seções longas com sobreposição", () => {
    const para = (n: number) => Array.from({ length: 100 }, (_, i) => `p${n}w${i}`).join(" ");
    const md = `## Longa\n\n${para(1)}\n\n${para(2)}\n\n${para(3)}`;
    const chunks = chunkMarkdown("y.md", md, { maxWords: 150, overlapWords: 10 });
    expect(chunks.length).toBeGreaterThan(1);
    // o início do 2º chunk repete o fim do 1º
    expect(chunks[1].text.startsWith("p1w90")).toBe(true);
  });
});

describe("Bm25Index", () => {
  const index = new Bm25Index([
    { id: "a#0", doc: "a", title: "Animais", heading: "Gatos", text: "gatos gostam de dormir ao sol" },
    { id: "b#0", doc: "b", title: "Animais", heading: "Cães", text: "cães gostam de correr no parque" },
  ]);
  it("ranqueia o trecho mais relevante primeiro", () => {
    expect(index.search("onde os gatos dormem")[0].chunk.id).toBe("a#0");
  });
  it("retorna vazio quando nada casa", () => {
    expect(index.search("astrofísica quântica")).toEqual([]);
  });
});

describe("ferramentas", () => {
  const index = buildIndex();

  it("search_docs encontra conteúdo no escopo", () => {
    const out = JSON.parse(runTool(index, "search_docs", { query: "o que é RAG" }).content);
    expect(out.found).toBe(true);
    expect(out.results[0].id).toMatch(/^02-rag/);
  });

  it("search_docs devolve found=false fora do escopo (guardrail)", () => {
    const out = JSON.parse(runTool(index, "search_docs", { query: "receita de bolo de cenoura" }).content);
    expect(out.found).toBe(false);
    expect(out.results).toEqual([]);
  });

  it("valida entradas e devolve erro claro", () => {
    const r = runTool(index, "search_docs", { query: "   " });
    expect(r.isError).toBe(true);
    expect(runTool(index, "read_chunk", { id: "nao-existe#9" }).isError).toBe(true);
    expect(runTool(index, "ferramenta_x", {}).isError).toBe(true);
  });

  it("read_chunk devolve o trecho completo", () => {
    const id = JSON.parse(runTool(index, "search_docs", { query: "red teaming" }).content).results[0].id;
    const chunk = JSON.parse(runTool(index, "read_chunk", { id }).content);
    expect(chunk.id).toBe(id);
    expect(chunk.text.length).toBeGreaterThan(20);
  });
});
