import { ElementAPIProxy } from '../src/api/ElementAPIProxy';
import type { ElementAPI, ElementPermissions } from '../src/interfaces';

const permissions: ElementPermissions = {
  network: false,
  storage: false,
  notifications: false,
  clipboard: false,
  canReceiveFrom: ['sender'],
  canSendTo: [],
  portfolio: false,
  transactions: false,
  aiChat: false,
  wallet: false,
};

describe('ElementAPIProxy incoming events', () => {
  it('ignores malformed payloads without disrupting the event bus', () => {
    let receive: ((payload: unknown) => void) | undefined;
    const actualAPI = {
      on: jest.fn((_event, handler) => {
        receive = handler;
        return jest.fn();
      }),
    } as unknown as ElementAPI;
    const proxy = new ElementAPIProxy('receiver', permissions, actualAPI);
    const handler = jest.fn();
    proxy.on('update', handler);

    expect(() => receive?.(null)).not.toThrow();
    expect(() => receive?.('not-an-envelope')).not.toThrow();
    expect(() => receive?.({ data: 42 })).not.toThrow();
    expect(handler).not.toHaveBeenCalled();

    receive?.({ source: 'sender', data: 42 });
    expect(handler).toHaveBeenCalledWith(42);
  });
});
