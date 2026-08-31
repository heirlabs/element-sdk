import { ElementEventEmitter } from '../src/utils/eventEmitter';

describe('ElementEventEmitter history', () => {
  it('filters an empty-string event name instead of returning all events', () => {
    const emitter = new ElementEventEmitter();
    emitter.emit('', 'empty event');
    emitter.emit('named', 'named event');

    expect(emitter.getHistory('')).toEqual([
      expect.objectContaining({ event: '', data: 'empty event' })
    ]);
  });

  it('returns record snapshots that cannot mutate stored history', () => {
    const emitter = new ElementEventEmitter();
    emitter.emit('original', { value: 1 });

    const history = emitter.getHistory();
    history[0].event = 'changed';
    history[0].timestamp = 0;

    expect(emitter.getHistory()[0]).toEqual(expect.objectContaining({
      event: 'original',
      data: { value: 1 }
    }));
    expect(emitter.getHistory()[0].timestamp).not.toBe(0);
  });
});
