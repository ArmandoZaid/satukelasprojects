import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_SEED_PRICES = [
  250000,
  7500000,
  4500000,
  5500000,
  3500000,
  500000,
  2500000,
  150000,
];

function loadSeedPrices(rootDir, overrideSeedPrices) {
  if (Array.isArray(overrideSeedPrices)) {
    return [...new Set(overrideSeedPrices.filter((value) => Number.isFinite(value) && value > 0))];
  }

  const seedFile = join(rootDir, 'src', 'lib', 'data', 'services-seed.ts');
  if (existsSync(seedFile)) {
    const content = readFileSync(seedFile, 'utf8');
    const extracted = [];
    const defaultMatch = content.match(/DEFAULT_SERVICE_STARTING_PRICE\s*=\s*([0-9_]+)/);
    if (defaultMatch) {
      const value = Number(defaultMatch[1].replace(/_/g, ''));
      if (Number.isFinite(value) && value > 0) extracted.push(value);
    }
    const mapMatch = content.match(/SERVICE_SEED_PRICES[^=]*=\s*\{([\s\S]*?)\};/);
    if (mapMatch) {
      const entryRegex = /:\s*([0-9_]+)/g;
      let match;
      while ((match = entryRegex.exec(mapMatch[1])) !== null) {
        const value = Number(match[1].replace(/_/g, ''));
        if (Number.isFinite(value) && value > 0) extracted.push(value);
      }
    }
    if (extracted.length > 0) {
      return [...new Set(extracted)];
    }
  }

  return [...new Set(DEFAULT_SEED_PRICES)];
}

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

function isAdminServerArtifact(serverAppDir, filePath) {
  const rel = relative(serverAppDir, filePath).split(sep).join('/');
  return (
    rel === 'admin.html' ||
    rel === 'admin.rsc' ||
    rel.startsWith('admin/') ||
    rel.startsWith('api/admin/')
  );
}

function isAdminRouteKey(routeKey) {
  return (
    routeKey === '/admin' ||
    routeKey.startsWith('/admin/') ||
    routeKey === '/api/admin' ||
    routeKey.startsWith('/api/admin/')
  );
}

function isPathInside(parentDir, targetPath) {
  const rel = relative(resolve(parentDir), resolve(targetPath));
  return rel !== '' && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel);
}

