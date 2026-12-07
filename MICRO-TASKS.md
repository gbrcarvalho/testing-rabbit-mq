# 📋 Micro-Tarefas de Execução: NestJS + RabbitMQ (Mock + Real)

Este documento lista todas as micro-tarefas detalhadas para a execução do projeto.

> **Status atualizado em 07/12/2026.** Fases 1, 2 e 3 implementadas. Fase 4 pendente (Docker indisponível no ambiente usado). Itens em aberto indicam o que ainda falta executar de fato.

---

## 🚀 Fase 1: Setup e Arquitetura

### [Micro-Task 1.1] Inicialização do NestJS
- [x] Executar `npx @nestjs/cli new . --skip-git --package-manager npm --no-observe --skip-skills` na raiz do projeto (`E:\projetos\testing-rabbit-mq`).
- [x] Definir o que manter do template inicial (mantidos `AppController`/`AppService` como amostra; sem arquivos inúteis relevantes).
- [x] Validar a execução inicial com `npm run start:dev`.

### [Micro-Task 1.2] Criação da Interface do Broker (Porta)
- [x] Criar diretório `src/broker`.
- [x] Criar o arquivo `src/broker/message-broker.interface.ts` com a definição dos contratos:
  - `publish<T>(queue: string, message: T): Promise<boolean>`
  - `subscribe<T>(queue: string, callback: (message: T) => void): Promise<void>`
- [x] Definir o token de injeção de dependência — **ajuste em relação ao plano original**: foi usada uma **classe abstrata `MessageBroker`** (que serve como contrato e como token), em vez do token `MESSAGE_BROKER`.

---

## 🧪 Fase 2: Implementação do Mock (Em Memória)

### [Micro-Task 2.1] Implementação do `InMemoryBrokerAdapter`
- [x] Criar o arquivo `src/broker/in-memory-broker.adapter.ts`.
- [x] Implementar a interface `MessageBroker` utilizando `EventEmitter` do Node.js internamente para simular filas assíncronas.

### [Micro-Task 2.2] Criação do Módulo de Mensageria e Controller HTTP
- [x] Gerar o módulo `MessagesModule`, `MessagesController` e `MessagesService` (o consumer ficou em `MessagesConsumer`).
- [x] Injetar o `MessageBroker` via token no `MessagesService`.
- [x] Criar o endpoint HTTP `POST /messages` no `MessagesController` que recebe DTO de mensagem e a publica na fila `"test-queue"`.

### [Micro-Task 2.3] Configuração do Consumidor Mock
- [x] Registrar um listener (`subscribe`) para a fila `"test-queue"` no ciclo de vida do NestJS (`onModuleInit`) — **ajuste em relação ao plano original**: o listener está em `MessagesConsumer`, e não no `MessagesService`.
- [x] Adicionar log detalhado ao receber a mensagem no consumidor.
- [x] Testar o fluxo completo via requisição HTTP e verificar o log no console.

---

## 🐳 Fase 3: Introdução do RabbitMQ Real via Docker

### [Micro-Task 3.1] Configuração do Docker Compose
- [x] Criar o arquivo `docker-compose.yml` com a imagem `rabbitmq:3-management`.
- [ ] Subir o container com `docker compose up -d`.
- [ ] Validar o acesso ao RabbitMQ Management UI (`http://localhost:15672`).
  - *Pendente: Docker não disponível no ambiente de desenvolvimento usado até aqui.*

### [Micro-Task 3.2] Implementação do `RabbitMQBrokerAdapter`
- [x] Instalar as dependências `amqplib` e `@types/amqplib`.
- [x] Criar o arquivo `src/broker/rabbitmq-broker.adapter.ts` implementando a interface `MessageBroker`.
- [x] Implementar conexão com o RabbitMQ, criação de canal, `assertQueue`, serialização JSON em `publish` e consumo em `subscribe`.

### [Micro-Task 3.3] Injeção Dinâmica baseada em Variáveis de Ambiente
- [x] Configurar o arquivo `.env` com a variável `BROKER_TYPE=mock` (ou `rabbitmq`) — também criado o `.env.example`.
- [x] Configurar o NestJS para utilizar um Custom Provider (`useFactory`) que injeta o adaptador correto com base no `.env` (`createBroker()` em `broker.module.ts`).

---

## 🚀 Fase 4: Validação Final e Testes Práticos

### [Micro-Task 4.1] Validação com RabbitMQ Real
- [ ] Mudar `BROKER_TYPE=rabbitmq` no `.env`.
- [ ] Reiniciar a aplicação (`npm run start:dev`).
- [ ] Enviar requisições HTTP para a API e verificar as filas e mensagens na interface gráfica do RabbitMQ.
- [ ] Confirmar o consumo bem-sucedido nos logs da aplicação.
