# Avaliação e observabilidade

## Por que avaliar
Sem medição, não dá para saber se uma mudança melhorou ou piorou o sistema. Em RAG, avalia-se a recuperação e a geração separadamente, porque um erro de recuperação não se corrige com um prompt melhor.

## Métricas de recuperação
O hit@k indica se o trecho correto aparece entre os k primeiros resultados. O MRR (Mean Reciprocal Rank) mede em que posição, em média, o primeiro trecho correto aparece: quanto mais perto do topo, melhor. Essas métricas usam um conjunto de perguntas de referência (golden set), em que cada pergunta aponta o documento esperado.

## Métricas de geração
Para a resposta, observa-se a fidelidade ao contexto (a resposta só afirma o que está nos trechos), a relevância para a pergunta e a presença de citações. Esses critérios podem ser avaliados por pessoas ou por um modelo avaliador, sempre revisando uma amostra manualmente.

## Observabilidade
Observabilidade é registrar o que o agente fez: tracing de cada chamada de ferramenta, entradas, saídas, latência e tokens consumidos. Com esses registros (logs), é possível depurar respostas ruins, medir custo e detectar regressões.

## Segurança e IA responsável
Guardrails são proteções que limitam o comportamento do sistema, como recusar temas fora do escopo, filtrar conteúdo inadequado e não revelar dados sensíveis. O red teaming consiste em testar o sistema de forma adversarial, tentando fazê-lo errar, para encontrar riscos antes dos usuários.
