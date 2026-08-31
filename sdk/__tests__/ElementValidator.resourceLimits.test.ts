import { ElementValidator } from '../src/core/ElementValidator';
import { ElementManifest } from '../src/interfaces';

function createManifest(maxMemory?: number, maxCpu?: number): ElementManifest {
  return {
    metadata: {
      id: 'resource-test',
      name: 'Resource Test',
      version: '1.0.0',
      author: 'Test Author',
      description: 'Validates resource limits',
      category: 'Utilities',
      tags: [],
      icon: 'test.png',
      minSize: { width: 100, height: 100 },
      maxSize: { width: 500, height: 500 },
      defaultSize: { width: 300, height: 300 },
      tierRequired: 'free'
    },
    permissions: {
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
      maxMemory,
      maxCpu
    }
  };
}

describe('ElementValidator resource limits', () => {
  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects an unusable memory limit of %p',
    (maxMemory) => {
      const result = ElementValidator.validateManifest(createManifest(maxMemory, 25));

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({
        code: 'INVALID_MEMORY_LIMIT',
        field: 'permissions.maxMemory'
      }));
    }
  );

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])(
    'rejects an unusable CPU limit of %p',
    (maxCpu) => {
      const result = ElementValidator.validateManifest(createManifest(50, maxCpu));

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({
        code: 'INVALID_CPU_LIMIT',
        field: 'permissions.maxCpu'
      }));
    }
  );
});
