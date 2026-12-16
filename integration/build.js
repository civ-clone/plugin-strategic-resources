// Bundles `play.ts` against a web-renderer checkout that has the packages (`install.js`), to the file given.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

module.exports = (webRenderer, outfile) => {
  const driver = path.join(
    webRenderer,
    'node_modules/@civ-clone/strategic-resources/.integration/play.ts'
  );

  require('./install')(webRenderer);

  // `SR_OVERRIDES`: checkouts of engine packages to play in place of the ones installed, comma separated. Each is copied
  //  inside `node_modules`, so that what it imports is the checkout's, and stands in for every import of the package.
  const overrides = Object.fromEntries(
    [
      // One from before `UpgradeAllowed` is stood in for by this repository's.
      ...(fs.existsSync(
        path.join(
          webRenderer,
          'node_modules/@civ-clone/base-unit-upgrade/lib/mayUpgrade.js'
        )
      )
        ? []
        : [
            fs.realpathSync(
              path.resolve(
                __dirname,
                '../node_modules/@civ-clone/base-unit-upgrade'
              )
            ),
          ]),
      ...(process.env.SR_OVERRIDES ?? '').split(',').filter(Boolean),
    ].map((source) => {
      const { name } = JSON.parse(
          fs.readFileSync(path.join(source, 'package.json'), 'utf8')
        ),
        copy = path.join(
          webRenderer,
          'node_modules/.strategic-resources-overrides',
          path.basename(name)
        );

      fs.cpSync(source, copy, {
        recursive: true,
        filter: (file) =>
          !['tests', 'node_modules', '.git'].includes(path.basename(file)),
      });

      return [name, copy];
    })
  );

  // web-renderer leaves `core-territory` out of its plugins until Culture is offered, so a game with Culture can be
  //  saved here only with it back in. The checkout's own `package.json` is put back straight after.
  const manifest = path.join(webRenderer, 'package.json'),
    original = fs.readFileSync(manifest, 'utf8'),
    details = JSON.parse(original);

  details['civ-clone'].excludes = details['civ-clone'].excludes.filter(
    (name) => name !== 'core-territory'
  );

  try {
    fs.writeFileSync(manifest, JSON.stringify(details, null, 2));
    execFileSync(process.execPath, ['buildPluginList.js'], {
      cwd: webRenderer,
      stdio: ['ignore', 'ignore', 'inherit'],
    });
  } finally {
    fs.writeFileSync(manifest, original);
  }

  fs.mkdirSync(path.dirname(driver), { recursive: true });
  fs.copyFileSync(path.join(__dirname, 'play.ts'), driver);
  require(path.join(webRenderer, 'node_modules/esbuild')).buildSync({
    entryPoints: [driver],
    bundle: true,
    keepNames: true,
    platform: 'node',
    format: 'cjs',
    target: 'node18',
    outfile,
    logLevel: 'error',
    alias: { 'web-renderer': webRenderer, ...overrides },
  });
};

if (require.main === module) {
  module.exports(path.resolve(process.argv[2]), path.resolve(process.argv[3]));
}
