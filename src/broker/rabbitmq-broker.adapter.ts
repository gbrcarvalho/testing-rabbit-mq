import { OnModuleDestroy } from '@nestjs/common';
import * as amqp from 'amqplib';
import { MessageBroker } from './message-broker.interface.js';

/**
 * Adaptador que usa um RabbitMQ real (AMQP) como broker.
 *
 * Habilitado quando `BROKER_TYPE=rabbitmq`. A fila é declarada como
 * durável e as mensagens são publicadas como persistentes.
 */
export class RabbitMQBrokerAdapter implements MessageBroker, OnModuleDestroy {
  private connection?: amqp.ChannelModel;
  private channel?: amqp.Channel;

  constructor(
    private readonly url = process.env.RABBITMQ_URL ?? 'amqp://localhost:5672',
  ) {}

  async connect(): Promise<void> {
    this.connection = await amqp.connect(this.url);
    this.channel = await this.connection.createChannel();
    console.log(`[RabbitMQBroker] Conectado ao RabbitMQ em "${this.url}"`);
  }

  async onModuleDestroy(): Promise<void> {
    await this.channel?.close();
    await this.connection?.close();
  }

  async publish<T>(queue: string, message: T): Promise<boolean> {
    const channel = this.getChannel();
    await channel.assertQueue(queue, { durable: true });

    const published = channel.sendToQueue(
      queue,
      Buffer.from(JSON.stringify(message)),
      { persistent: true },
    );

    console.log(`[RabbitMQBroker] Publicando na fila "${queue}":`, message);

    return published;
  }

  async subscribe<T>(
    queue: string,
    callback: (message: T) => void,
  ): Promise<void> {
    const channel = this.getChannel();
    await channel.assertQueue(queue, { durable: true });

    await channel.consume(queue, (msg: amqp.ConsumeMessage | null) => {
      if (!msg) {
        return;
      }

      try {
        const message = JSON.parse(msg.content.toString()) as T;
        callback(message);
        channel.ack(msg);
      } catch (error) {
        console.error(
          `[RabbitMQBroker] Falha ao processar mensagem da fila "${queue}":`,
          error,
        );
        channel.nack(msg, false, false);
      }
    });

    console.log(`[RabbitMQBroker] Aguardando mensagens na fila "${queue}"...`);
  }

  private getChannel(): amqp.Channel {
    if (!this.channel) {
      throw new Error(
        '[RabbitMQBroker] Canal não inicializado. Chame connect() antes.',
      );
    }

    return this.channel;
  }
}
