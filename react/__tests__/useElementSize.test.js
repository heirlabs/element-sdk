let mockCleanup;
const mockSetSize = jest.fn();

jest.mock('react', () => ({
  useState: jest.fn(initial => [initial, mockSetSize]),
  useEffect: jest.fn(effect => {
    mockCleanup = effect();
  }),
  useCallback: jest.fn(callback => callback),
  useRef: jest.fn(value => ({ current: value })),
}));

const { useElementSize } = require('../lib/index');

describe('useElementSize', () => {
  afterEach(() => {
    mockSetSize.mockReset();
    mockCleanup = undefined;
    delete global.document;
    delete global.window;
    delete global.ResizeObserver;
  });

  it('updates when the element container resizes without a window resize', () => {
    const container = { clientWidth: 400, clientHeight: 600 };
    const observe = jest.fn();
    const disconnect = jest.fn();
    let notifyResize;
    global.document = {
      getElementById: jest.fn(() => container),
    };
    global.window = {
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    };
    global.ResizeObserver = jest.fn(callback => {
      notifyResize = callback;
      return { observe, disconnect };
    });

    useElementSize();

    expect(observe).toHaveBeenCalledWith(container);
    mockSetSize.mockClear();
    container.clientWidth = 720;
    container.clientHeight = 480;
    notifyResize([]);
    expect(mockSetSize).toHaveBeenCalledWith({ width: 720, height: 480 });

    mockCleanup();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });
});
