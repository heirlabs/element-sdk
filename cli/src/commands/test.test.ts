import { EventEmitter } from 'events';
import { spawn } from 'child_process';
import { TestCommand } from './test';

jest.mock('chalk', () => ({
  blue: (value: string) => value,
  green: (value: string) => value
}));
jest.mock('child_process', () => ({ spawn: jest.fn() }));

describe('TestCommand', () => {
  it('runs the complete Jest suite without a positional path filter', async () => {
    const child = new EventEmitter();
    (spawn as unknown as jest.Mock).mockImplementation(() => {
      queueMicrotask(() => child.emit('close', 0));
      return child;
    });

    await new TestCommand({ watch: false, coverage: false }).execute();

    const [, args] = (spawn as unknown as jest.Mock).mock.calls[0] as [string, string[]];
    expect(args[0]).toBe('jest');
    expect(args.slice(1)).not.toContain('test');
  });
});
