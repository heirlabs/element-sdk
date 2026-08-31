import type { ElementMetadata as PublishedElementMetadata } from '@defai/element-types';
import type { ElementMetadata as SdkElementMetadata } from '../src/interfaces';

describe('ElementMetadata package compatibility', () => {
  it('accepts SDK metadata without optional screenshots', () => {
    const sdkMetadata: SdkElementMetadata = {
      id: 'no-screenshots',
      name: 'No Screenshots',
      version: '1.0.0',
      author: 'Test Author',
      description: 'Valid metadata without marketplace screenshots',
      category: 'Utilities',
      tags: [],
      icon: 'test',
      minSize: { width: 200, height: 150 },
      maxSize: { width: 800, height: 600 },
      defaultSize: { width: 400, height: 300 },
      tierRequired: 'free',
    };

    const publishedMetadata: PublishedElementMetadata = sdkMetadata;
    expect(publishedMetadata.id).toBe('no-screenshots');
  });
});
