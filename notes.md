# Testando RabbitMQ

Esse projeto foi feito com o objetivo inicial de estudar a tecnologia de Message Broker RabbitMQ.

[documentação oficial](https://www.rabbitmq.com/)

### O que foi utilizado:

* Git para controle de versão: Processo simples, commits atômicos de cada passo feito;

* OpenCode como agente:
  * Planejamento: Gemini 3.5 Flash Lite (Google, variante `high`)
  * Implementação: DeepSeek V4.1 Flash Free (provedor `opencode`, modelo `deepseek-v4.1-flash-free`, variante `low`)

* Tecnologias: Linguagem TypeScript com o framework backend NestJS;

### Ganhos:

* Aprender como funciona o básico de RabbitMQ;
* Criação de planos com o OpenCode, dados para teste com outros modelos ou outros agentes de codificação;
* Iniciar e codificar um projeto com TypeScript e NestJS;
* Arquitetura de Software, Mocks e Interfaces;
* Testes manuais com Curl/Postman;
* Integração do RabbitMQ em um projeto, usando Docker;
* Troca de implementações dependente de variável de ambiente definida;

### Feito:

**Planejamento**
* A partir do [Prompt 1](./prompts.md) foi gerado o [PLAN.md](./PLAN.md)
* A partir do [Prompt 2](./prompts.md) foi gerado o [PLAN-DETAILS.md](./PLAN-DETAILS.md)
* A partir do [Prompt 3](./prompts.md) foi gerado o [MICRO-TASKS.md](./MICRO-TASKS.md)

**Implementação**
* Fase 1: projeto NestJS (ESM) e porta `MessageBroker` ([detalhes](./IMPLEMENTATION.md#3-fase-1--estrutura-e-abstração))
* Fase 2: `InMemoryBrokerAdapter`, `MessagesModule`, `POST /messages` e consumidor que loga as mensagens ([detalhes](./IMPLEMENTATION.md#4-fase-2--mock-em-memória))
* Fase 3: `docker-compose.yml`, `RabbitMQBrokerAdapter` e seleção por `BROKER_TYPE` ([detalhes](./IMPLEMENTATION.md#5-fase-3--rabbitmq-real-e-seleção-por-ambiente))
* Testes da seleção do broker (`broker.module.spec.ts`) e do mock (`in-memory-broker.adapter.spec.ts`) — 6 testes passando
* Registro dos comandos em [implementation-log.md](./implementation-log.md)

**Pendente**
* Fase 4: validação ponta a ponta com o RabbitMQ real (Docker não disponível no ambiente usado até aqui)
