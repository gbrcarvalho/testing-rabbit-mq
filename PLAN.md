# Plano de Implementação: NestJS + RabbitMQ (com Mock inicial)

## 📌 Fase 1: Setup do Projeto e Arquitetura de Adaptadores

> **Status:** ✅ Concluída — ver [IMPLEMENTATION.md](./IMPLEMENTATION.md#3-fase-1--estrutura-e-abstração).
1. **Inicialização do Projeto NestJS**
   - Criar a estrutura base do projeto NestJS com TypeScript.
2. **Definição da Interface (Porta)**
   - Criar uma interface central `MessageBroker` (ex: `message-broker.interface.ts`) que definirá os contratos de comunicação:
     - `publish<T>(routingKey: string, message: T): Promise<boolean>`
     - `subscribe<T>(routingKey: string, callback: (message: T) => void): void`

## 📌 Fase 2: Implementação do Mock (Em Memória)

> **Status:** ✅ Concluída — ver [IMPLEMENTATION.md](./IMPLEMENTATION.md#4-fase-2--mock-em-memória).
1. **Criar o `InMemoryBrokerAdapter`**
   - Implementar a interface `MessageBroker` usando estruturas em memória do Node.js (ex: `EventEmitter` ou filas simples em arrays).
2. **Módulo de Mensageria & Rotas HTTP**
   - Criar um módulo `MessagesModule` no NestJS.
   - Criar um Controller HTTP (`POST /messages`) que recebe a mensagem e a publica usando o broker injetado.
   - Registrar um listener/consumidor inicial que escuta essa mesma fila no mock e registra no console a mensagem consumida.
3. **Validação Inicial**
   - Rodar a aplicação (`npm run start:dev`) e testar a rota HTTP via cURL/Postman para garantir que o fluxo produtor/consumidor mockado funciona perfeitamente.

## 📌 Fase 3: Introdução do RabbitMQ Real via Docker

> **Status:** ⚠️ Implementada, com validação ponta a ponta pendente (Docker indisponível no ambiente usado) — ver [IMPLEMENTATION.md](./IMPLEMENTATION.md#5-fase-3--rabbitmq-real-e-seleção-por-ambiente).
1. **Ambiente com Docker Compose**
   - Criar um arquivo `docker-compose.yml` contendo a imagem oficial do RabbitMQ (com a interface de gerenciamento ativada na porta `15672` e porta do broker `5672`).
2. **Criar o `RabbitMQBrokerAdapter`**
   - Instalar a biblioteca de conexão (ex: `amqplib` ou `@nestjs/microservices`).
   - Implementar a mesma interface `MessageBroker` utilizando a conexão real com o RabbitMQ.
3. **Injeção de Dependência Condicional / Configuração**
   - Utilizar variáveis de ambiente (ex: `BROKER_TYPE=mock` ou `BROKER_TYPE=rabbitmq`) para alternar facilmente entre o adaptador em memória e o adaptador do RabbitMQ sem alterar o restante da aplicação.

## 📌 Fase 4: Testes Práticos e Observabilidade

> **Status:** ⏳ Pendente — requer Docker/RabbitMQ em execução.
1. **Subir o RabbitMQ** via Docker.
2. **Configurar a aplicação** para usar o adaptador real do RabbitMQ.
3. **Testar o fluxo completo**:
   - Enviar requisição HTTP para o endpoint de publicação.
   - Observar o RabbitMQ Management UI (`localhost:15672`).
   - Verificar nos logs da aplicação o consumo da mensagem em tempo real.
