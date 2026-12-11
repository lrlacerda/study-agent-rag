import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { Bm25Index } from "./bm25.js";
import { chunkMarkdown, type Chunk } from "./chunk.js";

/** Pasta padrão com os documentos (raiz do projeto, ../docs a partir de src). */
export const DEFAULT_DOCS_DIR = resolve(fileURLToPath(new URL("../docs", import.meta.url)));

export function loadChunks(dir: string = process.env.DOCS_DIR ?? DEFAULT_DOCS_DIR): Chunk[] {
  const files = readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  if (files.length === 0) throw new Error(`Nenhum arquivo .md encontrado em ${dir}`);
  return files.flatMap((f) => chunkMarkdown(f, readFileSync(join(dir, f), "utf8")));
}

export function buildIndex(dir?: string): Bm25Index {
  return new Bm25Index(loadChunks(dir));
}
