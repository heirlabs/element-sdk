let mockCleanup;
const mockSetTheme = jest.fn();

jest.mock('react', () => ({
  useState: jest.fn(() => ['light', mockSetTheme]),
  useEffect: jest.fn((effect) => {
    mockCleanup = effect();
  }),
  useCallback: jest.fn((callback) => callback),
  useRef: jest.fn((value) => ({ current: value }))
}));

const { useElementTheme } = require('../lib/index');

describe('useElementTheme legacy MediaQueryList support', () => {
  it('subscribes with addListener when addEventListener is unavailable', () => {
    const listenerCallbacks = new Set();
    const mediaQuery = {
      matches: false,
      addListener: jest.fn((listener) => listenerCallbacks.add(listener)),
      removeListener: jest.fn((listener) => listenerCallbacks.delete(listener))
    };
    global.window = { matchMedia: jest.fn(() => mediaQuery) };

    expect(useElementTheme()).toBe('light');
    expect(mediaQuery.addListener).toHaveBeenCalledTimes(1);

    mockSetTheme.mockClear();
    mediaQuery.matches = true;
    listenerCallbacks.forEach((listener) => listener(mediaQuery));
    expect(mockSetTheme).toHaveBeenCalledWith('dark');

    mockCleanup();
    expect(mediaQuery.removeListener).toHaveBeenCalledTimes(1);
  });
});
