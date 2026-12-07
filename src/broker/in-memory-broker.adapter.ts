import { Injectable } from '@nestjs/common';
import { EventEmitter } from 'node:events';
import { MessageBroker } from './message-broker.interface.js';

/**
 * Adaptador de broker em memória, usado para testar o fluxo
 * produtor/consumidor sem depender de um RabbitMQ real.
 */
@Injectable()
export class InMemoryBrokerAdapter implements MessageBroker {
  private readonly events = new EventEmitter();

  async publish<T>(routingKey: string, message: T): Promise<boolean> {
    console.log(`[InMemoryBroker] Publicando na fila "${routingKey}":`, message);
    this.events.emit(routingKey, structuredClone(message));
    return true;
  }

  async subscribe<T>(routingKey: string, callback: (message: T) => void): Promise<void> {
    this.events.on(routingKey, (message: T) => callback(message));
  }
}
