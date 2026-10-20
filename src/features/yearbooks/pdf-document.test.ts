import { beforeEach, describe, expect, it, vi } from 'vitest';
import { openYearbookPdf } from './pdf-document';
const mocks = vi.hoisted(() => ({ getDocument: vi.fn(), worker: { workerSrc: '' } }));
vi.mock('pdfjs-dist', () => ({ GlobalWorkerOptions: mocks.worker, getDocument: mocks.getDocument }));

beforeEach(() => { mocks.getDocument.mockReset(); mocks.worker.workerSrc = ''; });
describe('private PDF document loader', () => {
  it('uses self-hosted worker assets and cookie-bound private proxy only', async () => {
    const task = { promise: Promise.resolve({ numPages: 2 }), destroy: vi.fn() };
    mocks.getDocument.mockReturnValue(task);
    expect(await openYearbookPdf('/api/yearbooks/yb-test/pdf/book.pdf')).toBe(task);
    expect(mocks.worker.workerSrc).toBe('/api/pdfjs/build/pdf.worker.min.mjs');
    expect(mocks.getDocument).toHaveBeenCalledWith(expect.objectContaining({
      url: '/api/yearbooks/yb-test/pdf/book.pdf', withCredentials: true,
      disableRange: true, disableStream: true, enableXfa: false,
      cMapUrl: '/api/pdfjs/cmaps/', standardFontDataUrl: '/api/pdfjs/standard_fonts/', wasmUrl: '/api/pdfjs/wasm/',
    }));
  });
  it.each(['https://example.com/a.pdf', '//evil.test/a.pdf', '/public.pdf', '/api/yearbooks/a/pdf/../x.pdf'])('rejects non-proxy PDF source %s', async (url) => {
    await expect(openYearbookPdf(url)).rejects.toThrow();
    expect(mocks.getDocument).not.toHaveBeenCalled();
  });
});
