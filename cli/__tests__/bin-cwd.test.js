const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { EventEmitter } = require('events');

describe('defai-element development launcher', () => {
  it('keeps the caller working directory for project-relative commands', () => {
    const source = fs.readFileSync(path.resolve(__dirname, '../bin/defai-element.js'), 'utf8');
    const child = new EventEmitter();
    const spawn = jest.fn(() => child);
    const processMock = {
      argv: ['node', 'defai-element', 'validate'],
      exit: jest.fn(),
    };
    const requireMock = moduleName => {
      if (moduleName === 'child_process') return { spawn };
      if (moduleName === 'path') return path;
      throw new Error(`Unexpected require: ${moduleName}`);
    };

    vm.runInNewContext(source, {
      __filename: '/workspace/element-sdk/cli/bin/defai-element.js',
      __dirname: '/workspace/element-sdk/cli/bin',
      require: requireMock,
      process: processMock,
    });

    expect(spawn).toHaveBeenCalledWith(
      'npx',
      ['ts-node', '/workspace/element-sdk/cli/src/index.ts', 'validate'],
      { stdio: 'inherit' }
    );
  });
});
