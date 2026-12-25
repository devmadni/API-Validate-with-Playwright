// Build step: this app needs no compiling, so check every JavaScript file for syntax errors.
const { execFileSync } = require('node:child_process');
const { readdirSync } = require('node:fs');
const path = require('node:path');

for (const folder of ['src', 'public', 'pages', 'tests']) {
  for (const file of readdirSync(folder, { recursive: true })) {
    if (file.endsWith('.js')) {
      execFileSync(process.execPath, ['--check', path.join(folder, file)], { stdio: 'inherit' });
      console.log(`OK ${path.join(folder, file)}`);
    }
  }
}
