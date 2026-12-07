import { InMemoryBrokerAdapter } from './in-memory-broker.adapter.js';
import { RabbitMQBrokerAdapter } from './rabbitmq-broker.adapter.js';
import { createBroker } from './broker.module.js';

const { connectMock } = vi.hoisted(() => ({
  connectMock: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('./rabbitmq-broker.adapter.js', () => ({
  RabbitMQBrokerAdapter: class {
    connect = connectMock;
  },
}));

describe('BrokerModule (seleção por BROKER_TYPE)', () => {
  const originalBrokerType = process.env.BROKER_TYPE;

  afterEach(() => {
    if (originalBrokerType === undefined) {
      delete process.env.BROKER_TYPE;
    } else {
      process.env.BROKER_TYPE = originalBrokerType;
    }
    connectMock.mockClear();
  });

  it('usa InMemoryBrokerAdapter quando BROKER_TYPE não está definido', async () => {
    delete process.env.BROKER_TYPE;

    await expect(createBroker()).resolves.toBeInstanceOf(InMemoryBrokerAdapter);
  });

  it('usa InMemoryBrokerAdapter quando BROKER_TYPE=mock', async () => {
    process.env.BROKER_TYPE = 'MOCK';

    await expect(createBroker()).resolves.toBeInstanceOf(InMemoryBrokerAdapter);
    expect(connectMock).not.toHaveBeenCalled();
  });

  it('usa RabbitMQBrokerAdapter e conecta quando BROKER_TYPE=rabbitmq', async () => {
    process.env.BROKER_TYPE = 'rabbitmq';

    const broker = await createBroker();

    expect(broker).toBeInstanceOf(RabbitMQBrokerAdapter);
    expect(connectMock).toHaveBeenCalledOnce();
  });

  it('falha quando BROKER_TYPE é inválido', async () => {
    process.env.BROKER_TYPE = 'kafka';

    await expect(createBroker()).rejects.toThrow(
      'BROKER_TYPE inválido: "kafka"',
    );
  });
});
