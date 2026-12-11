import { appendFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

export interface TraceEvent {
  ts: string;
  type: "model_call" | "tool_call" | "final" | "fallback";
  data: Record<string, unknown>;
}

/**
 * Registro simples de observabilidade: cada chamada de modelo e de ferramenta vira um evento
 * (com latência e tokens), guardado em memória e, opcionalmente, em um arquivo JSONL.
 */
export class Tracer {
  readonly events: TraceEvent[] = [];

  constructor(private readonly file?: string) {
    if (file) mkdirSync(dirname(file), { recursive: true });
  }

  log(type: TraceEvent["type"], data: Record<string, unknown>): void {
    const ev: TraceEvent = { ts: new Date().toISOString(), type, data };
    this.events.push(ev);
    if (this.file) appendFileSync(this.file, JSON.stringify(ev) + "\n");
  }
}
