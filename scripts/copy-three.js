'use strict';

const fs = require('node:fs');
const path = require('node:path');

const srcDir = path.join(__dirname, '..', 'node_modules', 'three', 'build');
const destDir = path.join(__dirname, '..', 'public', 'vendor', 'three');

fs.mkdirSync(destDir, { recursive: true });

for (const file of ['three.module.js', 'three.core.js']) {
  const from = path.join(srcDir, file);
  const to = path.join(destDir, file);
  if (fs.existsSync(from)) {
    fs.copyFileSync(from, to);
  }
}

console.log('Copied Three.js modules to public/vendor/three');
