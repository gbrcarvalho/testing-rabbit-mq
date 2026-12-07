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
    "description": "Fase 2 - Execução dos testes unitários (3 testes passando)",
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
  }
]
