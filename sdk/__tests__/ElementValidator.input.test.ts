import { ElementValidator } from '../src/core/ElementValidator';

describe('ElementValidator input boundary', () => {
  it.each([null, undefined, 'manifest', 42, true, []])(
    'returns a structured error for non-manifest input %p',
    (input) => {
      expect(() => ElementValidator.validateManifest(input as any)).not.toThrow();

      const result = ElementValidator.validateManifest(input as any);
      expect(result).toEqual({
        valid: false,
        errors: [{
          code: 'INVALID_MANIFEST',
          message: 'Element manifest must be an object'
        }],
        warnings: []
      });
    }
  );
});
