// Copies `packages/*` into a web-renderer checkout's `node_modules/@civ-clone`, as real directories, so that their
//  imports resolve from the checkout and the game has one copy of each engine package.
const fs = require('fs');
const path = require('path');

const versionOf = (directory) =>
    JSON.parse(fs.readFileSync(path.join(directory, 'package.json'), 'utf8'))
      .version,
  // Whether release `version` came before `other`.
  isOlder = (version, other) =>
    version.localeCompare(other, 'en', { numeric: true }) < 0;

// `SR_WITH`: other plugins' repositories to play with, comma separated, whose `packages/*` are copied in too.
module.exports = (webRenderer) => {
  // The engine packages a web-renderer hasn't got yet, or has an older release of, as this repository installed them.
  ['core-agreement', 'core-resource', 'base-strategic-resources'].forEach(
    (name) => {
      const source = fs.realpathSync(
          path.resolve(__dirname, '../node_modules/@civ-clone', name)
        ),
        target = path.join(webRenderer, 'node_modules/@civ-clone', name),
        link = fs.lstatSync(target, { throwIfNoEntry: false });

      if (
        link !== undefined &&
        !isOlder(versionOf(target), versionOf(source))
      ) {
        return;
      }

      // A link is a release the checkout installed: the link alone is taken out, never what it points at.
      if (link?.isSymbolicLink()) {
        fs.unlinkSync(target);
      }

      fs.cpSync(source, target, {
        recursive: true,
        filter: (file) => path.basename(file) !== 'node_modules',
      });
    }
  );

  const repositories = [
      path.resolve(__dirname, '..'),
      ...(process.env.SR_WITH ?? '').split(',').filter(Boolean),
    ],
    namesIn = (repository) => fs.readdirSync(path.join(repository, 'packages')),
    brought = new Set(repositories.flatMap(namesIn)),
    // The renderer refuses a package that waits for one it hasn't got, as `main` hasn't got Deals.
    waitsForMissing = (directory) =>
      [
        JSON.parse(
          fs.readFileSync(path.join(directory, 'package.json'), 'utf8')
        )['civ-clone']?.when ?? [],
      ]
        .flat()
        .some(
          (name) =>
            !brought.has(path.basename(name)) &&
            !fs.existsSync(path.join(webRenderer, 'node_modules', name))
        );

  repositories.forEach((repository) => {
    const packages = path.join(repository, 'packages');

    namesIn(repository).forEach((name) => {
      if (waitsForMissing(path.join(packages, name))) {
        return;
      }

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
