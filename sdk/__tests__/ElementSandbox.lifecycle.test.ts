import { ElementPermissions } from '../src/interfaces';
import { ElementSandbox } from '../src/sandbox/ElementSandbox';

const permissions: ElementPermissions = {
  network: false,
  storage: false,
  notifications: false,
  clipboard: false,
  canReceiveFrom: [],
  canSendTo: [],
  portfolio: false,
  transactions: false,
  aiChat: false,
  wallet: false,
};

describe('ElementSandbox message listener lifecycle', () => {
  it('does not dispatch a recreated sandbox message more than once', () => {
    const listeners = new Set<(event: MessageEvent) => void>();
    const fakeWindow = {
      addEventListener: (_type: string, listener: (event: MessageEvent) => void) => {
        listeners.add(listener);
      },
      removeEventListener: (_type: string, listener: (event: MessageEvent) => void) => {
        listeners.delete(listener);
      },
    };
    const iframes: any[] = [];
    const fakeDocument = {
      createElement: () => {
        const iframe = {
          sandbox: { add: jest.fn() },
          setAttribute: jest.fn(),
          style: {},
          contentWindow: {},
          remove: jest.fn(),
        };
        iframes.push(iframe);
        return iframe;
      },
    };
    const container = { appendChild: jest.fn() };
    const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
    const originalDocument = Object.getOwnPropertyDescriptor(globalThis, 'document');
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: fakeWindow,
    });
    Object.defineProperty(globalThis, 'document', {
      configurable: true,
      value: fakeDocument,
    });

    try {
      const sandbox = new ElementSandbox('lifecycle-test', permissions);
      const handler = jest.fn();

      sandbox.createSandbox(container as any);
      sandbox.destroy();
      sandbox.createSandbox(container as any);
      sandbox.onMessage('ready', handler);

      const event = {
        source: iframes[1].contentWindow,
        data: { type: 'ready', data: 42 },
      } as MessageEvent;
      listeners.forEach((listener) => listener(event));

      expect(handler).toHaveBeenCalledTimes(1);
      expect(handler).toHaveBeenCalledWith(42);
      expect(listeners.size).toBe(1);
    } finally {
      if (originalWindow) {
        Object.defineProperty(globalThis, 'window', originalWindow);
      } else {
        delete (globalThis as any).window;
      }
      if (originalDocument) {
        Object.defineProperty(globalThis, 'document', originalDocument);
      } else {
        delete (globalThis as any).document;
      }
    }
  });
});
