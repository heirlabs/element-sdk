const fs = require('fs');
const path = require('path');

describe('CLI runtime assets', () => {
  it('ships the Jest configuration resolved by TestCommand', () => {
    const configPath = path.resolve(__dirname, '../lib/jest/jest.config.js');

    expect(fs.existsSync(configPath)).toBe(true);
  });
});
