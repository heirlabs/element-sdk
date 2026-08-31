import { DefaiElement } from '../src/core/DefaiElement';
import {
  ElementContext,
  ElementMetadata,
  ElementPermissions,
  ElementSettings,
  ElementSize,
} from '../src/interfaces';

class RetriableElement extends DefaiElement {
  readonly metadata = { id: 'retry-mount' } as ElementMetadata;
  readonly permissions = {} as ElementPermissions;
  mountAttempts = 0;

  async onMount(_context: ElementContext): Promise<void> {
    this.mountAttempts += 1;
    if (this.mountAttempts === 1) {
      throw new Error('mount setup failed');
    }
  }

  async onUnmount(): Promise<void> {}
  async onResize(_size: ElementSize): Promise<void> {}
  async onSettingsChange(_settings: ElementSettings): Promise<void> {}

  get mountedState(): boolean {
    return this.isMounted;
  }

  get hasContext(): boolean {
    return this.currentContext !== undefined;
  }
}

describe('DefaiElement mount failure recovery', () => {
  it('rolls back lifecycle state so a failed mount can be retried', async () => {
    const element = new RetriableElement();
    const context = {} as ElementContext;

    await expect(element._mount(context)).rejects.toThrow('mount setup failed');
    expect(element.mountedState).toBe(false);
    expect(element.hasContext).toBe(false);

    await expect(element._mount(context)).resolves.toBeUndefined();
    expect(element.mountAttempts).toBe(2);
    expect(element.mountedState).toBe(true);
    expect(element.hasContext).toBe(true);
  });
});
