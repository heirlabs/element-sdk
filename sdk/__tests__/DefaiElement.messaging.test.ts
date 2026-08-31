import { ElementAPIProxy } from '../src/api/ElementAPIProxy';
import { DefaiElement } from '../src/core/DefaiElement';
import type {
  ElementAPI,
  ElementContext,
  ElementMetadata,
  ElementPermissions,
} from '../src/interfaces';

const permissions: ElementPermissions = {
  network: false,
  storage: false,
  notifications: false,
  clipboard: false,
  canReceiveFrom: ['sender'],
  canSendTo: ['receiver'],
  portfolio: false,
  transactions: false,
  aiChat: false,
  wallet: false,
};

class MessagingElement extends DefaiElement {
  readonly metadata: ElementMetadata = {
    id: 'receiver',
    name: 'Receiver',
    version: '1.0.0',
    author: 'test',
    description: 'test element',
    category: 'Utilities',
    tags: [],
    icon: '',
    minSize: { width: 100, height: 100 },
    maxSize: { width: 500, height: 500 },
    defaultSize: { width: 200, height: 200 },
    tierRequired: 'free',
  };
  readonly permissions = permissions;

  onMount(): void {}
  onUnmount(): void {}
  onResize(): void {}
  onSettingsChange(): void {}

  send(event: string, data: unknown): void {
    this.emitToOthers(event, data);
  }

  listen(event: string, handler: (data: unknown) => void): () => void {
    return this.onFromOthers(event, handler);
  }
}

function contextWith(actualAPI: Partial<ElementAPI>): ElementContext {
  return {
    api: new ElementAPIProxy('receiver', permissions, actualAPI as ElementAPI),
    userId: 'user',
    userTier: 'free',
    theme: 'light',
    locale: 'en-US',
    containerSize: { width: 200, height: 200 },
  };
}

describe('DefaiElement messaging through ElementAPIProxy', () => {
  it('adds exactly one source envelope to outgoing data', async () => {
    const emit = jest.fn();
    const element = new MessagingElement();
    await element._mount(contextWith({ emit }));

    element.send('price-update', { price: 42 });

    expect(emit).toHaveBeenCalledWith('price-update', {
      source: 'receiver',
      data: { price: 42 },
    });
  });

  it('delivers authorized incoming data after the proxy unwraps it', async () => {
    let receive: ((payload: unknown) => void) | undefined;
    const unsubscribe = jest.fn();
    const on = jest.fn((_event, handler) => {
      receive = handler;
      return unsubscribe;
    });
    const element = new MessagingElement();
    await element._mount(contextWith({ on }));
    const handler = jest.fn();

    expect(element.listen('price-update', handler)).toBe(unsubscribe);
    receive?.({ source: 'sender', data: { price: 42 } });

    expect(handler).toHaveBeenCalledWith({ price: 42 });
  });
});
