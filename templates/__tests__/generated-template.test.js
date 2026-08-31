const fs = require('fs');
const os = require('os');
const path = require('path');
const ts = require('typescript');
const { basicTemplate } = require('../lib/index');

describe('generated element templates', () => {
  it('produces a basic starter that passes strict TypeScript checking', () => {
    const project = fs.mkdtempSync(path.join(os.tmpdir(), 'defai-basic-template-'));
    const sdkEntry = path.resolve(__dirname, '../../sdk/src/index.ts');
    fs.writeFileSync(path.join(project, 'element.ts'), basicTemplate);
    const config = {
      compilerOptions: {
        target: 'ES2020',
        module: 'commonjs',
        strict: true,
        skipLibCheck: true,
        baseUrl: '.',
        paths: {
          '@defai/element-sdk': [sdkEntry],
        },
      },
      files: ['element.ts'],
    };

    try {
      const parsed = ts.parseJsonConfigFileContent(config, ts.sys, project);
      const program = ts.createProgram(parsed.fileNames, parsed.options);
      const diagnostics = ts.getPreEmitDiagnostics(program);
      const messages = ts.formatDiagnostics(diagnostics, {
        getCanonicalFileName: fileName => fileName,
        getCurrentDirectory: () => project,
        getNewLine: () => '\n',
      });
      expect(messages).toBe('');
    } finally {
      fs.rmSync(project, { recursive: true, force: true });
    }
  });
});
