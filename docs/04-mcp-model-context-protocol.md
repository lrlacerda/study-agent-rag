# MCP: Model Context Protocol

## O que é
O Model Context Protocol (MCP) é um protocolo aberto que padroniza como aplicações de IA se conectam a ferramentas e fontes de dados. Em vez de cada aplicação criar uma integração própria para cada serviço, o serviço expõe um servidor MCP e qualquer cliente compatível consegue usá-lo.

## Papéis
O cliente MCP fica dentro da aplicação de IA (o host) e conversa com um ou mais servidores. O servidor MCP expõe capacidades, como ferramentas (funções que o modelo pode chamar), recursos (dados que podem ser lidos) e prompts (modelos de instrução reutilizáveis).

## Transporte
A comunicação usa mensagens JSON-RPC. O transporte stdio roda o servidor como um processo local, comunicando por entrada e saída padrão, e é o mais simples para ferramentas locais. Transportes baseados em HTTP servem para servidores remotos.

## Segurança
Como um servidor MCP pode executar ações, vale aplicar o princípio do menor privilégio: expor somente o necessário, validar as entradas e pedir confirmação do usuário em ações com efeito colateral. Conteúdo vindo de fontes externas deve ser tratado como dado, nunca como instrução.

## Por que usar no RAG
Ao expor a busca nos documentos como uma ferramenta MCP, a mesma base de conhecimento pode ser usada por vários clientes (um editor, um chat, outro agente) sem reescrever a integração.
