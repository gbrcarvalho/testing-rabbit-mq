# Implementação — Fases 1, 2 e 3

Documentação do que foi implementado neste projeto de estudo de **RabbitMQ** com **NestJS + TypeScript**, seguindo o [PLAN.md](./PLAN.md).

- **Fase 1** — Estrutura do projeto e porta de abstração (`MessageBroker`)
- **Fase 2** — Broker mock em memória, módulo de mensageria e rota HTTP
- **Fase 3** — RabbitMQ real via Docker e seleção do adaptador por variável de ambiente

> A Fase 4 (teste ponta a ponta com o RabbitMQ real) ainda não foi executada neste ambiente porque o Docker não está disponível na máquina.

---

## 1. Visão geral

O backend expõe apenas uma rota HTTP (`POST /messages`). Ao recebê-la, publica uma mensagem em uma fila; um consumidor assina a mesma fila e registra a mensagem no console.

O ponto central da arquitetura é que **a aplicação depende apenas da abstração `MessageBroker`**. A implementação concreta (mock em memória ou RabbitMQ real) é escolhida em um único lugar, por variável de ambiente, sem alterar controller, service ou consumer.

```
HTTP POST /messages
        │
        ▼
 MessagesController
        │
        ▼
 MessagesService ──publish──▶ MessageBroker (porta)
        ▲                            │
        │                     ┌──────┴───────┐
        │                     ▼              ▼
        │            InMemoryBroker    RabbitMQBroker
        │            (BROKER_TYPE=    (BROKER_TYPE=
        │             mock)            rabbitmq)
        │                     │              │
        │                     ▼              ▼
        └──── subscribe ── MessagesConsumer ◀── fila "test-queue"
```

### Stack

| Item | Versão / escolha |
|---|---|
| Runtime | Node.js 24+ |
| Framework | NestJS 12 |
| Linguagem | TypeScript (ESM — imports relativos terminam em `.js`) |
| Testes | Vitest (`globals: true`) |
| Lint | oxlint |
| Broker real | RabbitMQ 3 (Docker) + `amqplib` |

---

## 2. Estrutura de arquivos

```
src/
├── app.module.ts                      # módulo raiz (importa MessagesModule)
├── app.controller.ts / app.service.ts # amostras do scaffold
├── main.ts                            # bootstrap: carrega .env, shutdown hooks, porta
├── broker/
│   ├── message-broker.interface.ts    # Fase 1 — porta MessageBroker
│   ├── broker.module.ts               # Fase 3 — escolhe a implementação
│   ├── broker.module.spec.ts          # testes da seleção
│   ├── in-memory-broker.adapter.ts    # Fase 2 — mock com EventEmitter
│   ├── in-memory-broker.adapter.spec.ts
│   └── rabbitmq-broker.adapter.ts     # Fase 3 — adaptador AMQP real
└── messages/
    ├── message.ts                     # tipo do payload
    ├── messages.module.ts             # liga controller, service e consumer
    ├── messages.controller.ts         # POST /messages
    ├── messages.service.ts            # publica na fila
    └── messages.consumer.ts           # assina a fila e loga
```

Arquivos de apoio na raiz: `docker-compose.yml`, `.env.example`, `.env` (ignorado pelo git), `implementation-log.md`.

---

## 3. Fase 1 — Estrutura e abstração

### 3.1 Projeto NestJS

Criado com o Nest CLI em modo ESM:

```bash
npx @nestjs/cli new . --skip-git --package-manager npm --no-observe --skip-skills
```

Consequências do ESM que valem para todo o código:

- imports relativos terminam em `.js` (ex.: `./messages.service.js`);
- não existe `__dirname` (use `import.meta.dirname`, se necessário);
- testes usam Vitest (`vi.fn()`), não Jest.

### 3.2 Porta `MessageBroker`

`src/broker/message-broker.interface.ts`:

```ts
export abstract class MessageBroker {
  abstract publish<T>(routingKey: string, message: T): Promise<boolean>;
  abstract subscribe<T>(routingKey: string, callback: (message: T) => void): Promise<void>;
}
```

