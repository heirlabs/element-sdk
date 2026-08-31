const mockListen = jest.fn(() => ({ close: jest.fn() }));
const mockApp = {
  use: jest.fn(),
  get: jest.fn(),
  listen: mockListen,
};
const mockExpress = jest.fn(() => mockApp);
mockExpress.static = jest.fn();

jest.mock('express', () => mockExpress);
jest.mock('ora', () => () => ({
  start() {
    return this;
  },
  succeed: jest.fn(),
  fail: jest.fn(),
}));

const { ServeCommand } = require('../lib/commands/serve');

describe('ServeCommand', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    mockListen.mockClear();
  });

  it('rejects a missing build directory without starting a server', async () => {
    jest.spyOn(process, 'on').mockImplementation(() => process);
    const command = new ServeCommand('definitely-missing-build-output', { port: '8080' });

    await expect(command.execute()).rejects.toThrow('Directory not found');
    expect(mockListen).not.toHaveBeenCalled();
  });
});
