# Fundamentos de IA generativa

## O que é IA generativa
IA generativa é o conjunto de técnicas que produzem conteúdo novo (texto, imagem, áudio, código) a partir de padrões aprendidos em grandes volumes de dados. Diferente de um classificador, que escolhe entre rótulos conhecidos, um modelo generativo cria uma saída aberta.

## Modelos de linguagem (LLMs)
Um modelo de linguagem de grande porte (LLM) é treinado para prever o próximo token de uma sequência. Um token é um pedaço de texto: pode ser uma palavra, parte de uma palavra ou pontuação. O modelo trabalha com uma janela de contexto, que é o limite de tokens que ele consegue considerar de uma vez, somando a entrada e a saída.

## Parâmetros de geração
A temperatura controla a aleatoriedade: valores baixos deixam a resposta mais previsível e valores altos deixam mais variada. O top-p limita a escolha aos tokens cuja probabilidade acumulada atinge um valor. O limite máximo de tokens de saída evita respostas longas demais e controla custo.

## Alucinação
Alucinação é quando o modelo produz uma afirmação fluente, porém incorreta ou sem base. Ela acontece porque o modelo gera texto plausível, não consulta fatos por padrão. As formas mais comuns de reduzir o problema são fornecer contexto confiável (RAG), pedir que o modelo cite fontes e permitir que ele diga que não sabe.

## Engenharia de prompts
Um bom prompt define o papel do modelo, a tarefa, o formato da resposta e as restrições. Exemplos no próprio prompt (few-shot) ajudam o modelo a seguir um padrão. Instruções claras sobre o que fazer quando faltar informação reduzem respostas inventadas.