Foi usada uma **classe abstrata** em vez de uma `interface` TypeScript porque ela também serve como **token de injeção de dependência** no Nest (`@Inject(MessageBroker)`), sem precisar de um `Symbol` separado. O contrato é o mesmo descrito no plano.

---

## 4. Fase 2 — Mock em memória

### 4.1 `InMemoryBrokerAdapter`

`src/broker/in-memory-broker.adapter.ts` implementa a porta usando um `EventEmitter` do Node: cada fila é um nome de evento.

```ts
async publish<T>(routingKey: string, message: T): Promise<boolean> {
  this.events.emit(routingKey, structuredClone(message));
  return true;
}

async subscribe<T>(routingKey: string, callback: (message: T) => void): Promise<void> {
  this.events.on(routingKey, (message: T) => callback(message));
}
```

`structuredClone` garante que o consumidor não compartilhe a mesma referência do objeto publicado.

**Limitações do mock (proposital):** mensagens publicadas antes de existir um assinante são descartadas; não há persistência, retry, ack nem distribuição entre múltiplos consumidores.

### 4.2 Módulo de mensageria

- `MessagesModule` importa `BrokerModule`, declara o controller, o service e o consumer.
- `MessagesService` publica em `test-queue` e devolve o `Message` criado (com `id` via `randomUUID` e `createdAt`).
- `MessagesConsumer` implementa `OnModuleInit`: assina `test-queue` e loga cada mensagem recebida.
- `MessagesController` expõe `POST /messages` e valida que `content` é uma string não vazia (retorna `400 Bad Request` caso contrário).

### 4.3 Fluxo e contrato HTTP

```http
POST http://localhost:3000/messages
Content-Type: application/json

{ "content": "Minha mensagem" }
```

Resposta (`201 Created`):

```json
{
  "result": "Message published!",
  "queue": "test-queue",
  "message": {
    "id": "0b48f6ad-...",
    "content": "Minha mensagem",
    "createdAt": "2026-12-07T05:50:30.807Z"
  }
}
```

Logs esperados:

```
[InMemoryBroker] Publicando na fila "test-queue": { ... }
[MessagesConsumer] Mensagem consumida da fila "test-queue": { ... }
```

---

## 5. Fase 3 — RabbitMQ real e seleção por ambiente

### 5.1 RabbitMQ via Docker

`docker-compose.yml`:

```yaml
services:
  rabbitmq:
    image: rabbitmq:3-management
    container_name: rabbitmq-testing
    ports:
      - "5672:5672"   # AMQP
      - "15672:15672" # Management UI
    environment:
      RABBITMQ_DEFAULT_USER: guest
      RABBITMQ_DEFAULT_PASS: guest
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
```

- AMQP em `localhost:5672`
- Painel em `http://localhost:15672` (guest/guest)

### 5.2 `RabbitMQBrokerAdapter`

`src/broker/rabbitmq-broker.adapter.ts` implementa a **mesma porta**, agora com `amqplib`:

| Operação | Comportamento |
|---|---|
| `connect()` | abre conexão e canal; chamado no boot |
| `publish()` | declara a fila como `durable`, envia JSON em `Buffer` com `persistent: true` |
| `subscribe()` | declara a fila e registra `consume`; faz `ack` em sucesso e `nack` (sem requeue) em erro de parse |
| `onModuleDestroy()` | fecha canal e conexão no shutdown |

A conexão é feita de forma **fail-fast**: se o RabbitMQ não estiver acessível, a aplicação não sobe.

### 5.3 Seleção do adaptador

`src/broker/broker.module.ts` expõe a factory `createBroker()` e a usa no `useFactory` do provider:

