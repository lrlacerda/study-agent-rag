import type { Chunk } from "./chunk.js";

const STOPWORDS = new Set(
  (
    "a o as os um uma uns umas de do da dos das em no na nos nas por para com sem sobre entre " +
    "e ou mas que se como ao aos ha foi sao ser esta estao isso essa esse este esta seu sua " +
    "seus suas mais muito pode podem qual quais quando onde porque pelo pela"
  ).split(/\s+/),
);

/** Normaliza (minúsculas, sem acentos), separa em termos e aplica um stemming leve de plural. */
export function tokenize(text: string): string[] {
  const norm = text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
  const raw = norm.split(/[^a-z0-9]+/).filter((t) => t.length > 1 && !STOPWORDS.has(t));
  return raw.map((t) => (t.length > 4 && t.endsWith("s") ? t.slice(0, -1) : t));
}

export interface SearchHit {
  chunk: Chunk;
  score: number;
}

/**
 * Índice BM25 em memória. Busca lexical: rápida, explicável e boa para siglas e termos exatos.
 * O título da seção entra no texto indexado, o que ajuda perguntas que citam o tema da seção.
 */
export class Bm25Index {
  private readonly docs: { chunk: Chunk; tf: Map<string, number>; len: number }[] = [];
  private readonly df = new Map<string, number>();
  private avgLen = 0;

  constructor(
    chunks: Chunk[],
    private readonly k1 = 1.5,
    private readonly b = 0.75,
  ) {
    for (const chunk of chunks) {
      // título do documento + título da seção (2x) + texto: dá contexto a trechos que não repetem o tema
      const tokens = tokenize(`${chunk.title} ${chunk.heading} ${chunk.heading} ${chunk.text}`);
      const tf = new Map<string, number>();
      for (const t of tokens) tf.set(t, (tf.get(t) ?? 0) + 1);
      for (const t of tf.keys()) this.df.set(t, (this.df.get(t) ?? 0) + 1);
      this.docs.push({ chunk, tf, len: tokens.length });
    }
    this.avgLen = this.docs.reduce((s, d) => s + d.len, 0) / Math.max(1, this.docs.length);
  }

  get size(): number {
    return this.docs.length;
  }

  getChunk(id: string): Chunk | undefined {
    return this.docs.find((d) => d.chunk.id === id)?.chunk;
  }

  search(query: string, topK = 4): SearchHit[] {
    const terms = [...new Set(tokenize(query))];
    const N = this.docs.length;
    const hits: SearchHit[] = [];
    for (const d of this.docs) {
      let score = 0;
      for (const t of terms) {
        const f = d.tf.get(t);
        if (!f) continue;
        const n = this.df.get(t) ?? 0;
        const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
        score += idf * ((f * (this.k1 + 1)) / (f + this.k1 * (1 - this.b + (this.b * d.len) / this.avgLen)));
      }
      if (score > 0) hits.push({ chunk: d.chunk, score });
    }
    return hits.sort((a, b) => b.score - a.score).slice(0, topK);
  }
}
