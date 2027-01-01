'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const dist = path.resolve(__dirname, '..', 'dist');
function run(...args) {
  const result = spawnSync(process.execPath, args, {cwd: dist, stdio: 'inherit'});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
for (const name of fs.readdirSync(dist).filter(file => file.endsWith('.js'))) run('--check', name);
for (const name of ['i18n','chart','assets','backing','band','transitions','clock-check','advanced','performance']) run(path.join(__dirname, name+'.cjs'));