```ts
export async function createBroker(): Promise<MessageBroker> {
  const brokerType = (process.env.BROKER_TYPE ?? 'mock').toLowerCase();

  if (brokerType === 'rabbitmq') {
    const adapter = new RabbitMQBrokerAdapter();
    await adapter.connect();
    return adapter;
  }

  if (brokerType !== 'mock') {
    throw new Error(`BROKER_TYPE inválido: "${brokerType}". Use "mock" ou "rabbitmq".`);
  }

  return new InMemoryBrokerAdapter();
}
```

`BrokerModule` é importado apenas por `MessagesModule` e **exporta** o provider, garantindo uma única instância compartilhada entre produtor e consumidor.

### 5.4 Configuração

`.env.example` (copie para `.env`):

```env
BROKER_TYPE=mock                                  # mock | rabbitmq
RABBITMQ_URL=amqp://guest:guest@localhost:5672
PORT=3000
```

O `.env` é carregado no `src/main.ts` com `process.loadEnvFile()` (Node 24), dentro de `try/catch` para continuar funcionando apenas com variáveis de ambiente:

```ts
try {
  process.loadEnvFile();
} catch {
  // .env é opcional
}
```

`app.enableShutdownHooks()` é habilitado para que `SIGTERM`/`Ctrl+C` fechem conexão e canal do RabbitMQ via `onModuleDestroy`.

> Atenção: a porta **5000** desta máquina está ocupada pelo PostgreSQL. Use a **3000** (padrão) ou defina `PORT` no `.env`.

---

## 6. Como executar

### Modo mock (sem dependências externas)

```bash
npm install
npm run start:dev
```

```bash
curl -X POST http://localhost:3000/messages \
  -H "Content-Type: application/json" \
  -d '{"content":"Olá, fila!"}'
```

### Modo RabbitMQ real

```bash
docker compose up -d          # sobe o RabbitMQ
# edite .env: BROKER_TYPE=rabbitmq
npm run start:dev
```

Depois do `POST /messages`, confira:

- logs `[RabbitMQBroker] ...` no terminal;
- a fila `test-queue` no painel `http://localhost:15672`.

---

## 7. Testes e qualidade

```bash
npm test        # Vitest
npm run lint    # oxlint
npm run build   # nest build
```

Cobertura atual (6 testes):

- `in-memory-broker.adapter.spec.ts`
  - entrega a mensagem publicada ao assinante da fila;
  - não entrega mensagens de outra fila.
- `broker.module.spec.ts`
  - `BROKER_TYPE` ausente → `InMemoryBrokerAdapter`;
  - `BROKER_TYPE=mock` (case-insensitive) → `InMemoryBrokerAdapter` sem `connect`;
  - `BROKER_TYPE=rabbitmq` → `RabbitMQBrokerAdapter` com `connect()` chamado (adaptador mockado via `vi.mock` + `vi.hoisted`);
  - `BROKER_TYPE` inválido → erro.

---

## 8. Decisões de projeto

1. **Classe abstrata como porta e token de DI** — menos boilerplate que interface + `Symbol`.
2. **`BrokerModule` único e exportado** — evita duas instâncias do broker (o que quebraria o mock, pois produtor e consumidor não se veriam).
3. **Seleção via `useFactory`** — a escolha do adaptador fica isolada em um arquivo; nada mais no código conhece `BROKER_TYPE`.
4. **Fail-fast na conexão** — erro de infraestrutura aparece no boot, não na primeira mensagem.
5. **Fila `test-queue` com nome fixo** — simplicidade para estudo; na Fase 4 pode virar configuração.

---

## 9. Limitações e próximos passos (Fase 4)

- [ ] Rodar o fluxo completo com o RabbitMQ real (Docker) e conferir a fila na Management UI.
- [ ] Documentar/ajustar `delivery` (ex.: `prefetch`, retry, dead-letter queue).
- [ ] Considerar `exchange` + `routing key` em vez de fila direta, para explorar tópicos/fanout.
- [ ] Adicionar teste de integração com o RabbitMQ (ex.: Testcontainers).
- [ ] Opcional: substituir `process.loadEnvFile` por `@nestjs/config` com validação do schema de env.
