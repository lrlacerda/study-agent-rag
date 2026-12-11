# study-agent-rag

Assistente de estudos com **RAG**, **agente com tool use (Claude)** e **servidor MCP**, com **avaliação da qualidade da recuperação** e **rastreamento (tracing)** de cada passo.

Ele responde perguntas sobre IA aplicada (IA generativa, RAG, agentes, MCP, avaliação, Microsoft Foundry) **somente com base em notas de estudo em Markdown**, citando de onde tirou cada afirmação, e diz que não sabe quando não há base.

> As notas em `docs/` são material de exemplo escrito para demonstrar o projeto. Para usar de verdade, troque pelos seus próprios materiais (`DOCS_DIR=/caminho/dos/seus/md`).

## Usando seu próprio material (em privado)

As notas em `docs/` são o corpus público de demonstração. Para consultar o **seu** material (anotações, resumos, apostilas), coloque os arquivos `.md` em `docs-private/` e aponte o projeto para lá:

```bash
mkdir docs-private          # essa pasta está no .gitignore e nunca vai para o repositório
cp ~/minhas-notas/*.md docs-private/
DOCS_DIR=docs-private npm run ask -- "sua pergunta"
DOCS_DIR=docs-private npm run mcp
```

Use apenas conteúdo que você tem direito de usar. Material de terceiros (cursos, slides oficiais) deve ficar fora de repositórios públicos. As perguntas de referência em `eval/` são do corpus de exemplo; ao trocar o corpus, crie as suas.

## Arquitetura

```
 pergunta
    │
    ▼
 ┌──────────────┐   tool_use    ┌────────────────────────────┐
 │ Agente       │──────────────▶│ search_docs / read_chunk   │
 │ (Claude API) │◀──────────────│ (src/tools.ts)             │
 └──────┬───────┘  tool_result  └──────────────┬─────────────┘
        │ resposta com                          │
        │ citações [id]                         ▼
        ▼                              ┌──────────────────┐
   Tracer (JSONL)                      │ Índice BM25      │
   modelo, ferramentas,                │ + chunks por     │
   latência, tokens                    │ título (docs/*.md)│
                                       └──────────────────┘
        O mesmo par de ferramentas é exposto como servidor MCP (stdio).
```

| Peça | Arquivo | O que faz |
|---|---|---|
| Chunking | `src/chunk.ts` | Divide o Markdown por títulos, com sobreposição em seções longas; guarda o título do documento em cada trecho |
| Recuperação | `src/bm25.ts` | Índice BM25 em memória, tokenização em português (sem acentos, stopwords, plural) |
| Ferramentas | `src/tools.ts` | `search_docs` e `read_chunk`, com validação de entrada e **limite mínimo de relevância** (`found: false` fora do escopo) |
| Agente | `src/agent.ts` | Laço de tool use com limite de passos, **fallback** e regras de fidelidade/citação no prompt de sistema |
| MCP | `src/mcp-server.ts` | Expõe as mesmas ferramentas via Model Context Protocol (stdio) |
| Observabilidade | `src/trace.ts` | Evento por chamada de modelo/ferramenta (latência, tokens) em `traces/agent.jsonl` |
| Avaliação | `src/eval.ts` | hit@1, hit@3 e MRR sobre perguntas de referência, sem precisar de API |

## Como rodar

```bash
npm install
cp .env.example .env     # coloque sua ANTHROPIC_API_KEY
export $(grep -v '^#' .env | xargs)

npm run ask -- "O que é RAG e como ele reduz alucinações?"
npm run ask -- --search-only "o que é MCP"   # só a recuperação, sem API
npm run eval                                  # métricas de recuperação
npm test                                      # testes
npm run mcp                                   # servidor MCP (stdio)
```

Para usar o servidor MCP em um cliente compatível, aponte o comando `npx tsx src/mcp-server.ts` (a partir da pasta do projeto) na configuração de servidores MCP do cliente.

## Avaliação (resultados atuais)

A avaliação mede a **recuperação** separadamente da geração: um erro de recuperação não se corrige com prompt melhor.

| Conjunto | Perguntas | hit@1 | hit@3 | MRR |
|---|---|---|---|---|
| Fácil (reaproveita o vocabulário dos documentos) | 16 | 100% | 100% | 1.000 |
| Difícil (paráfrases, outras palavras) | 9 | 88,9% | 88,9% | 0,917 |

Leitura honesta desses números:

- O conjunto **fácil** foi escrito junto com o corpus, então é otimista. Ele serve como **teste de regressão** (o `npm run eval` falha se hit@3 cair abaixo de 85%).
- O conjunto **difícil** mostra o limite da busca lexical: *"Como evitar que o bot invente respostas?"* não encontra o trecho sobre **alucinação**, porque a palavra não aparece na pergunta. Esse erro está registrado de propósito.
- Os conjuntos são pequenos. Eles detectam regressões, mas não provam qualidade em escala.

### Um bug encontrado pela própria suíte
O teste de busca por *"o que é RAG"* falhou: depois de remover palavras comuns, a consulta virava só o termo `rag`, e a busca favorecia um trecho curto de outro documento cujo título repetia "RAG". A correção foi indexar também o **título do documento** em cada trecho (contextual chunk header), prática comum em RAG.

## Limitações e próximos passos

- **Busca híbrida:** somar embeddings (por exemplo, pgvector no Supabase) à busca BM25 para cobrir sinônimos e paráfrases. É o passo que mais deve melhorar o conjunto difícil.
- **Avaliação da geração:** medir fidelidade ao contexto e presença de citações com um modelo avaliador, revisando uma amostra manualmente.
- **Reranking** dos trechos recuperados antes de enviá-los ao modelo.
- **Testes de segurança (red teaming):** casos com instruções maliciosas dentro dos documentos, para validar que o texto recuperado é tratado como dado.

## Testes

- Recuperação, chunking e ferramentas (incluindo `found=false` fora do escopo e validação de entradas).
- Laço do agente com **cliente simulado**: chamada de ferramenta, repasse do resultado ao modelo, fallback por limite de passos e eventos de trace.
- Integração do **servidor MCP**: sobe o processo real e conversa por stdio como um cliente.

O fluxo ponta a ponta com a API real exige `ANTHROPIC_API_KEY`; os testes automatizados não dependem dela.

## Licença
MIT
