const fs = require('fs');
const path = require('path');

function moduleNames(directory, extension) {
  return fs.readdirSync(directory)
    .filter(file => file.endsWith(extension))
    .map(file => path.basename(file, extension))
    .sort();
}

describe('templates build inventory', () => {
  it('contains compiled modules only for current source modules', () => {
    const sourceModules = moduleNames(path.resolve(__dirname, '../src'), '.ts');
    const compiledModules = moduleNames(path.resolve(__dirname, '../lib'), '.js');

    expect(compiledModules).toEqual(sourceModules);
  });
});
