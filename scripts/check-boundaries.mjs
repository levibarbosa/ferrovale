#!/usr/bin/env node
/**
 * Verifica as regras de fronteira entre camadas (ver AGENTS.md):
 *
 *   contracts (0) ← core, data (1) ← simulation (2) ← presentation, ui (3)
 *
 * Um módulo só importa de camadas iguais ou inferiores. Exceções legadas conhecidas ficam em
 * scripts/boundary-baseline.json; o script falha se surgir uma violação NOVA (e avisa quando
 * uma do baseline some, para você removê-la de lá).
 *
 * Uso: npm run check:boundaries [-- --update-baseline]
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'src');
const BASELINE = path.join(ROOT, 'scripts', 'boundary-baseline.json');
const RANK = { contracts: 0, core: 1, data: 1, simulation: 2, presentation: 3, ui: 3 };

const layerOf = (file) => path.relative(SRC, file).split(path.sep)[0];
const files = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.ts')) files.push(p);
  }
})(SRC);

const violations = [];
for (const file of files) {
  const from = layerOf(file);
  if (!(from in RANK)) continue; // main.ts, main.boot.ts, debug.ts: composition root
  const src = fs.readFileSync(file, 'utf8');
  for (const m of src.matchAll(/^import\s+(type\s+)?[^'"]*?from\s+'(\.[^']+)'/gm)) {
    const target = path.resolve(path.dirname(file), m[2]);
    const to = layerOf(target + '.ts');
    if (!(to in RANK)) continue;
    const bad = RANK[to] > RANK[from] || (from === 'data' && to !== 'contracts' && to !== 'data') || (from === 'core' && to !== 'contracts' && to !== 'core');
    if (bad) {
      const names = (src.slice(m.index).match(/\{([^}]*)\}/) || ['', '*'])[1].replace(/\s+/g, ' ').trim();
      violations.push(`${path.relative(SRC, file)} -> ${path.relative(SRC, target)} {${names}}`);
    }
  }
}

if (process.argv.includes('--update-baseline')) {
  fs.writeFileSync(BASELINE, JSON.stringify(violations.sort(), null, 2) + '\n');
  console.log(`baseline atualizado: ${violations.length} exceções legadas`);
  process.exit(0);
}

// compara pelo par de módulos (os nomes importados são informativos)
const pair = (v) => v.replace(/ \{.*\}$/, '');
const baseline = new Set((fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : []).map(pair));
const current = new Set(violations.map(pair));
const fresh = violations.filter((v) => !baseline.has(pair(v)));
const gone = [...baseline].filter((v) => !current.has(v));
if (gone.length) console.log(`✔ ${gone.length} exceção(ões) do baseline já resolvida(s) — rode com --update-baseline:\n  ` + gone.join('\n  '));
if (fresh.length) {
  console.error(`✖ ${fresh.length} nova(s) violação(ões) de camada:\n  ` + fresh.join('\n  '));
  process.exit(1);
}
console.log(`✔ fronteiras ok (${violations.length} exceções legadas no baseline)`);
