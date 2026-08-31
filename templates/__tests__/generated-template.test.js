const fs = require('fs');
const os = require('os');
const path = require('path');
const ts = require('typescript');
const { basicTemplate, reactTemplate } = require('../lib/index');

function typeCheck(template, fileName, compilerOptions = {}) {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), 'defai-template-'));
  const sdkEntry = path.resolve(__dirname, '../../sdk/src/index.ts');
  fs.writeFileSync(path.join(project, fileName), template);
  const config = {
    compilerOptions: {
      target: 'ES2020',
      module: 'commonjs',
      strict: true,
      skipLibCheck: true,
      esModuleInterop: true,
      baseUrl: '.',
      paths: {
        '@defai/element-sdk': [sdkEntry],
      },
      ...compilerOptions,
    },
    files: [fileName],
  };

  try {
    const parsed = ts.parseJsonConfigFileContent(config, ts.sys, project);
    const program = ts.createProgram(parsed.fileNames, parsed.options);
    const diagnostics = ts.getPreEmitDiagnostics(program);
    return ts.formatDiagnostics(diagnostics, {
      getCanonicalFileName: name => name,
      getCurrentDirectory: () => project,
      getNewLine: () => '\n',
    });
  } finally {
    fs.rmSync(project, { recursive: true, force: true });
  }
}

describe('generated element templates', () => {
  it('produces a basic starter that passes strict TypeScript checking', () => {
    expect(typeCheck(basicTemplate, 'element.ts')).toBe('');
  });

  it('produces a React starter that passes strict TypeScript checking', () => {
    const modules = path.resolve(__dirname, '../../node_modules');
    expect(typeCheck(reactTemplate, 'element.tsx', {
      jsx: 'react',
      paths: {
        '@defai/element-sdk': [path.resolve(__dirname, '../../sdk/src/index.ts')],
        react: [path.join(modules, '@types/react/index.d.ts')],
        'react-dom/client': [path.join(modules, '@types/react-dom/client.d.ts')],
      },
    })).toBe('');
  });
});
