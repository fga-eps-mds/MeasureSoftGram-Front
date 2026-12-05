#!/usr/bin/env node
/**
 * Junta os vídeos dos E2E num vídeo corrido por US, na ordem dos CAs, para a aba Comportamento funcional da DOC.
 *
 * Lê o relatório JSON de um run com E2E_VIDEO=1, agrupa os testes pela tag `@USxx.yy-CAn` (a mesma do
 * e2e-acceptance-comment.mjs) e grava, na pasta de saída, um USxx.yy.mp4 por US e o manifest.json com o início de cada
 * CA no vídeo, o resultado de cada teste e o link da issue (e2e/acceptance-issues.json). Precisa do ffmpeg e do ffprobe no PATH.
 *
 * Uso: node scripts/e2e-videos.mjs [e2e-results.json] [--out pasta] [--all]
 * --all inclui também os bugs (@BUG) e as US de semestres anteriores (@LEG).
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const ALL = args.includes('--all');
const OUT = resolve(option('--out') ?? 'e2e-videos');
const RESULTS = args.find((arg, i) => !arg.startsWith('--') && args[i - 1] !== '--out') ?? 'e2e-results.json';
const TAG = ALL ? /@((?:US|BUG|LEG)\d+\.\d+)-CA(\d+)\s*(.*)/ : /@(US\d+\.\d+)-CA(\d+)\s*(.*)/;
const ISSUES = JSON.parse(readFileSync(new URL('../e2e/acceptance-issues.json', import.meta.url), 'utf8'));
const STATUS = { expected: 'passou', flaky: 'instável', unexpected: 'falhou', skipped: 'pulado' };

/** Um item por teste com vídeo: a US, o CA e o título do describe da tag, o título do teste e o vídeo do último run. */
function collect(suite, titles = [], out = []) {
  const path = suite.title ? [...titles, suite.title] : titles;
  for (const spec of suite.specs ?? []) {
    const tag = [...path, spec.title].map((title) => title.match(TAG)).find(Boolean);
    if (!tag) continue;
    for (const test of spec.tests) {
      const result = test.results.at(-1);
      const video = result?.attachments.find((attachment) => attachment.name === 'video')?.path;
      if (!video || !existsSync(video)) continue;
      // o describe da tag fica fora; o que sobra do caminho (ex.: "GitLab") ajuda a ler o teste
      const inner = path.slice(path.findIndex((title) => TAG.test(title)) + 1).filter((title) => !TAG.test(title));
      out.push({
        us: tag[1],
        ca: Number(tag[2]),
        criterio: tag[3].trim(),
        teste: [...inner, spec.title].join(' › '),
        status: STATUS[test.status] ?? test.status,
        video
      });
    }
  }
  for (const child of suite.suites ?? []) collect(child, path, out);
  return out;
}

const duration = (file) =>
  Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString());

const report = JSON.parse(readFileSync(RESULTS, 'utf8'));
const tests = report.suites.flatMap((suite) => collect(suite));
if (!tests.length) {
  console.error(`Nenhum vídeo em ${RESULTS}: rode os E2E com E2E_VIDEO=1.`);
  process.exit(1);
}

// Map.groupBy só existe a partir do Node 21, e o CI dos E2E roda no 20
const byUs = new Map();
for (const test of tests) byUs.set(test.us, [...(byUs.get(test.us) ?? []), test]);
const order = (a, b) => a.localeCompare(b, 'en', { numeric: true });
mkdirSync(OUT, { recursive: true });
const tmp = mkdtempSync(join(tmpdir(), 'e2e-videos-'));
const manifest = { geradoEm: new Date().toISOString(), us: [] };

for (const us of [...byUs.keys()].sort(order)) {
  const items = byUs.get(us).sort((a, b) => a.ca - b.ca);
  // a lista do concat do ffmpeg resolve os caminhos a partir dela mesma: absolutos evitam surpresa
  const list = join(tmp, `${us}.txt`);
  writeFileSync(list, items.map((item) => `file '${resolve(item.video).replaceAll("'", "'\\''")}'`).join('\n'));
  const file = `${us}.mp4`;
  // os webm do Playwright têm o mesmo tamanho; reencodar em H.264 deixa o vídeo tocável em qualquer navegador
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', list,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    join(OUT, file)]);

  let start = 0;
  const criterios = [];
  for (const item of items) {
    let criterio = criterios.find((c) => c.ca === item.ca);
    if (!criterio) criterios.push((criterio = { ca: item.ca, titulo: item.criterio, inicio: Math.floor(start), testes: [] }));
    criterio.testes.push({ titulo: item.teste, status: item.status, inicio: Math.floor(start) });
    start += duration(item.video);
  }
  const issue = ISSUES.issues[us] && `https://github.com/${ISSUES.repository}/issues/${ISSUES.issues[us]}`;
  manifest.us.push({ id: us, issue, video: file, duracao: Math.round(start), criterios });
  console.log(`${file}: ${criterios.length} CA(s), ${items.length} teste(s), ${Math.round(start)} s`);
}

writeFileSync(join(OUT, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
rmSync(tmp, { recursive: true, force: true });
console.log(`manifest.json com ${manifest.us.length} US em ${OUT}`);
