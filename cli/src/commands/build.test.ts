import webpack from 'webpack';
import { BuildCommand } from './build';

const spinner = {
  start: jest.fn(),
  succeed: jest.fn(),
  warn: jest.fn(),
  fail: jest.fn()
};

spinner.start.mockReturnValue(spinner);

jest.mock('ora', () => () => spinner);
jest.mock('chalk', () => ({
  red: (value: string) => value,
  yellow: (value: string) => value,
  green: (value: string) => value
}));
jest.mock('webpack', () => jest.fn());
jest.mock('../webpack/webpack.config', () => ({
  createWebpackConfig: jest.fn(() => ({}))
}));
jest.mock('webpack-bundle-analyzer', () => ({
  BundleAnalyzerPlugin: jest.fn()
}));

describe('BuildCommand', () => {
  const stats = {
    hasErrors: jest.fn(() => false),
    hasWarnings: jest.fn(() => false),
    toString: jest.fn(() => '')
  };

  beforeEach(() => {
    jest.clearAllMocks();
    spinner.start.mockReturnValue(spinner);
  });

  it('closes the compiler after a successful one-shot build', async () => {
    const compiler = {
      run: jest.fn((callback: (error: Error | null, result: unknown) => void) => {
        callback(null, stats);
      }),
      close: jest.fn((callback: (error?: Error) => void) => callback())
    };
    (webpack as unknown as jest.Mock).mockReturnValue(compiler);

    await new BuildCommand({ minify: true, sourcemap: false, analyze: false }).execute();

    expect(compiler.close).toHaveBeenCalledTimes(1);
  });

  it('closes the compiler when the build fails', async () => {
    const buildError = new Error('build failed');
    const compiler = {
      run: jest.fn((callback: (error: Error) => void) => callback(buildError)),
      close: jest.fn((callback: (error?: Error) => void) => callback())
    };
    (webpack as unknown as jest.Mock).mockReturnValue(compiler);

    await expect(
      new BuildCommand({ minify: true, sourcemap: false, analyze: false }).execute()
    ).rejects.toBe(buildError);

    expect(compiler.close).toHaveBeenCalledTimes(1);
  });
});
