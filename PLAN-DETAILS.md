# Plano Detalhado de Implementação: NestJS + RabbitMQ (com Mock inicial)

## 🛠️ Fase 1: Setup do Projeto e Arquitetura de Adaptadores

> **Status:** ✅ Concluída.

### Tarefa 1.1: Inicialização do Projeto NestJS
- **Passo 1:** Executar o comando de criação do projeto NestJS na raiz atual (`npx @nestjs/cli new . --skip-git`).
- **Passo 2:** Limpar arquivos padrão desnecessários (como `app.controller.spec.ts`, etc., se desejar).
- **Passo 3:** Validar se o projeto sobe corretamente executando `npm run start:dev`.

### Tarefa 1.2: Definição da Interface do Broker (Porta)
- **Passo 1:** Criar um diretório `src/broker` ou `src/common/broker`.
- **Passo 2:** Criar a interface `message-broker.interface.ts` definindo o contrato:
  ```typescript
  export interface MessageBroker {
    publish<T>(queue: string, message: T): Promise<boolean>;
    subscribe<T>(queue: string, callback: (message: T) => void): Promise<void>;
  }
  ```
- **Passo 3:** Definir um Token de Injeção de Dependência (ex: `MESSAGE_BROKER` symbol ou string) para o NestJS saber qual implementação injetar.

---

## 🧪 Fase 2: Implementação do Mock (Em Memória)

> **Status:** ✅ Concluída — com ajustes: token via classe abstrata `MessageBroker` e consumer em `MessagesConsumer`.

### Tarefa 2.1: Criar o `InMemoryBrokerAdapter`
- **Passo 1:** Criar o arquivo `in-memory-broker.adapter.ts` implementando a interface `MessageBroker`.
- **Passo 2:** Utilizar internamente o `EventEmitter` do Node.js para simular o envio e recebimento de mensagens entre produtor e consumidor de forma assíncrona.

### Tarefa 2.2: Criar o Módulo de Mensageria e Controller HTTP
- **Passo 1:** Gerar o módulo e componentes (`nest g module messages`, `nest g controller messages`, `nest g service messages`).
- **Passo 2:** No `MessagesService`, injetar o `MessageBroker` utilizando o token definido na Fase 1.
- **Passo 3:** Criar um endpoint `POST /messages` no `MessagesController` que recebe um DTO (`content`, `timestamp`, etc.) e chama o serviço para publicar na fila (ex: `"test-queue"`).

### Tarefa 2.3: Configurar o Consumidor (Subscriber) Inicial
- **Passo 1:** No módulo ou no serviço de mensageria, registrar a assinatura na fila `"test-queue"` utilizando o método `subscribe` do broker.
- **Passo 2:** No callback do subscriber, registrar um log formatado no console exibindo a mensagem recebida.
- **Passo 3:** Testar o fluxo completo via HTTP (ex: cURL ou Postman) e verificar o log no console.

---

## 🐳 Fase 3: Introdução do RabbitMQ Real via Docker

> **Status:** ⚠️ Implementada; subir o container e validar a UI continua pendente (Docker indisponível).

### Tarefa 3.1: Configurar o Docker Compose
- **Passo 1:** Criar o arquivo `docker-compose.yml` na raiz do projeto:
  ```yaml
  version: '3.8'
  services:
    rabbitmq:
      image: rabbitmq:3-management
      ports:
        - "5672:5672"
        - "15672:15672"
      environment:
        RABBITMQ_DEFAULT_USER: guest
        RABBITMQ_DEFAULT_PASS: guest
  ```
- **Passo 2:** Subir o container com `docker compose up -d` e acessar a UI em `http://localhost:15672`.

### Tarefa 3.2: Criar o `RabbitMQBrokerAdapter`
- **Passo 1:** Instalar a biblioteca `amqplib` e suas tipagens (`npm install amqplib && npm install -D @types/amqplib`).
- **Passo 2:** Criar o arquivo `rabbitmq-broker.adapter.ts` implementando a interface `MessageBroker`.
- **Passo 3:** Implementar a lógica de conexão com o RabbitMQ, criação de canal, `assertQueue`, serialização/desserialização de JSON em `publish` e consumo em `subscribe`.

### Tarefa 3.3: Injeção Dinâmica baseada em Variáveis de Ambiente
- **Passo 1:** Configurar o arquivo `.env` com uma variável como `BROKER_TYPE=mock` ou `BROKER_TYPE=rabbitmq`.
- **Passo 2:** Utilizar um Custom Provider com `useFactory` no NestJS para instanciar dinamicamente o `InMemoryBrokerAdapter` ou o `RabbitMQBrokerAdapter` com base no valor da variável de ambiente.

---

## 🚀 Fase 4: Testes Práticos e Validação Final

> **Status:** ⏳ Pendente.

### Tarefa 4.1: Validação com RabbitMQ Real
- **Passo 1:** Alterar o `.env` para `BROKER_TYPE=rabbitmq`.
- **Passo 2:** Reiniciar a aplicação (`npm run start:dev`).
- **Passo 3:** Enviar mensagens via rota HTTP e inspecionar a fila criada na interface gráfica do RabbitMQ.
- **Passo 4:** Verificar o consumo bem-sucedido nos logs da aplicação NestJS.
