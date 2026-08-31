import { createMockContext } from '../src/testing/mockContext';

describe('createMockContext storage', () => {
  it('returns values previously saved through the mock API', async () => {
    const context = createMockContext();
    const settings = { theme: 'dark', refreshSeconds: 30 };

    await context.api.saveData('settings', settings);

    await expect(context.api.loadData('settings')).resolves.toEqual(settings);
    await expect(context.api.loadData('missing')).resolves.toBeNull();
  });

  it('isolates storage between mock contexts', async () => {
    const first = createMockContext();
    const second = createMockContext();

    await first.api.saveData('token', 'first-context');

    await expect(first.api.loadData('token')).resolves.toBe('first-context');
    await expect(second.api.loadData('token')).resolves.toBeNull();
  });
});
