const fs = require('fs');
const os = require('os');
const path = require('path');
const ts = require('typescript');

describe('createTestElement types', () => {
  it('returns SDK types and rejects invalid overrides', () => {
    const project = fs.mkdtempSync(path.join(os.tmpdir(), 'defai-testing-types-'));
    const testingEntry = path.resolve(__dirname, '../src/index.ts');
    const sdkEntry = path.resolve(__dirname, '../../sdk/src/index.ts');
    const source = `
      import { createTestElement } from '@defai/element-testing';
      import type { ElementMetadata, ElementPermissions } from '@defai/element-sdk';

      const element = createTestElement({ metadata: { name: 'Override' } });
      const metadata: ElementMetadata = element.metadata;
      const permissions: ElementPermissions = element.permissions;

      // @ts-expect-error invalid SDK category
      createTestElement({ metadata: { category: 'Not a category' } });
      // @ts-expect-error undeclared permission
      createTestElement({ permissions: { filesystem: true } });
      void metadata;
      void permissions;
    `;
    fs.writeFileSync(path.join(project, 'consumer.ts'), source);
    const config = {
      compilerOptions: {
        target: 'ES2020',
        module: 'commonjs',
        strict: true,
        skipLibCheck: true,
        baseUrl: '.',
        paths: {
          '@defai/element-testing': [testingEntry],
          '@defai/element-sdk': [sdkEntry],
        },
      },
      files: ['consumer.ts'],
    };

    try {
      const parsed = ts.parseJsonConfigFileContent(config, ts.sys, project);
      const program = ts.createProgram(parsed.fileNames, parsed.options);
      const diagnostics = ts.getPreEmitDiagnostics(program);
      const messages = ts.formatDiagnostics(diagnostics, {
        getCanonicalFileName: name => name,
        getCurrentDirectory: () => project,
        getNewLine: () => '\n',
      });
      expect(messages).toBe('');
    } finally {
      fs.rmSync(project, { recursive: true, force: true });
    }
  });
});
