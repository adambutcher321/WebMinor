import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { expect, it } from 'vitest';

const src = join(process.cwd(), 'src');
const files = readdirSync(src, { recursive: true, encoding: 'utf8' })
  .filter((file) => /\.tsx?$/.test(file) && !file.endsWith('no-google-fonts.test.ts'))
  .map((file) => ({ file, code: readFileSync(join(src, file), 'utf8') }));

// next/font/google fetches from Google on every build, and Google sometimes
// answers with addresses Next cannot parse, which fails the deploy
// (vercel/next.js#99114). Fonts live in this folder instead: see README.md.
it('loads no font from next/font/google', () => {
  const offenders = files.filter(({ code }) => /from\s+['"]next\/font\/google['"]/.test(code));
  expect(offenders.map(({ file }) => file)).toEqual([]);
});

// next/font/local names the font family after the const it is assigned to, so
// two different fonts sharing a const name overwrite each other on the page.
it('gives each local font its own const name', () => {
  const filesByName = new Map<string, Set<string>>();
  for (const { code } of files) {
    for (const [, name, config] of code.matchAll(/const (\w+) = localFont\(\{([\s\S]*?)\n\}\);/g)) {
      const families = filesByName.get(name) ?? new Set<string>();
      for (const [, path] of config.matchAll(/['"]([^'"]+\.(?:woff2|otf|ttf))['"]/g)) {
        families.add(basename(path).replace(/(-Italic|-\d+)?\.\w+$/, ''));
      }
      filesByName.set(name, families);
    }
  }
  expect(filesByName.size).toBeGreaterThan(10);
  const clashes = [...filesByName].filter(([, families]) => families.size > 1);
  expect(clashes.map(([name, families]) => `${name}: ${[...families].join(', ')}`)).toEqual([]);
});
