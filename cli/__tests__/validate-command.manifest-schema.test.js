const fs = require('fs');
const os = require('os');
const path = require('path');
const { ValidateCommand } = require('../lib/commands/validate');

describe('ValidateCommand manifest schema', () => {
  it('accepts the nested ElementManifest schema exported by the SDK', async () => {
    const project = fs.mkdtempSync(path.join(os.tmpdir(), 'defai-sdk-manifest-'));
    const manifest = {
      metadata: {
        id: 'valid-element',
        name: 'Valid Element',
        version: '1.0.0',
        author: 'Test Author',
        description: 'A valid SDK element manifest',
        category: 'Utilities',
        tags: [],
        icon: 'test',
        minSize: { width: 200, height: 150 },
        maxSize: { width: 800, height: 600 },
        defaultSize: { width: 400, height: 300 },
        tierRequired: 'free',
      },
      permissions: {
        network: false,
        storage: true,
        notifications: false,
        clipboard: false,
        canReceiveFrom: [],
        canSendTo: [],
        portfolio: false,
        transactions: false,
        aiChat: false,
        wallet: false,
      },
    };
    fs.writeFileSync(path.join(project, 'manifest.json'), JSON.stringify(manifest));
    const cwd = jest.spyOn(process, 'cwd').mockReturnValue(project);
    const issues = [];

    try {
      const command = new ValidateCommand({ strict: false, fix: false });
      await command.validateManifest(issues);
      expect(issues).toEqual([]);
    } finally {
      cwd.mockRestore();
      fs.rmSync(project, { recursive: true, force: true });
    }
  });
});
