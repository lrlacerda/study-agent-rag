import { readFileSync } from "node:fs";
import { buildIndex } from "./corpus.js";

interface Case {
  q: string;
  expect: string;
}

/**
 * Avaliação da RECUPERAÇÃO (não da geração): para cada pergunta de referência, verifica em que
 * posição aparece o primeiro trecho do documento esperado. Roda sem API, então serve para CI.
 * Métricas: hit@1, hit@3 e MRR (Mean Reciprocal Rank).
 */
export function evaluate(cases: Case[], k = 3) {
  const index = buildIndex();
  let hit1 = 0;
  let hitK = 0;
  let rr = 0;
  const misses: string[] = [];

  for (const c of cases) {
    const hits = index.search(c.q, 8);
    const rank = hits.findIndex((h) => h.chunk.doc === c.expect) + 1; // 0 = não encontrado
    if (rank === 1) hit1++;
    if (rank >= 1 && rank <= k) hitK++;
    if (rank >= 1) rr += 1 / rank;
    if (rank === 0 || rank > k) misses.push(`${c.q}  (esperado: ${c.expect}, posição: ${rank || "—"})`);
  }
  const n = cases.length;
  return { n, hit1: hit1 / n, hitK: hitK / n, mrr: rr / n, k, misses };
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop()!);
if (isMain) {
  const load = (f: string): Case[] => JSON.parse(readFileSync(new URL(`../eval/${f}`, import.meta.url), "utf8"));
  // "fácil": perguntas que reutilizam o vocabulário dos documentos. "difícil": paráfrases sem as mesmas palavras.
  const sets = [
    { name: "fácil (vocabulário dos documentos)", file: "golden.json", gate: true },
    { name: "difícil (paráfrases)", file: "golden-hard.json", gate: false },
  ];
  const MIN_HIT_K = Number(process.env.MIN_HIT_K ?? 0.85);
  let failed = false;
  for (const s of sets) {
    const r = evaluate(load(s.file));
    console.log(`\n== ${s.name}: ${r.n} perguntas`);
    console.log(`hit@1: ${(r.hit1 * 100).toFixed(1)}%   hit@${r.k}: ${(r.hitK * 100).toFixed(1)}%   MRR: ${r.mrr.toFixed(3)}`);
    if (r.misses.length) console.log("Erros de recuperação:\n- " + r.misses.join("\n- "));
    if (s.gate && r.hitK < MIN_HIT_K) {
      console.error(`FALHOU: hit@${r.k} abaixo de ${(MIN_HIT_K * 100).toFixed(0)}% no conjunto fácil`);
      failed = true;
    }
  }
  if (failed) process.exit(1);
}
