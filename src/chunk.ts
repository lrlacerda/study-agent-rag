export interface Chunk {
  /** Identificador estável no formato "<arquivo>#<n>", usado nas citações. */
  id: string;
  /** Nome do arquivo de origem (sem caminho). */
  doc: string;
  /** Título do documento (primeiro "# "), indexado junto para dar contexto a cada trecho. */
  title: string;
  /** Título (heading) da seção a que o trecho pertence. */
  heading: string;
  text: string;
}

export interface ChunkOptions {
  /** Máximo de palavras por chunk. */
  maxWords?: number;
  /** Palavras repetidas do fim de um chunk no começo do próximo, quando uma seção é dividida. */
  overlapWords?: number;
}

/**
 * Divide um documento Markdown em chunks respeitando os títulos (#, ##, ###).
 * Cada seção vira um ou mais chunks; seções longas são quebradas por parágrafo,
 * com pequena sobreposição para não perder contexto na fronteira.
 */
export function chunkMarkdown(doc: string, markdown: string, opts: ChunkOptions = {}): Chunk[] {
  const maxWords = opts.maxWords ?? 180;
  const overlapWords = opts.overlapWords ?? 25;

  const sections: { heading: string; body: string }[] = [];
  let heading = doc;
  let title = doc;
  let titleSet = false;
  let buffer: string[] = [];

  const flush = () => {
    const body = buffer.join("\n").trim();
    if (body) sections.push({ heading, body });
    buffer = [];
  };

  for (const line of markdown.split(/\r?\n/)) {
    const m = /^(#{1,3})\s+(.*)$/.exec(line);
    if (m) {
      flush();
      heading = m[2].trim();
      if (m[1] === "#" && !titleSet) {
        title = heading;
        titleSet = true;
      }
    } else {
      buffer.push(line);
    }
  }
  flush();

  const chunks: Chunk[] = [];
  let n = 0;
  const push = (h: string, text: string) => {
    chunks.push({ id: `${doc}#${n++}`, doc, title, heading: h, text: text.trim() });
  };

  for (const { heading: h, body } of sections) {
    const paragraphs = body.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
    let current: string[] = [];
    let count = 0;
    for (const p of paragraphs) {
      const words = p.split(/\s+/).length;
      if (count > 0 && count + words > maxWords) {
        push(h, current.join("\n\n"));
        const tail = current.join(" ").split(/\s+/).slice(-overlapWords).join(" ");
        current = tail ? [tail] : [];
        count = tail ? tail.split(/\s+/).length : 0;
      }
      current.push(p);
      count += words;
    }
    if (current.length) push(h, current.join("\n\n"));
  }
  return chunks;
}
