import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { version as pdfjsVersion } from 'pdfjs-dist/package.json';
import nextConfig from '../../../../../next.config';

const packageRoot = join(process.cwd(), 'node_modules', 'pdfjs-dist');

async function load(asset: string[], query = '') {
  const { GET } = await import('./route');
  return GET(new Request(`http://localhost/api/pdfjs/${asset.join('/')}${query}`), {
    params: Promise.resolve({ asset }),
  });
}

describe('public self-hosted PDF.js renderer assets', () => {
  it('makes only the installed-version asset URL immutable', async () => {
    const response = await load(['cmaps', 'H.bcmap'], `?v=${pdfjsVersion}`);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('public, max-age=31536000, immutable');
  });

  it.each(['', '?v=0.0.0', '?v=6.4.299-not-the-installed-version'])('revalidates an unversioned or mismatched asset URL %s', async (query) => {
    const response = await load(['cmaps', 'H.bcmap'], query);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('public, max-age=0, must-revalidate');
  });

  it('explicitly traces every supported asset family for the catch-all route', () => {
    expect(nextConfig.outputFileTracingIncludes?.['/api/pdfjs/**']).toEqual([
      './node_modules/pdfjs-dist/build/pdf.worker.min.mjs',
      './node_modules/pdfjs-dist/cmaps/*.bcmap',
      './node_modules/pdfjs-dist/standard_fonts/*.{pfb,ttf}',
      './node_modules/pdfjs-dist/wasm/*.{wasm,js}',
    ]);
  });

  it.each([
    ['cmaps', 'Adobe-Japan1-UCS2.bcmap', 'application/octet-stream'],
    ['standard_fonts', 'FoxitSerif.pfb', 'application/octet-stream'],
    ['standard_fonts', 'LiberationSans-Regular.ttf', 'font/ttf'],
    ['wasm', 'openjpeg.wasm', 'application/wasm'],
    ['wasm', 'qcms_bg.wasm', 'application/wasm'],
    ['wasm', 'jbig2.wasm', 'application/wasm'],
    ['wasm', 'quickjs-eval.wasm', 'application/wasm'],
    ['wasm', 'openjpeg_nowasm_fallback.js', 'text/javascript; charset=utf-8'],
    ['wasm', 'jbig2_nowasm_fallback.js', 'text/javascript; charset=utf-8'],
    ['wasm', 'quickjs-eval.js', 'text/javascript; charset=utf-8'],
  ])('serves %s/%s with its renderer MIME type', async (directory, filename, mime) => {
    const response = await load([directory, filename]);

    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe(mime);
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(Buffer.from(await response.arrayBuffer())).toEqual(
      await readFile(join(packageRoot, directory, filename)),
    );
  });

  it.each([
    [], ['build'], ['build', 'pdf.worker.min.mjs', 'extra'],
    ['..', 'package.json'], ['build', '../package.json'],
    ['cmaps', '..', 'build', 'pdf.worker.min.mjs'],
    ['cmaps', '..\\build\\pdf.worker.min.mjs'],
    ['cmaps', '%2e%2e%2fbuild%2fpdf.worker.min.mjs'],
    ['cmaps', '%252e%252e%252fbuild%252fpdf.worker.min.mjs'],
    ['cmaps', '/etc/passwd'], ['cmaps', 'C:\\Windows\\win.ini'],
    ['cmaps', '.hidden.bcmap'], ['cmaps', 'H..bcmap'],
    ['cmaps', 'H.bcmap\0'], ['cmaps', 'H.bcmap:secret'],
    ['cmaps', 'H.bcmap?x=1'], ['cmaps', 'H.bcmap#x'],
    ['build', 'pdf.min.mjs'], ['build', 'pdf.worker.mjs'],
    ['build', 'pdf.worker.mjs.map'], ['build', 'pdf.worker.min.mjs.map'],
    ['cmaps', 'LICENSE'], ['standard_fonts', 'LICENSE_FOXIT'],
    ['wasm', 'LICENSE_QCMS'], ['wasm', 'package.json'],
    ['cmaps', 'pdf.worker.min.mjs'], ['standard_fonts', 'qcms_bg.wasm'],
    ['types', 'index.d.ts'], ['web', 'pdf_viewer.mjs'],
    ['legacy', 'build', 'pdf.worker.min.mjs'],
    ['__proto__', 'pdf.worker.min.mjs'], ['constructor', 'qcms_bg.wasm'],
    ['wasm', 'missing.wasm'], ['cmaps', 'missing.bcmap'],
  ])('returns a sanitized uncached 404 for denied/missing asset %j', async (...asset) => {
    const response = await load(asset);

    expect(response.status).toBe(404);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(await response.json()).toEqual({ error: 'PDF.js asset not found.' });
  });

  it('serves the installed module worker unchanged in the Node runtime', async () => {
    const response = await load(['build', 'pdf.worker.min.mjs']);
    const { runtime } = await import('./route');

    expect(runtime).toBe('nodejs');
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('text/javascript; charset=utf-8');
    expect(response.headers.get('x-content-type-options')).toBe('nosniff');
    expect(Buffer.from(await response.arrayBuffer())).toEqual(
      await readFile(join(packageRoot, 'build', 'pdf.worker.min.mjs')),
    );
  }, 20000);
});
