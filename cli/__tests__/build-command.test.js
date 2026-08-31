const mockStats = {
  hasErrors: () => false,
  hasWarnings: () => false,
  toString: () => 'build stats',
};
const mockCompiler = {
  run: jest.fn(callback => callback(null, mockStats)),
  close: jest.fn(callback => callback()),
};
const mockWebpack = jest.fn(() => mockCompiler);

jest.mock('webpack', () => mockWebpack);
jest.mock('../lib/webpack/webpack.config', () => ({
  createWebpackConfig: jest.fn(() => ({})),
}));
jest.mock('ora', () => () => ({
  start() {
    return this;
  },
  succeed: jest.fn(),
  warn: jest.fn(),
  fail: jest.fn(),
}));

const { BuildCommand } = require('../lib/commands/build');

describe('BuildCommand compiler lifecycle', () => {
  beforeEach(() => {
    mockCompiler.run.mockImplementation(callback => callback(null, mockStats));
    mockCompiler.close.mockImplementation(callback => callback());
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    mockCompiler.run.mockClear();
    mockCompiler.close.mockClear();
  });

  it('closes the compiler after a successful one-shot build', async () => {
    await new BuildCommand({ minify: true, sourcemap: false, analyze: false }).execute();

    expect(mockCompiler.close).toHaveBeenCalledTimes(1);
  });

  it('closes the compiler when the build run fails', async () => {
    const buildError = new Error('webpack failed');
    mockCompiler.run.mockImplementation(callback => callback(buildError));

    await expect(
      new BuildCommand({ minify: true, sourcemap: false, analyze: false }).execute()
    ).rejects.toBe(buildError);
    expect(mockCompiler.close).toHaveBeenCalledTimes(1);
  });

  it('reports an error raised while closing the compiler', async () => {
    const closeError = new Error('webpack close failed');
    mockCompiler.close.mockImplementation(callback => callback(closeError));

    await expect(
      new BuildCommand({ minify: true, sourcemap: false, analyze: false }).execute()
    ).rejects.toBe(closeError);
  });
});
