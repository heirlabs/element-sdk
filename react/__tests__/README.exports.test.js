const fs = require('fs');
const path = require('path');

const reactPackage = require('../lib/index');

describe('React README public API', () => {
  it('only documents APIs exported by the package', () => {
    const readme = fs.readFileSync(path.resolve(__dirname, '../README.md'), 'utf8');
    const documentedApis = [...readme.matchAll(/^### `<?([A-Za-z][A-Za-z0-9]*)/gm)]
      .map((match) => match[1]);
    const missingApis = documentedApis.filter(
      (api) => typeof reactPackage[api] !== 'function'
    );

    expect(documentedApis.length).toBeGreaterThan(0);
    expect(missingApis).toEqual([]);
  });
});
