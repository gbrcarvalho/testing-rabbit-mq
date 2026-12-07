import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { MessageBroker } from '../broker/message-broker.interface.js';
import { Message } from './message.js';
import { MESSAGES_QUEUE } from './messages.service.js';

/**
 * Consumidor de exemplo: assina a mesma fila usada pelo produtor
 * e registra no console cada mensagem recebida.
 */
@Injectable()
export class MessagesConsumer implements OnModuleInit {
  constructor(
    @Inject(MessageBroker)
    private readonly broker: MessageBroker,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.broker.subscribe<Message>(MESSAGES_QUEUE, (message) => {
      console.log(
        `[MessagesConsumer] Mensagem consumida da fila "${MESSAGES_QUEUE}":`,
        message,
      );
    });

    console.log(
      `[MessagesConsumer] Aguardando mensagens na fila "${MESSAGES_QUEUE}"...`,
    );
  }
}
