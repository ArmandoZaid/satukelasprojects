'use client';

import { useEffect, useRef, useState } from 'react';
import type { PDFDocumentProxy, RenderTask } from 'pdfjs-dist';
import { getPdfCanvasScale } from './yearbook-reader-model';

export function PdfPageView({ document: pdf, number }: { document: PDFDocumentProxy; number: number }) {
  const [image, setImage] = useState('');
  const [text, setText] = useState('');
  const [failed, setFailed] = useState(false);
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let render: RenderTask | undefined;
    let imageUrl = '';
    const canvas = document.createElement('canvas');
    const renderPage = async () => {
      try {
        const page = await pdf.getPage(number + 1);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: getPdfCanvasScale(base.width, base.height, 630, window.devicePixelRatio || 1) });
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        render = page.render({ canvas, viewport, annotationMode: 0 });
        await render.promise;
        render = undefined;
        if (cancelled) return;
        const [content, blob] = await Promise.all([
          page.getTextContent(),
          new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', 0.94)),
        ]);
        canvas.width = canvas.height = 0;
        page.cleanup?.();
        if (cancelled) return;
        if (!blob) throw new Error('Gagal menyiapkan halaman.');
        imageUrl = URL.createObjectURL(blob);
        setImage(imageUrl);
        setText(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
      } catch {
        if (!cancelled) setFailed(true);
      } finally {
        canvas.width = canvas.height = 0;
      }
    };
    // The flipbook windows pages. IntersectionObserver also defers hidden leaf faces.
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        void renderPage();
      }
    }, { rootMargin: '600px' });
    if (hostRef.current) observer.observe(hostRef.current);
    return () => {
      cancelled = true;
      observer.disconnect();
      render?.cancel();
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [pdf, number]);

  return (
    <div ref={hostRef} className="flex h-full w-full items-center justify-center overflow-hidden bg-white text-black">
      {image ? (
        <>
          {/* Blob images retain the rendered pixels when the flip engine clones a leaf. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image} alt={`Halaman PDF ${number + 1}`} draggable={false} className="h-full w-full object-contain" />
          {text && <span className="sr-only">{text}</span>}
        </>
      ) : <p role={failed ? 'alert' : 'status'} className="p-5 text-center text-sm font-bold">{failed ? 'Halaman gagal ditampilkan. Muat ulang reader untuk mencoba lagi.' : `Menyiapkan halaman ${number + 1}…`}</p>}
    </div>
  );
}
