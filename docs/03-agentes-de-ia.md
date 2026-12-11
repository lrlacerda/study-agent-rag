# Agentes de IA

## Agente versus automação tradicional
Uma automação tradicional segue um fluxo fixo, escrito com antecedência. Um agente de IA usa um modelo de linguagem para decidir o próximo passo: escolhe qual ferramenta chamar, observa o resultado e continua até concluir a tarefa ou desistir. A diferença está no controle de fluxo, que passa a ser decidido em tempo de execução.

## Laço do agente
O ciclo básico é: o modelo recebe o objetivo e a lista de ferramentas, pede a chamada de uma ferramenta, o sistema executa essa ferramenta e devolve o resultado, e o modelo decide se responde ou chama outra ferramenta. É importante limitar o número de passos para evitar laços infinitos e custo descontrolado.

## Ferramentas (tool use)
Uma ferramenta é uma função que o modelo pode pedir para executar, descrita por um nome, uma explicação e um esquema de entrada. Boas descrições são essenciais, porque é por elas que o modelo decide quando usar cada ferramenta. O sistema deve validar as entradas e tratar erros, devolvendo mensagens claras para o modelo tentar de novo.

## Memória
Memória de curto prazo é o histórico da conversa dentro da janela de contexto. Memória de longo prazo guarda informações fora do contexto, em um banco de dados, e traz de volta o que for relevante quando preciso. Escolher o que guardar e o que esquecer faz parte do projeto do agente.

## Tratamento de falhas
Agentes precisam de respostas alternativas (fallbacks): quando uma ferramenta falha, quando a busca não encontra nada ou quando o limite de passos é atingido, o agente deve explicar o problema ao usuário em vez de inventar uma resposta.
