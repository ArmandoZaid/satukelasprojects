export interface YearbookPdf {
  url: string;
  filename: string;
  originalName: string;
  pageCount: number;
  size: number;
}

export const MAX_YEARBOOK_PDF_BYTES = 50 * 1024 * 1024;
export const MAX_YEARBOOK_PDF_PAGES = 1000;
export const MAX_YEARBOOK_PDF_REQUEST_BYTES = MAX_YEARBOOK_PDF_BYTES + 64 * 1024;
