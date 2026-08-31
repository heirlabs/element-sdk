import { ElementEventEmitter } from '../src/utils/eventEmitter';

describe('ElementEventEmitter.waitFor', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('honors an explicit zero-millisecond timeout', async () => {
    jest.useFakeTimers();
    const emitter = new ElementEventEmitter();
    let rejection: unknown;

    void emitter.waitFor('ready', 0).catch(error => {
      rejection = error;
    });
    jest.runAllTimers();
    await Promise.resolve();

    expect(rejection).toEqual(new Error('Event timeout'));
    expect(emitter.listenerCount('ready')).toBe(0);
  });
});
