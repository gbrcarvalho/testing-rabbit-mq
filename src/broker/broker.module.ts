import { Module } from '@nestjs/common';
import { InMemoryBrokerAdapter } from './in-memory-broker.adapter.js';
import { MessageBroker } from './message-broker.interface.js';

/**
 * Provê uma única instância do broker para toda a aplicação.
 * Na Fase 3, `useClass` será escolhido dinamicamente via variável de ambiente.
 */
@Module({
  providers: [{ provide: MessageBroker, useClass: InMemoryBrokerAdapter }],
  exports: [MessageBroker],
})
export class BrokerModule {}
