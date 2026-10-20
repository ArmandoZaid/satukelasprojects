import type { PDFDocumentLoadingTask } from 'pdfjs-dist';

export async function openYearbookPdf(url: string): Promise<PDFDocumentLoadingTask> {
  if (!/^\/api\/yearbooks\/[A-Za-z0-9_-]+\/pdf\/[A-Za-z0-9_-]+\.pdf$/.test(url)) {
    throw new Error('Sumber PDF tidak valid.');
  }
  const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
  GlobalWorkerOptions.workerSrc = '/api/pdfjs/build/pdf.worker.min.mjs';
  return getDocument({
    url, withCredentials: true,
    // The private proxy deliberately sends a complete, non-cacheable response.
    disableRange: true, disableStream: true,
    enableXfa: false,
    cMapUrl: '/api/pdfjs/cmaps/', cMapPacked: true,
    standardFontDataUrl: '/api/pdfjs/standard_fonts/',
    wasmUrl: '/api/pdfjs/wasm/',
  });
}
