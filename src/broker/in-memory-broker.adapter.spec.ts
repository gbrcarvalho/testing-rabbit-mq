import { InMemoryBrokerAdapter } from './in-memory-broker.adapter.js';

describe('InMemoryBrokerAdapter', () => {
  it('entrega a mensagem publicada ao assinante da fila', async () => {
    const broker = new InMemoryBrokerAdapter();
    const received = new Promise<{ content: string }>((resolve) => {
      void broker.subscribe('test-queue', resolve);
    });

    const published = await broker.publish('test-queue', { content: 'olá' });

    expect(published).toBe(true);
    await expect(received).resolves.toEqual({ content: 'olá' });
  });

  it('não entrega mensagens de uma fila diferente', async () => {
    const broker = new InMemoryBrokerAdapter();
    const callback = vi.fn();

    await broker.subscribe('fila-a', callback);
    await broker.publish('fila-b', { content: 'não deveria chegar' });

    expect(callback).not.toHaveBeenCalled();
  });
});
