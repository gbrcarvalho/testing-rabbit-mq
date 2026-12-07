import { Module } from '@nestjs/common';
import { InMemoryBrokerAdapter } from './in-memory-broker.adapter.js';
import { MessageBroker } from './message-broker.interface.js';
import { RabbitMQBrokerAdapter } from './rabbitmq-broker.adapter.js';

export type BrokerType = 'mock' | 'rabbitmq';

/**
 * Escolhe a implementação do broker de acordo com `BROKER_TYPE`:
 * - "mock" (default): InMemoryBrokerAdapter
 * - "rabbitmq": RabbitMQBrokerAdapter conectado ao broker real
 */
export async function createBroker(): Promise<MessageBroker> {
  const brokerType = (process.env.BROKER_TYPE ?? 'mock').toLowerCase();

  if (brokerType === 'rabbitmq') {
    const adapter = new RabbitMQBrokerAdapter();
    await adapter.connect();
    console.log('[BrokerModule] Usando RabbitMQBrokerAdapter');
    return adapter;
  }

  if (brokerType !== 'mock') {
    throw new Error(
      `BROKER_TYPE inválido: "${brokerType}". Use "mock" ou "rabbitmq".`,
    );
  }

  console.log('[BrokerModule] Usando InMemoryBrokerAdapter (mock)');
  return new InMemoryBrokerAdapter();
}

@Module({
  providers: [
    {
      provide: MessageBroker,
      useFactory: createBroker,
    },
  ],
  exports: [MessageBroker],
})
export class BrokerModule {}
