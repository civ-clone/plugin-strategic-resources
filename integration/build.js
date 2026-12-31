// Bundles `play.ts` against a web-renderer checkout that has the packages (`install.js`), to the file given.
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// An `alias` gives the copy to whatever asks for a package by name. The plugin list asks by path, so that's sent to the
//  copy too, or the game would have both.
const standIn = (overrides) => ({
  name: 'stand-in',
  setup: (build) =>
    build.onResolve({ filter: /.*/ }, async ({ path: wanted, ...args }) => {
      if (args.pluginData === standIn) {
        return undefined;
      }

      const resolved = await build.resolve(wanted, {
          importer: args.importer,
          kind: args.kind,
          namespace: args.namespace,
          resolveDir: args.resolveDir,
          pluginData: standIn,
        }),
        [, name, file] =
          resolved.path.match(/.*node_modules\/(@civ-clone\/[^/]+)\/(.+)$/) ??
          [];

      return overrides[name] === undefined
        ? resolved
        : { ...resolved, path: path.join(overrides[name], file) };
    }),
});

module.exports = async (webRenderer, outfile) => {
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

  // What was copied in, rather than installed, is in no rule set, and only imported (`importsOnly`).
  if (
    !fs
      .lstatSync(
        path.join(
          webRenderer,
          'node_modules/@civ-clone/base-deal-term-resource'
        )
      )
      .isSymbolicLink()
  ) {
    details['civ-clone'].excludes.push('base-deal-term-resource');
  }

  // Nothing the checkout offers has agreements until the Deals add-on does, and resources can be lent only in a game with
  //  them, so each rule set is given them here.
  ['civ1', 'civ2'].forEach((set) => {
    const { plugins } = details['civ-clone'].sets[set];

    if (!plugins.includes('@civ-clone/core-agreement')) {
      plugins.push('@civ-clone/core-agreement');
    }
  });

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
  await require(path.join(webRenderer, 'node_modules/esbuild')).build({
    entryPoints: [driver],
    bundle: true,
    keepNames: true,
    platform: 'node',
    format: 'cjs',
    target: 'node18',
    outfile,
    logLevel: 'error',
    alias: { 'web-renderer': webRenderer, ...overrides },
    plugins: [standIn(overrides)],
  });
};

if (require.main === module) {
  module.exports(path.resolve(process.argv[2]), path.resolve(process.argv[3]));
}
