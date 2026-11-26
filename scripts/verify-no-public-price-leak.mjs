import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const rootDir = process.cwd();
const nextDir = join(rootDir, '.next');
const staticDir = join(nextDir, 'static');
const serverAppDir = join(nextDir, 'server', 'app');

const SEED_PRICES = [
  { label: '250000', patterns: [/\b250000\b/, /\b25e4\b/i, /\b250\.000\b/, /\b250,000\b/] },
  { label: '7500000', patterns: [/\b7500000\b/, /\b75e5\b/i, /\b7\.500\.000\b/, /\b7,500,000\b/] },
  { label: '4500000', patterns: [/\b4500000\b/, /\b45e5\b/i, /\b4\.500\.000\b/, /\b4,500,000\b/] },
  { label: '5500000', patterns: [/\b5500000\b/, /\b55e5\b/i, /\b5\.500\.000\b/, /\b5,500,000\b/] },
  { label: '3500000', patterns: [/\b3500000\b/, /\b35e5\b/i, /\b3\.500\.000\b/, /\b3,500,000\b/] },
  { label: '500000', patterns: [/\b500000\b/, /\b5e5\b/i, /\b500\.000\b/, /\b500,000\b/] },
  { label: '2500000', patterns: [/\b2500000\b/, /\b25e5\b/i, /\b2\.500\.000\b/, /\b2,500,000\b/] },
  { label: '150000', patterns: [/\b150000\b/, /\b15e4\b/i, /\b150\.000\b/, /\b150,000\b/] },
];

function walkFiles(dir) {
  if (!existsSync(dir)) return [];
  const results = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (st.isFile()) {
      results.push(full);
    }
  }
  return results;
}

function isAdminServerArtifact(filePath) {
  const rel = relative(serverAppDir, filePath).split(sep).join('/');
  return rel === 'admin.html' || rel === 'admin.rsc' || rel.startsWith('admin/');
}

function findViolationsInContent(content, checkStartingPriceKey) {
  const hits = [];
  if (checkStartingPriceKey && /starting_price/.test(content)) {
    hits.push('starting_price');
  }
  for (const price of SEED_PRICES) {
    if (price.patterns.some((pattern) => pattern.test(content))) {
      hits.push(price.label);
    }
  }
  return hits;
}

if (!existsSync(staticDir) || !existsSync(serverAppDir)) {
  console.error('Build Next.js (.next/static dan .next/server/app) tidak ditemukan. Jalankan `npm run build` terlebih dahulu.');
  process.exit(1);
}

const violations = [];

// 1. Periksa semua HTML dan RSC payload publik di .next/server/app
const serverAppFiles = walkFiles(serverAppDir).filter(
  (file) => (file.endsWith('.html') || file.endsWith('.rsc')) && !isAdminServerArtifact(file),
);

const publicReferencedChunks = new Set();
const chunkRefRegex = /\/_next\/static\/([^\s"'\\)]+?\.js)\b/g;

for (const file of serverAppFiles) {
  const content = readFileSync(file, 'utf8');
  let match;
  while ((match = chunkRefRegex.exec(content)) !== null) {
    publicReferencedChunks.add(join(staticDir, ...match[1].split('/')));
  }
  const hits = findViolationsInContent(content, true);
  if (hits.length > 0) {
    violations.push({
      file: relative(rootDir, file),
      kind: 'public-html-or-rsc',
      hits,
    });
  }
}

// 2. Periksa semua chunk di .next/static (nilai harga seed dilarang di semua chunk;
//    key `starting_price` juga dilarang di seluruh chunk yang direferensikan halaman publik).
const staticFiles = walkFiles(staticDir).filter((file) => file.endsWith('.js') || file.endsWith('.css'));
for (const file of staticFiles) {
  const content = readFileSync(file, 'utf8');
  const isPublicChunk = publicReferencedChunks.has(file);
  const hits = findViolationsInContent(content, isPublicChunk);
  if (hits.length > 0) {
    violations.push({
      file: relative(rootDir, file),
      kind: isPublicChunk ? 'public-static-chunk' : 'static-chunk',
      hits,
    });
  }
}

if (violations.length > 0) {
  console.error('GAGAL: Ditemukan kebocoran harga seed atau field starting_price pada hasil build:');
  for (const v of violations) {
    console.error(` - [${v.kind}] ${v.file}: ${v.hits.join(', ')}`);
  }
  process.exit(1);
}

console.log(
  `OK: ${serverAppFiles.length} file HTML/RSC publik dan ${staticFiles.length} file .next/static bersih dari harga seed & kebocoran starting_price.`,
);
