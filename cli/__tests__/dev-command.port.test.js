const mockStart = jest.fn(() => Promise.resolve());
const mockDevServer = jest.fn(() => ({ start: mockStart }));
const mockWebpack = jest.fn(() => ({}));

jest.mock('webpack', () => mockWebpack);
jest.mock('webpack-dev-server', () => mockDevServer);
jest.mock('../lib/webpack/webpack.config', () => ({
  createWebpackConfig: jest.fn(() => ({})),
}));
jest.mock('ora', () => () => ({
  start() {
    return this;
  },
  succeed: jest.fn(),
  fail: jest.fn(),
}));

const { DevCommand } = require('../lib/commands/dev');

describe('DevCommand port validation', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    mockWebpack.mockClear();
    mockDevServer.mockClear();
    mockStart.mockClear();
  });

  it.each(['3000oops', '3.5', '0', '65536'])('rejects invalid port %s before startup', async port => {
    const command = new DevCommand({
      port,
      host: 'localhost',
      env: 'development',
      open: false,
    });

    await expect(command.execute()).rejects.toThrow(`Invalid port: ${port}`);
    expect(mockWebpack).not.toHaveBeenCalled();
    expect(mockStart).not.toHaveBeenCalled();
  });

  it('passes a valid port to the development server as a number', async () => {
    const command = new DevCommand({
      port: '3000',
      host: 'localhost',
      env: 'development',
      open: false,
    });

    await command.execute();

    expect(mockDevServer.mock.calls[0][0]).toEqual(expect.objectContaining({ port: 3000 }));
    expect(mockStart).toHaveBeenCalledTimes(1);
  });
});
