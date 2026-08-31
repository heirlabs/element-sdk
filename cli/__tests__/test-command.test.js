const { EventEmitter } = require('events');

jest.mock('child_process', () => ({
  spawn: jest.fn()
}));

const { spawn } = require('child_process');
const { TestCommand } = require('../lib/commands/test');

describe('TestCommand', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    spawn.mockReset();
  });

  it('lets Jest discover every test matched by its configuration', async () => {
    const child = new EventEmitter();
    spawn.mockReturnValue(child);
    jest.spyOn(console, 'log').mockImplementation(() => {});

    const result = new TestCommand({ watch: false, coverage: false }).execute();
    child.emit('close', 0);
    await result;

    expect(spawn).toHaveBeenCalledTimes(1);
    const [command, args] = spawn.mock.calls[0];
    expect(command).toBe('npx');
    expect(args[0]).toBe('jest');
    expect(args).not.toContain('test');
    expect(args).toContain('--config');
  });
});
