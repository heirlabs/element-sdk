import { ValidateCommand } from '../src/commands/validate';

jest.mock('ora', () => () => ({
  start() {
    return this;
  },
  fail: jest.fn(),
  succeed: jest.fn(),
  warn: jest.fn(),
}));

function command(strict: boolean): ValidateCommand {
  const instance = new ValidateCommand({ strict, fix: false });
  const warningOnly = async (
    issues: Array<{ type: 'error' | 'warning'; message: string }>
  ): Promise<void> => {
    issues.push({ type: 'warning', message: 'strict warning' });
  };
  const noIssues = async (): Promise<void> => {};
  Object.assign(instance as any, {
    validateManifest: warningOnly,
    validatePackageJson: noIssues,
    validateEntryPoint: noIssues,
    validateRequiredFiles: noIssues,
  });
  return instance;
}

describe('ValidateCommand strict mode', () => {
  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('allows warnings in normal mode', async () => {
    await expect(command(false).execute()).resolves.toBeUndefined();
  });

  it('fails when strict mode encounters a warning', async () => {
    await expect(command(true).execute()).rejects.toThrow('Validation failed');
  });
});
