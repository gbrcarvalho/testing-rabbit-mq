# 📋 Micro-Tarefas de Execução: NestJS + RabbitMQ (Mock + Real)

Este documento lista todas as micro-tarefas detalhadas para a execução do projeto.

---

## 🚀 Fase 1: Setup e Arquitetura

### [Micro-Task 1.1] Inicialização do NestJS
- [ ] Executar `npx @nestjs/cli new . --skip-git` na raiz do projeto (`E:\projetos\testing-rabbit-mq`).
- [ ] Limpar arquivos padrão desnecessários do template inicial se necessário.
- [ ] Validar a execução inicial com `npm run start:dev`.

### [Micro-Task 1.2] Criação da Interface do Broker (Porta)
- [ ] Criar diretório `src/broker`.
- [ ] Criar o arquivo `src/broker/message-broker.interface.ts` com a definição dos contratos:
  - `publish<T>(queue: string, message: T): Promise<boolean>`
  - `subscribe<T>(queue: string, callback: (message: T) => void): Promise<void>`
- [ ] Definir o token de injeção de dependência (`MESSAGE_BROKER`).

---

## 🧪 Fase 2: Implementação do Mock (Em Memória)

### [Micro-Task 2.1] Implementação do `InMemoryBrokerAdapter`
- [ ] Criar o arquivo `src/broker/in-memory-broker.adapter.ts`.
- [ ] Implementar a interface `MessageBroker` utilizando `EventEmitter` do Node.js internamente para simular filas assíncronas.

### [Micro-Task 2.2] Criação do Módulo de Mensageria e Controller HTTP
- [ ] Gerar o módulo `MessagesModule`, `MessagesController` e `MessagesService`.
- [ ] Injetar o `MessageBroker` via token no `MessagesService`.
- [ ] Criar o endpoint HTTP `POST /messages` no `MessagesController` que recebe DTO de mensagem e a publica na fila `"test-queue"`.

### [Micro-Task 2.3] Configuração do Consumidor Mock
- [ ] No `MessagesService`, registrar um listener (`subscribe`) para a fila `"test-queue"` no ciclo de vida do NestJS (`onModuleInit`).
- [ ] Adicionar log detalhado ao receber a mensagem no consumidor.
- [ ] Testar o fluxo completo via requisição HTTP e verificar o log no console.

---

## 🐳 Fase 3: Introdução do RabbitMQ Real via Docker

### [Micro-Task 3.1] Configuração do Docker Compose
- [ ] Criar o arquivo `docker-compose.yml` com a imagem `rabbitmq:3-management`.
- [ ] Subir o container com `docker compose up -d`.
- [ ] Validar o acesso ao RabbitMQ Management UI (`http://localhost:15672`).

### [Micro-Task 3.2] Implementação do `RabbitMQBrokerAdapter`
- [ ] Instalar as dependências `amqplib` e `@types/amqplib`.
- [ ] Criar o arquivo `src/broker/rabbitmq-broker.adapter.ts` implementando a interface `MessageBroker`.
- [ ] Implementar conexão com o RabbitMQ, criação de canal, `assertQueue`, serialização JSON em `publish` e consumo em `subscribe`.

### [Micro-Task 3.3] Injeção Dinâmica baseada em Variáveis de Ambiente
- [ ] Configurar o arquivo `.env` com a variável `BROKER_TYPE=mock` (ou `rabbitmq`).
- [ ] Configurar o NestJS para utilizar um Custom Provider (`useFactory`) que injeta o adaptador correto com base no `.env`.

---

## 🚀 Fase 4: Validação Final e Testes Práticos

### [Micro-Task 4.1] Validação com RabbitMQ Real
- [ ] Mudar `BROKER_TYPE=rabbitmq` no `.env`.
- [ ] Reiniciar a aplicação (`npm run start:dev`).
- [ ] Enviar requisições HTTP para a API e verificar as filas e mensagens na interface gráfica do RabbitMQ.
- [ ] Confirmar o consumo bem-sucedido nos logs da aplicação.
