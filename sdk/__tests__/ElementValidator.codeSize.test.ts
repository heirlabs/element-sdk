import { ElementValidator } from '../src/core/ElementValidator';

describe('ElementValidator code size', () => {
  it('enforces the limit against UTF-8 bytes instead of UTF-16 code units', () => {
    const code = 'é'.repeat(500_001);

    expect(code.length).toBeLessThan(1_000_000);
    expect(new TextEncoder().encode(code).byteLength).toBeGreaterThan(1_000_000);

    const result = ElementValidator.validateCode(code);
    expect(result.valid).toBe(false);
    expect(result.errors).toContainEqual(expect.objectContaining({
      code: 'CODE_TOO_LARGE'
    }));
  });
});
