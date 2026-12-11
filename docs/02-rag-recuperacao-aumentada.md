# RAG: geração aumentada por recuperação

## Ideia central
RAG (Retrieval-Augmented Generation) combina busca e geração. Antes de responder, o sistema recupera trechos relevantes de uma base de conhecimento e os entrega ao modelo como contexto. A resposta passa a se apoiar em documentos reais, o que diminui alucinações e permite atualizar o conhecimento sem retreinar o modelo.

## Etapas do pipeline
1. Ingestão: carregar os documentos de origem.
2. Divisão em chunks: quebrar o texto em trechos menores, de preferência respeitando títulos e parágrafos.
3. Indexação: criar uma estrutura de busca, que pode ser lexical (BM25) ou vetorial (embeddings).
4. Recuperação: dada a pergunta, buscar os trechos mais relevantes.
5. Geração: montar o prompt com a pergunta e os trechos, e pedir uma resposta com citações.

## Tamanho dos chunks
Chunks muito pequenos perdem contexto, e chunks muito grandes diluem a relevância e gastam janela de contexto. Um tamanho entre algumas centenas de palavras costuma ser um bom ponto de partida, com um pequeno trecho de sobreposição entre chunks vizinhos.

## Busca lexical e busca vetorial
A busca lexical, como o BM25, ranqueia por termos em comum com a pergunta. É rápida, explicável e ótima para siglas e nomes exatos. A busca vetorial compara embeddings, que são representações numéricas de significado, e encontra textos parecidos mesmo com palavras diferentes. A busca híbrida combina as duas e costuma dar os melhores resultados.

## Quando o RAG falha
O sistema falha quando o trecho certo não é recuperado, quando o contexto vem com ruído ou quando o modelo ignora o contexto. Por isso é importante medir a recuperação separadamente da geração e definir um limite mínimo de relevância: abaixo dele, o agente deve responder que não encontrou a informação.
