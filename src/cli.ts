import Anthropic from "@anthropic-ai/sdk";
import { runAgent } from "./agent.js";
import { buildIndex } from "./corpus.js";
import { MIN_SCORE } from "./tools.js";
import { Tracer } from "./trace.js";

const args = process.argv.slice(2);
const searchOnly = args.includes("--search-only");
const question = args.filter((a) => !a.startsWith("--")).join(" ").trim();

if (!question) {
  console.error('Uso: npm run ask -- "sua pergunta"   (adicione --search-only para ver só a recuperação, sem API)');
  process.exit(1);
}

const index = buildIndex();

if (searchOnly) {
  const hits = index.search(question, 4);
  if (hits.length === 0) console.log("Nenhum trecho encontrado.");
  for (const h of hits) {
    const flag = h.score >= MIN_SCORE ? "" : "  (abaixo do limite de relevância)";
    console.log(`\n[${h.chunk.id}] ${h.chunk.heading}  score=${h.score.toFixed(2)}${flag}\n${h.chunk.text}`);
  }
  process.exit(0);
}

if (!process.env.ANTHROPIC_API_KEY) {
  console.error("Defina ANTHROPIC_API_KEY (veja .env.example) ou use --search-only.");
  process.exit(1);
}

const tracer = new Tracer("traces/agent.jsonl");
const result = await runAgent(question, { client: new Anthropic(), index, tracer });

console.log(result.answer);
console.error(
  `\n— passos: ${result.steps} | trechos recuperados: ${result.retrieved.join(", ") || "nenhum"}` +
    (result.fallback ? " | FALLBACK" : ""),
);
