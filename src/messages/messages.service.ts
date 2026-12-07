import { Inject, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { MessageBroker } from '../broker/message-broker.interface.js';
import { Message } from './message.js';

export const MESSAGES_QUEUE = 'test-queue';

@Injectable()
export class MessagesService {
  constructor(
    @Inject(MessageBroker)
    private readonly broker: MessageBroker,
  ) {}

  async publish(content: string): Promise<Message> {
    const message: Message = {
      id: randomUUID(),
      content,
      createdAt: new Date().toISOString(),
    };

    await this.broker.publish(MESSAGES_QUEUE, message);

    return message;
  }
}