export function normalizeStaticChunkPath(nextDir, rawRef) {
  if (typeof rawRef !== 'string' || rawRef.includes('\\')) return null;
  const cleaned = rawRef.replace(/^\/_next\//, '').replace(/^\/+/, '');
  const segments = cleaned.split('/');
  if (segments[0] !== 'static' || segments.some((seg) => seg === '' || seg === '.' || seg === '..')) {
    return null;
  }
  const staticDir = resolve(nextDir, 'static');
  const resolved = resolve(nextDir, ...segments);
  return isPathInside(staticDir, resolved) ? resolved : null;
}

export function extractStaticChunkRefs(content, nextDir, staticDir) {
  const resolvedStaticDir = resolve(staticDir);
  const refs = [];
  const staticPathRegex = /(?:\/_next\/)?(static\/[^\s"'`\\)]+?\.js)\b/g;
  let match;
  while ((match = staticPathRegex.exec(content)) !== null) {
    const full = normalizeStaticChunkPath(nextDir, match[1]);
    if (full && isPathInside(resolvedStaticDir, full)) refs.push(full);
  }

  const chunksSubpathRegex = /["'`](chunks\/[A-Za-z0-9_.\-/]+?\.js)["'`]/g;
  while ((match = chunksSubpathRegex.exec(content)) !== null) {
    const segments = match[1].split('/');
    if (segments.some((seg) => seg === '' || seg === '.' || seg === '..')) continue;
    const full = resolve(resolvedStaticDir, ...segments);
    if (isPathInside(resolvedStaticDir, full)) {
      refs.push(full);
    }
  }

  const relativeChunkRegex = /["'`](?:\.\/)?([A-Za-z0-9_.-]+?\.js)["'`]/g;
  while ((match = relativeChunkRegex.exec(content)) !== null) {
    if (match[1] === '..' || match[1].includes('/') || match[1].includes('\\')) continue;
    const candidate = resolve(resolvedStaticDir, 'chunks', match[1]);
    if (isPathInside(resolvedStaticDir, candidate) && existsSync(candidate)) {
      refs.push(candidate);
    }
  }

  return refs;
}

export function resolveTransitiveChunks(initialFiles, nextDir, staticDir) {
  const resolvedStaticDir = resolve(staticDir);
  const visited = new Set();
  const queue = [...initialFiles];

  while (queue.length > 0) {
    const current = resolve(queue.pop());
    if (visited.has(current)) continue;
    if (!isPathInside(resolvedStaticDir, current) || !existsSync(current)) continue;
    visited.add(current);

    const content = readFileSync(current, 'utf8');
    for (const ref of extractStaticChunkRefs(content, nextDir, resolvedStaticDir)) {
      if (!visited.has(ref) && isPathInside(resolvedStaticDir, ref) && existsSync(ref)) {
        queue.push(ref);
      }
    }
  }

  return visited;
}

function collectManifestRoutes(buildManifestPath, nextDir) {
  const publicRefs = [];
  const adminRefs = [];
  if (!existsSync(buildManifestPath)) {
    return { publicRefs, adminRefs };
  }

  try {
    const manifest = JSON.parse(readFileSync(buildManifestPath, 'utf8'));
    for (const key of ['polyfillFiles', 'rootMainFiles', 'lowPriorityFiles']) {
      const list = manifest?.[key];
      if (Array.isArray(list)) {
        for (const item of list) {
          if (typeof item === 'string' && item.endsWith('.js')) {
            const full = normalizeStaticChunkPath(nextDir, item);
            if (full) publicRefs.push(full);
          }
        }
      }
    }

    if (manifest?.pages && typeof manifest.pages === 'object') {
      for (const [route, files] of Object.entries(manifest.pages)) {
        if (!Array.isArray(files)) continue;
        const target = isAdminRouteKey(route) ? adminRefs : publicRefs;
        for (const item of files) {
          if (typeof item === 'string' && item.endsWith('.js')) {
            const full = normalizeStaticChunkPath(nextDir, item);
            if (full) target.push(full);
          }
        }
      }
    }

    if (
      manifest?.pagesChunkGroupBootstrapParams &&
      typeof manifest.pagesChunkGroupBootstrapParams === 'object'
    ) {
      for (const [route, entry] of Object.entries(manifest.pagesChunkGroupBootstrapParams)) {
        const files = entry?.otherChunks;
        if (!Array.isArray(files)) continue;
        const target = isAdminRouteKey(route) ? adminRefs : publicRefs;
        for (const item of files) {
          if (typeof item === 'string' && item.endsWith('.js')) {
            const full = normalizeStaticChunkPath(nextDir, item);
            if (full) target.push(full);
          }
        }
      }
    }
  } catch {
    // Abaikan jika manifest tidak valid JSON; sumber lain tetap dipindai.
  }

  return { publicRefs, adminRefs };
}

function parseNumericLiteral(raw) {
  const cleaned = raw.replace(/_/g, '');

  if (/^0[xXoObB]/.test(cleaned)) {
    if (cleaned.endsWith('n')) {
      try {
        const value = Number(BigInt(cleaned.slice(0, -1)));
        return Number.isFinite(value) ? value : Number.NaN;
      } catch {
        return Number.NaN;
      }
    }
    const value = Number(cleaned);
    return Number.isFinite(value) ? value : Number.NaN;
  }

  if (cleaned.endsWith('n')) {
    if (cleaned.includes('.') || /[eE]/.test(cleaned)) {
      return Number.NaN;
    }
    try {
      const value = Number(BigInt(cleaned.slice(0, -1)));
      return Number.isFinite(value) ? value : Number.NaN;
    } catch {
      return Number.NaN;
    }
  }

  const value = Number(cleaned);
  return Number.isFinite(value) ? value : Number.NaN;
}

export function findViolationsInContent(content, checkStartingPriceKey, seedPrices = DEFAULT_SEED_PRICES) {
  const hits = new Set();
  if (checkStartingPriceKey && /starting_price/.test(content)) {
    hits.add('starting_price');
  }

  const targetSet = new Set(seedPrices.filter((value) => Number.isFinite(value) && value > 0));
  if (targetSet.size === 0) {
    return [...hits];
  }

  // 1. Bandingkan literal numerik JS/JSON/CSS secara semantik:
  //    desimal, underscore separator (1_500_000), notasi ilmiah (1.5e6, .15e6, 25e4),
  //    hex/bin/octal, dan BigInt.
  const numericLiteralRegex =
    /(?<![A-Za-z0-9_.$])(?:0[xX][0-9a-fA-F][0-9a-fA-F_]*|0[bB][01][01_]*|0[oO][0-7][0-7_]*|(?:\d[\d_]*(?:\.[\d_]*)?|\.\d[\d_]*)(?:[eE][+-]?\d[\d_]*)?)n?(?![A-Za-z0-9_$])/g;
  let match;
  while ((match = numericLiteralRegex.exec(content)) !== null) {
    const numericValue = parseNumericLiteral(match[0]);
    if (targetSet.has(numericValue)) {
      hits.add(String(numericValue));
    }
  }

  // 2. Bandingkan harga terformat dengan pemisah ribuan titik atau koma (mis. 1.500.000 / 1,500,000).
  const dotFormattedRegex = /(?<![.\dA-Za-z_])\d{1,3}(?:\.\d{3})+(?![.\dA-Za-z_])/g;
  while ((match = dotFormattedRegex.exec(content)) !== null) {
    const numericValue = Number(match[0].replace(/\./g, ''));
    if (targetSet.has(numericValue)) {
      hits.add(String(numericValue));
    }
  }

  const commaFormattedRegex = /(?<![,\dA-Za-z_])\d{1,3}(?:,\d{3})+(?![,\dA-Za-z_])/g;
  while ((match = commaFormattedRegex.exec(content)) !== null) {
    const numericValue = Number(match[0].replace(/,/g, ''));
    if (targetSet.has(numericValue)) {
      hits.add(String(numericValue));
    }
  }

  return [...hits];
}

export function verifyNoPublicPriceLeak(options = {}) {
  const rootDir = resolve(options.rootDir ?? process.cwd());
  const nextDir = join(rootDir, '.next');
  const staticDir = resolve(join(nextDir, 'static'));
  const serverAppDir = join(nextDir, 'server', 'app');

  if (!existsSync(staticDir) || !existsSync(serverAppDir)) {
    return {
      ok: false,
      missingBuild: true,
      violations: [],
      scannedServerFiles: 0,
      scannedStaticFiles: 0,
    };
  }

  const seedPrices = loadSeedPrices(rootDir, options.seedPrices);
  const violations = [];

  const { publicRefs, adminRefs } = collectManifestRoutes(join(nextDir, 'build-manifest.json'), nextDir);
  const publicSeedRefs = [...publicRefs];
  const adminSeedRefs = [...adminRefs];

  const allServerAppFiles = walkFiles(serverAppDir);
  const serverAppHtmlOrRsc = allServerAppFiles.filter(
    (file) => (file.endsWith('.html') || file.endsWith('.rsc')) && !isAdminServerArtifact(serverAppDir, file),
  );

  for (const file of allServerAppFiles) {
    const isAdmin = isAdminServerArtifact(serverAppDir, file);
    const isHtmlOrRsc = file.endsWith('.html') || file.endsWith('.rsc');
    const isManifest =
      file.endsWith('_client-reference-manifest.js') ||
      file.endsWith('build-manifest.json') ||
      file.endsWith('react-loadable-manifest.json');

    if (!isHtmlOrRsc && !isManifest) continue;

    const content = readFileSync(file, 'utf8');
    const refs = extractStaticChunkRefs(content, nextDir, staticDir);
    if (isAdmin) {
      adminSeedRefs.push(...refs);
    } else {
      publicSeedRefs.push(...refs);
    }

    if (isHtmlOrRsc && !isAdmin) {
      const hits = findViolationsInContent(content, true, seedPrices);
      if (hits.length > 0) {
        violations.push({
          file: relative(rootDir, file),
          kind: 'public-html-or-rsc',
          hits,
        });
      }
    }
  }

  // Ikuti dependensi chunk secara transitif melalui graf chunk Next.js (.next/static).
  const publicReferencedChunks = resolveTransitiveChunks(publicSeedRefs, nextDir, staticDir);
  const adminReferencedChunks = resolveTransitiveChunks(adminSeedRefs, nextDir, staticDir);

  // Periksa semua chunk di .next/static:
  // - nilai harga seed dilarang di semua chunk;
  // - key `starting_price` dilarang di seluruh chunk publik (termasuk chunk lazy transitif)
  //   serta semua chunk non-admin.
  const staticFiles = walkFiles(staticDir).filter((file) => file.endsWith('.js') || file.endsWith('.css'));
  for (const rawFile of staticFiles) {
    const file = resolve(rawFile);
    const content = readFileSync(file, 'utf8');
    const isAdminOnlyChunk = adminReferencedChunks.has(file) && !publicReferencedChunks.has(file);
    const isPublicChunk = publicReferencedChunks.has(file) || (file.endsWith('.js') && !isAdminOnlyChunk);

    const hits = findViolationsInContent(content, isPublicChunk, seedPrices);
    if (hits.length > 0) {
      violations.push({
        file: relative(rootDir, file),
        kind: isPublicChunk ? 'public-static-chunk' : 'static-chunk',
        hits,
      });
    }
  }

  return {
    ok: violations.length === 0,
    missingBuild: false,
    violations,
    scannedServerFiles: serverAppHtmlOrRsc.length,
    scannedStaticFiles: staticFiles.length,
  };
}

const isCliEntry = Boolean(process.argv[1]) && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isCliEntry) {
  const result = verifyNoPublicPriceLeak();
  if (result.missingBuild) {
    console.error('Build Next.js (.next/static dan .next/server/app) tidak ditemukan. Jalankan `npm run build` terlebih dahulu.');
    process.exit(1);
  }
  if (!result.ok) {
    console.error('GAGAL: Ditemukan kebocoran harga seed atau field starting_price pada hasil build:');
    for (const v of result.violations) {
      console.error(` - [${v.kind}] ${v.file}: ${v.hits.join(', ')}`);
    }
    process.exit(1);
  }
  console.log(
    `OK: ${result.scannedServerFiles} file HTML/RSC publik dan ${result.scannedStaticFiles} file .next/static bersih dari harga seed & kebocoran starting_price.`,
  );
}
