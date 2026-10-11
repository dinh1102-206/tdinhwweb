#!/usr/bin/env node
/**
 * scripts/check-syntax.js — kiểm tra cú pháp toàn bộ mã nguồn (không cần chạy server).
 *
 * Dùng parser của rolldown (đã có sẵn trong node_modules) nên kiểm tra được cả JSX,
 * chạy hoàn toàn trong tiến trình hiện tại (không spawn process con).
 *
 * Chạy: npm run check
 */
const fs = require('fs');
const path = require('path');

let parseSync;
try {
  ({ parseSync } = require('rolldown/experimental'));
} catch (err) {
  console.error('Không nạp được parser rolldown:', err.message);
  process.exit(2);
}

const ROOT = path.join(__dirname, '..');
const IGNORED_DIRS = new Set(['node_modules', '.git', 'new', 'dist', 'uploads']);
const SKIP_PATHS = [
  path.join(ROOT, 'public', 'dist') // bundle đã build (đã bị obfuscate)
];

function shouldSkipDir(dirPath) {
  const name = path.basename(dirPath);
  if (IGNORED_DIRS.has(name)) return true;
  return SKIP_PATHS.some((skip) => dirPath === skip);
}

function collectFiles(dir, out = []) {
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch (_) {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (shouldSkipDir(full)) continue;
      collectFiles(full, out);
    } else if (/\.(js|jsx|mjs|cjs)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function langFor(file) {
  return file.endsWith('.jsx') ? 'jsx' : 'js';
}

const files = collectFiles(ROOT);
let failed = 0;

for (const file of files) {
  const code = fs.readFileSync(file, 'utf-8');
  let result;
  try {
    result = parseSync(file, code, { lang: langFor(file) });
  } catch (err) {
    failed++;
    console.error(`❌ ${path.relative(ROOT, file)}\n   ${err.message}`);
    continue;
  }

  const errors = (result && result.errors) || [];
  if (errors.length > 0) {
    failed++;
    console.error(`❌ ${path.relative(ROOT, file)}`);
    for (const e of errors.slice(0, 3)) {
      console.error(`   ${e.message}`);
      if (e.codeframe) console.error(e.codeframe.split('\n').slice(0, 6).join('\n'));
    }
  }
}

console.log(`\nĐã kiểm tra ${files.length} file, lỗi cú pháp: ${failed}`);
process.exit(failed > 0 ? 1 : 0);
