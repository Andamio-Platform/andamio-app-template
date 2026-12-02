// Stand-in for the npm CLI package, which old @cardano-sdk/crypto releases
// (< 0.4.3) list as a dependency but never import. The root package.json
// points every npm install here: a "file:" dependency plus an "$npm" override.
// The stub is named npm-unused-stub so scanners don't read it as npm.
// Loading it means something now uses npm: drop the stub and depend on npm.
throw new Error("npm is stubbed out in this repo (stubs/npm-unused)");
