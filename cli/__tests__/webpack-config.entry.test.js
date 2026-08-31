const fs = require('fs');
const os = require('os');
const path = require('path');
const { createWebpackConfig } = require('../lib/webpack/webpack.config');

describe('createWebpackConfig entry point', () => {
  let project;
  let cwd;

  beforeEach(() => {
    project = fs.mkdtempSync(path.join(os.tmpdir(), 'defai-webpack-entry-'));
    fs.mkdirSync(path.join(project, 'src'));
    cwd = jest.spyOn(process, 'cwd').mockReturnValue(project);
  });

  afterEach(() => {
    cwd.mockRestore();
    fs.rmSync(project, { recursive: true, force: true });
  });

  it('builds the TypeScript entry point accepted by CLI validation', () => {
    fs.writeFileSync(path.join(project, 'src/index.ts'), 'export {};');

    const config = createWebpackConfig({
      mode: 'production',
      sourceMaps: false,
      minify: true,
    });

    expect(config.entry).toBe('./src/index.ts');
  });

  it('prefers the React entry point when both entry files exist', () => {
    fs.writeFileSync(path.join(project, 'src/index.ts'), 'export {};');
    fs.writeFileSync(path.join(project, 'src/index.tsx'), 'export {};');

    const config = createWebpackConfig({
      mode: 'production',
      sourceMaps: false,
      minify: true,
    });

    expect(config.entry).toBe('./src/index.tsx');
  });
});
