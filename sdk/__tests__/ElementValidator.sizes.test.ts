import { ElementManifest } from '../src/interfaces';
import { ElementValidator } from '../src/core/ElementValidator';

function manifest(): ElementManifest {
  return {
    metadata: {
      id: 'size-test',
      name: 'Size Test',
      version: '1.0.0',
      author: 'Test',
      description: 'Size validation fixture',
      category: 'Utilities',
      tags: [],
      icon: 'test',
      minSize: { width: 200, height: 100 },
      maxSize: { width: 800, height: 600 },
      defaultSize: { width: 400, height: 300 },
      tierRequired: 'free',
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
    },
  };
}

describe('ElementValidator default size bounds', () => {
  it.each([
    ['width below minimum', { width: 199, height: 300 }],
    ['width above maximum', { width: 801, height: 300 }],
    ['height below minimum', { width: 400, height: 99 }],
    ['height above maximum', { width: 400, height: 601 }],
  ])('rejects a default size with %s', (_name, defaultSize) => {
    const value = manifest();
    value.metadata.defaultSize = defaultSize;

    const result = ElementValidator.validateManifest(value);

    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual({
      code: 'DEFAULT_SIZE_OUT_OF_BOUNDS',
      message: 'Default size must be within minimum and maximum size constraints',
      field: 'metadata.defaultSize',
    });
  });

  it('accepts default size values on both boundaries', () => {
    const minimum = manifest();
    minimum.metadata.defaultSize = { ...minimum.metadata.minSize };
    const maximum = manifest();
    maximum.metadata.defaultSize = { ...maximum.metadata.maxSize };

    expect(ElementValidator.validateManifest(minimum).valid).toBe(true);
    expect(ElementValidator.validateManifest(maximum).valid).toBe(true);
  });
});
