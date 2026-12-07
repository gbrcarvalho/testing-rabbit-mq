/**
 * Porta (interface) de comunicação com um message broker.
 *
 * A aplicação depende apenas desta abstração; a implementação concreta
 * (mock em memória ou RabbitMQ real) é escolhida no módulo que a provê.
 */
export abstract class MessageBroker {
  abstract publish<T>(routingKey: string, message: T): Promise<boolean>;
  abstract subscribe<T>(routingKey: string, callback: (message: T) => void): Promise<void>;
}
