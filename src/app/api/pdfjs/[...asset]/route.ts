import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { version as pdfjsVersion } from 'pdfjs-dist/package.json';

export const runtime = 'nodejs';

type AssetContext = { params: Promise<{ asset: string[] }> };

const allowedExtensions = new Map([
  ['cmaps', ['.bcmap']],
  ['standard_fonts', ['.pfb', '.ttf']],
  ['wasm', ['.wasm', '.js']],
]);
const contentTypes = new Map([
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.wasm', 'application/wasm'],
  ['.ttf', 'font/ttf'],
  ['.pfb', 'application/octet-stream'],
  ['.bcmap', 'application/octet-stream'],
]);

function notFound() {
  return Response.json({ error: 'PDF.js asset not found.' }, {
    status: 404,
    headers: {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export async function GET(request: Request, { params }: AssetContext) {
  const { asset } = await params;
  if (asset.length !== 2) return notFound();

  const [directory, filename] = asset;
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(filename) || filename.includes('..')) {
    return notFound();
  }

  const extension = extname(filename);
  const allowed = directory === 'build'
    ? filename === 'pdf.worker.min.mjs'
    : allowedExtensions.get(directory)?.includes(extension);
  if (!allowed) return notFound();

  try {
    const bytes = await readFile(join(process.cwd(), 'node_modules', 'pdfjs-dist', directory, filename));
    return new Response(new Uint8Array(bytes), {
      headers: {
        'Content-Type': contentTypes.get(extension)!,
        'Cache-Control': new URL(request.url).searchParams.get('v') === pdfjsVersion
          ? 'public, max-age=31536000, immutable'
          : 'public, max-age=0, must-revalidate',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return notFound();
  }
}
