# Microsoft Foundry: visão geral de estudo

Nota: este resumo é material de estudo pessoal. Para detalhes oficiais e atualizados, consulte a documentação da Microsoft.

## Para que serve
O Microsoft Foundry é uma plataforma da Microsoft para construir, avaliar e operar aplicações e agentes de IA. Ela reúne catálogo de modelos, ferramentas para criar agentes, avaliação de qualidade e monitoramento.

## Criação de agentes
Um agente é configurado com um modelo, instruções (o comportamento esperado) e ferramentas que ele pode usar. Também é possível conectar fontes de conhecimento para que o agente responda com base em documentos, o que aplica o padrão de RAG.

## Ciclo de trabalho
O ciclo recomendado é projetar o agente, testá-lo com perguntas representativas, avaliar a qualidade das respostas, ajustar instruções e ferramentas, e só então publicar. Depois da publicação, o monitoramento contínuo detecta queda de qualidade e comportamento inesperado.

## Pontos de atenção
Definir bem o escopo do agente, tratar o caso em que ele não sabe responder, aplicar proteções de segurança e acompanhar custo e latência são práticas que valem para qualquer plataforma de agentes.
