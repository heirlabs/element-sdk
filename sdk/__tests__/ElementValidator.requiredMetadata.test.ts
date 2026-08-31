import { ElementValidator } from '../src/core/ElementValidator';
import type { ElementManifest, ElementMetadata } from '../src/interfaces';

const metadata: ElementMetadata = {
  id: 'valid-element',
  name: 'Valid Element',
  version: '1.0.0',
  author: 'Test Author',
  description: 'A valid element',
  category: 'Utilities',
  tags: [],
  icon: 'test',
  minSize: { width: 200, height: 150 },
  maxSize: { width: 800, height: 600 },
  defaultSize: { width: 400, height: 300 },
  tierRequired: 'free',
};

const permissions = {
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

describe('ElementValidator required metadata values', () => {
  it.each(['id', 'name', 'version', 'author', 'description', 'category'] as const)(
    'rejects a blank required metadata field: %s',
    field => {
      const manifest: ElementManifest = {
        metadata: { ...metadata, [field]: '   ' },
        permissions,
      };

      const result = ElementValidator.validateManifest(manifest);

      expect(result.valid).toBe(false);
      expect(result.errors).toContainEqual(expect.objectContaining({
        code: 'MISSING_METADATA_FIELD',
        field: `metadata.${field}`,
      }));
    }
  );
});
