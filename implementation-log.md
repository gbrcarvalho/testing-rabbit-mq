[
  {
    "command": "npx @nestjs/cli new . --skip-git --package-manager npm --no-observe --skip-skills",
    "description": "Fase 1 - Inicialização do projeto NestJS com TypeScript (ESM)",
    "step": 1
  },
  {
    "command": "write src/broker/message-broker.interface.ts",
    "description": "Fase 1 - Definição da interface (porta) MessageBroker com publish e subscribe",
    "step": 2
  },
  {
    "command": "write src/broker/in-memory-broker.adapter.ts",
    "description": "Fase 2 - Implementação do InMemoryBrokerAdapter usando EventEmitter",
    "step": 3
  },
  {
    "command": "write src/broker/broker.module.ts",
    "description": "Fase 2 - Módulo que provê uma única instância do broker (BrokerModule)",
    "step": 4
  },
  {
    "command": "write src/messages/message.ts",
    "description": "Fase 2 - Tipo Message usado no payload das filas",
    "step": 5
  },
  {
    "command": "write src/messages/messages.service.ts",
    "description": "Fase 2 - Serviço que publica mensagens na fila test-queue via broker injetado",
    "step": 6
  },
  {
    "command": "write src/messages/messages.consumer.ts",
    "description": "Fase 2 - Consumidor que assina a fila test-queue e loga as mensagens recebidas",
    "step": 7
  },
  {
    "command": "write src/messages/messages.controller.ts",
    "description": "Fase 2 - Controller HTTP POST /messages",
    "step": 8
  },
  {
    "command": "write src/messages/messages.module.ts",
    "description": "Fase 2 - MessagesModule importando BrokerModule, controller, service e consumer",
    "step": 9
  },
  {
    "command": "edit src/app.module.ts",
    "description": "Fase 2 - Registro do MessagesModule no AppModule",
    "step": 10
  },
  {
    "command": "write src/broker/in-memory-broker.adapter.spec.ts",
    "description": "Fase 2 - Testes unitários do adaptador em memória",
    "step": 11
  },
  {
    "command": "npm run build",
    "description": "Fase 2 - Compilação do projeto",
    "step": 12
  },
  {
    "command": "npm test",
    "description": "Fase 2 - Execução dos testes unitários",
    "step": 13
  },
  {
    "command": "npm run lint",
    "description": "Fase 2 - Lint do projeto (oxlint)",
    "step": 14
  },
  {
    "command": "$env:PORT='3100'; node dist/main.js",
    "description": "Fase 2 - Subida da aplicação compilada para validação manual",
    "step": 15
  },
  {
    "command": "Invoke-RestMethod -Uri 'http://localhost:3100/messages' -Method Post -ContentType 'application/json' -Body '{\"content\":\"Ola, mensagem de teste!\"}'",
    "description": "Fase 2 - Teste do fluxo produtor/consumidor via POST /messages",
    "step": 16
  },
  {
    "command": "npm install amqplib",
    "description": "Fase 3 - Instalação do client AMQP para RabbitMQ",
    "step": 17
  },
  {
    "command": "npm install -D @types/amqplib",
    "description": "Fase 3 - Instalação das tipagens do amqplib",
    "step": 18
  },
  {
    "command": "write docker-compose.yml",
    "description": "Fase 3 - RabbitMQ via Docker (5672 AMQP e 15672 Management UI)",
    "step": 19
  },
  {
    "command": "write .env.example",
    "description": "Fase 3 - Exemplo de configuração (BROKER_TYPE, RABBITMQ_URL, PORT)",
    "step": 20
  },
  {
    "command": "write .env",
    "description": "Fase 3 - Configuração local com BROKER_TYPE=mock",
    "step": 21
  },
  {
    "command": "edit .gitignore",
    "description": "Fase 3 - Adição do .env ao .gitignore",
    "step": 22
  },
  {
    "command": "write src/broker/rabbitmq-broker.adapter.ts",
    "description": "Fase 3 - RabbitMQBrokerAdapter implementando MessageBroker com amqplib",
    "step": 23
  },
  {
    "command": "write src/broker/broker.module.ts",
    "description": "Fase 3 - Provider com useFactory escolhendo mock ou rabbitmq via BROKER_TYPE",
    "step": 24
  },
  {
    "command": "write src/main.ts",
    "description": "Fase 3 - Carregamento do .env (process.loadEnvFile) e enableShutdownHooks",
    "step": 25
  },
  {
    "command": "npm run build",
    "description": "Fase 3 - Compilação do projeto",
    "step": 26
  },
  {
    "command": "npm run lint",
    "description": "Fase 3 - Lint do projeto",
    "step": 27
  },
  {
    "command": "npm test",
    "description": "Fase 3 - Testes unitários",
    "step": 28
  },
  {
    "command": "node --input-type=module -e \"import * as amqp from 'amqplib'; console.log(typeof amqp.connect)\"",
    "description": "Fase 3 - Sanidade do import ESM do amqplib",
    "step": 29
  },
  {
    "command": "$env:PORT='3101'; node dist/main.js",
    "description": "Fase 3 - Validação em modo mock (fallback do .env)",
    "step": 30
  },
  {
    "command": "Invoke-RestMethod -Uri 'http://localhost:3101/messages' -Method Post -ContentType 'application/json' -Body '{...}'",
    "description": "Fase 3 - POST /messages confirmando que o mock continua funcionando",
    "step": 31
  },
  {
    "command": "$env:BROKER_TYPE='rabbitmq'; $env:PORT='3102'; node dist/main.js",
    "description": "Fase 3 - Verificação da seleção do RabbitMQBrokerAdapter (falhou com ECONNREFUSED pois não há Docker/RabbitMQ nesta máquina)",
    "step": 32
  },
  {
    "command": "edit src/broker/broker.module.ts",
    "description": "Extração da factory createBroker para permitir teste da seleção por BROKER_TYPE",
    "step": 33
  },
  {
    "command": "write src/broker/broker.module.spec.ts",
    "description": "Testes da seleção do broker: unset/mock usam InMemory, rabbitmq usa RabbitMQ e conecta, valor inválido lança erro",
    "step": 34
  },
  {
    "command": "npm run lint && npm test && npm run build",
    "description": "Validação final: lint, 6 testes passando e build",
    "step": 35
  },
  {
    "command": "write README.md",
    "description": "Docs - README específico do projeto (objetivo, arquitetura, execução mock/RabbitMQ, config e scripts)",
    "step": 36
  },
  {
    "command": "write notes.md",
    "description": "Docs - atualização da seção Feito com Fases 1-3 e correção do link do MICRO-TASKS",
    "step": 37
  },
  {
    "command": "write MICRO-TASKS.md",
    "description": "Docs - checkboxes atualizados, divergências corrigidas e pendências de Docker/Fase 4 mantidas",
    "step": 38
  },
  {
    "command": "edit prompts.md",
    "description": "Docs - registro dos Prompts 4 a 11 no histórico",
    "step": 39
  },
  {
    "command": "edit PLAN.md",
    "description": "Docs - marcação de status por fase no plano geral",
    "step": 40
  },
  {
    "command": "edit PLAN-DETAILS.md",
    "description": "Docs - marcação de status por fase no plano detalhado",
    "step": 41
  }
]
