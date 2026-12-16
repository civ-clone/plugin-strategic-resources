// Copies `packages/*` into a web-renderer checkout's `node_modules/@civ-clone`, as real directories, so that their
//  imports resolve from the checkout and the game has one copy of each engine package.
const fs = require('fs');
const path = require('path');

// `SR_WITH`: other plugins' repositories to play with, comma separated, whose `packages/*` are copied in too.
module.exports = (webRenderer) => {
  // The engine packages a web-renderer that doesn't offer the add-on yet hasn't got, as this repository installed them.
  ['core-resource', 'base-strategic-resources'].forEach((name) => {
    const target = path.join(webRenderer, 'node_modules/@civ-clone', name);

    if (!fs.existsSync(target)) {
      fs.cpSync(
        fs.realpathSync(
          path.resolve(__dirname, '../node_modules/@civ-clone', name)
        ),
        target,
        {
          recursive: true,
          filter: (file) => path.basename(file) !== 'node_modules',
        }
      );
    }
  });

  [
    path.resolve(__dirname, '..'),
    ...(process.env.SR_WITH ?? '').split(',').filter(Boolean),
  ].forEach((repository) => {
    const packages = path.join(repository, 'packages');

    fs.readdirSync(packages).forEach((name) => {
      const target = path.join(webRenderer, 'node_modules/@civ-clone', name);

      // A link is a release the checkout installed: the link alone is taken out, never what it points at.
      if (fs.lstatSync(target, { throwIfNoEntry: false })?.isSymbolicLink()) {
        fs.unlinkSync(target);
      }

      fs.cpSync(path.join(packages, name), target, {
        recursive: true,
        filter: (file) =>
          !['tests', 'node_modules'].includes(path.basename(file)),
      });
    });
  });
};

if (require.main === module) {
  module.exports(path.resolve(process.argv[2]));
}
