# Testando RabbitMQ

Projeto de estudo para entender, na prática, como funciona um **message broker** usando **RabbitMQ** com **NestJS + TypeScript**.

A aplicação é um backend HTTP mínimo que **publica** mensagens em uma fila e **consome** essas mesmas mensagens. Para facilitar o aprendizado e permitir rodar sem infraestrutura, a comunicação passa por uma abstração (`MessageBroker`) com duas implementações:

- **mock em memória** (`BROKER_TYPE=mock`, padrão) — sem dependências externas;
- **RabbitMQ real** (`BROKER_TYPE=rabbitmq`) — via Docker + `amqplib`.

A troca entre as implementações é feita **apenas por variável de ambiente**, sem alterar controller, service ou consumer.

## Stack

- Node.js 24+
- NestJS 12 (ESM)
- TypeScript
- RabbitMQ 3 (Docker) + `amqplib`
- Vitest (testes) e oxlint (lint)

## Como funciona

```
POST /messages
      │
      ▼
MessagesController ──▶ MessagesService ──publish──▶ MessageBroker
                                                         │
                                          ┌──────────────┴──────────────┐
                                          ▼                             ▼
                                 InMemoryBrokerAdapter        RabbitMQBrokerAdapter
                                   (mock, EventEmitter)        (fila "test-queue")
                                          │                             │
                                          └──────────┬──────────────────┘
                                                     ▼
                                            MessagesConsumer
                                        (assina "test-queue" e loga)
```

## Estrutura

```
src/
├── main.ts                        # bootstrap, carrega .env, shutdown hooks
├── app.module.ts                  # módulo raiz
├── broker/
│   ├── message-broker.interface.ts   # porta (contrato) do broker
│   ├── broker.module.ts              # escolhe mock ou RabbitMQ (BROKER_TYPE)
│   ├── in-memory-broker.adapter.ts   # implementação mock
│   └── rabbitmq-broker.adapter.ts    # implementação real (AMQP)
└── messages/
    ├── messages.controller.ts     # POST /messages
    ├── messages.service.ts        # publica na fila
    ├── messages.consumer.ts       # assina a fila e loga
    └── messages.module.ts
```

## Pré-requisitos

- Node.js 24+
- Docker (opcional — necessário apenas para o RabbitMQ real)

## Instalação

```bash
npm install
cp .env.example .env
```

## Rodando em modo mock (sem Docker)

```bash
npm run start:dev
```

A aplicação sobe em `http://localhost:3000` (configurável por `PORT`).

### Testando a rota

```bash
curl -X POST http://localhost:3000/messages \
  -H "Content-Type: application/json" \
  -d '{"content":"Olá, fila!"}'
```

Resposta esperada:

```json
{
  "result": "Message published!",
  "queue": "test-queue",
  "message": {
    "id": "0b48f6ad-...",
    "content": "Olá, fila!",
    "createdAt": "2026-12-07T05:50:30.807Z"
  }
}
```

No console, o ciclo completo aparece assim:

```
[InMemoryBroker] Publicando na fila "test-queue": { ... }
[MessagesConsumer] Mensagem consumida da fila "test-queue": { ... }
```

## Rodando com o RabbitMQ real

1. Suba o broker:

```bash
docker compose up -d
```

2. No `.env`, configure:

```env
BROKER_TYPE=rabbitmq
RABBITMQ_URL=amqp://guest:guest@localhost:5672
```

3. Suba a aplicação e faça o mesmo `POST /messages`:

```bash
npm run start:dev
```

4. Confira a fila `test-queue` no painel de gerenciamento: <http://localhost:15672> (usuário/senha: `guest`/`guest`).

> Se o RabbitMQ não estiver acessível, a aplicação **não sobe** (fail-fast na conexão).

## Configuração (`.env`)

| Variável | Padrão | Descrição |
|---|---|---|
| `BROKER_TYPE` | `mock` | `mock` (em memória) ou `rabbitmq` (real) |
| `RABBITMQ_URL` | `amqp://guest:guest@localhost:5672` | URL AMQP usada quando `BROKER_TYPE=rabbitmq` |
| `PORT` | `3000` | Porta HTTP da aplicação |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run start:dev` | Sobe em modo watch |
| `npm run start` | Sobe sem watch |
| `npm run build` | Compila para `dist/` |
| `npm run start:prod` | Executa o build (`dist/main`) |
| `npm test` | Testes unitários (Vitest) |
| `npm run lint` | Lint (oxlint) |

## Documentação

- [IMPLEMENTATION.md](./IMPLEMENTATION.md) — detalhes das Fases 1, 2 e 3, decisões e limitações
- [PLAN.md](./PLAN.md) — plano geral
- [PLAN-DETAILS.md](./PLAN-DETAILS.md) — plano detalhado
- [MICRO-TASKS.md](./MICRO-TASKS.md) — micro-tarefas e status
- [implementation-log.md](./implementation-log.md) — log dos comandos executados
- [notes.md](./notes.md) — anotações de estudo
