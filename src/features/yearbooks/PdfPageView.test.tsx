import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createCanvas } from '@napi-rs/canvas';
import { renderToStaticMarkup } from 'react-dom/server';
import { PdfPageView } from './PdfPageView';
import type { PDFDocumentProxy } from 'pdfjs-dist';

interface MockNode {
  nodeType: number;
  nodeName: string;
  textContent?: string;
  nodeValue?: string;
  ownerDocument?: MockDocument;
  parentNode?: MockElement | null;
}

interface MockElement extends MockNode {
  tagName: string;
  childNodes: MockNode[];
  attributes: Record<string, string>;
  style: Record<string, string>;
  setAttribute: (k: string, v: unknown) => void;
  removeAttribute: (k: string) => void;
  getAttribute: (k: string) => string | null;
  addEventListener: () => void;
  removeEventListener: () => void;
  appendChild: <T extends MockNode>(c: T) => T;
  removeChild: <T extends MockNode>(c: T) => T;
  insertBefore: <T extends MockNode>(c: T, ref: MockNode | null) => T;
  getContext?: (type: string) => ReturnType<ReturnType<typeof createCanvas>['getContext']>;
  toBlob?: (callback: (blob: Blob | null) => void, mimeType?: string, quality?: number) => void;
  forceToBlobNull?: () => void;
  width?: number;
  height?: number;
}

interface MockDocument {
  nodeType: number;
  nodeName: string;
  defaultView: typeof globalThis;
  documentElement: MockElement;
  createElement: (tag: string) => MockElement;
  createElementNS: (ns: string, tag: string) => MockElement;
  createTextNode: (text: string) => MockNode;
  createComment: (text: string) => MockNode;
  addEventListener: () => void;
  removeEventListener: () => void;
}

// Minimal DOM implementation for React 19 client rendering in Node test environment
function setupDOM() {
  const createdCanvases: MockElement[] = [];
  const activeBlobUrls = new Set<string>();
  let blobCounter = 0;

  function makeElement(tag: string): MockElement {
    const tagName = tag.toUpperCase();
    const attributes: Record<string, string> = {};
    const childNodes: MockNode[] = [];

    const el: MockElement = {
      nodeType: 1,
      tagName,
      nodeName: tagName,
      childNodes,
      attributes,
      style: {},
      parentNode: null,
      ownerDocument: doc,
      setAttribute: (k: string, v: unknown) => { attributes[k] = String(v); },
      removeAttribute: (k: string) => { delete attributes[k]; },
      getAttribute: (k: string) => attributes[k] ?? null,
      addEventListener: () => {},
      removeEventListener: () => {},
      appendChild: <T extends MockNode>(c: T) => {
        childNodes.push(c);
        c.parentNode = el;
        return c;
      },
      removeChild: <T extends MockNode>(c: T) => {
        const idx = childNodes.indexOf(c);
        if (idx >= 0) childNodes.splice(idx, 1);
        c.parentNode = null;
        return c;
      },
      insertBefore: <T extends MockNode>(c: T, ref: MockNode | null) => {
        const idx = ref ? childNodes.indexOf(ref) : -1;
        if (idx >= 0) childNodes.splice(idx, 0, c);
        else childNodes.push(c);
        c.parentNode = el;
        return c;
      },
    };

    if (tag.toLowerCase() === 'canvas') {
      const realCanvas = createCanvas(100, 100);
      let customWidth = 0;
      let customHeight = 0;
      let toBlobNull = false;

      el.getContext = (type: string) => realCanvas.getContext(type as '2d');
      Object.defineProperty(el, 'width', {
        get: () => customWidth,
        set: (val: number) => {
          customWidth = val;
          if (val > 0) realCanvas.width = val;
        },
      });
      Object.defineProperty(el, 'height', {
        get: () => customHeight,
        set: (val: number) => {
          customHeight = val;
          if (val > 0) realCanvas.height = val;
        },
      });
      el.toBlob = (callback: (blob: Blob | null) => void, mimeType?: string) => {
        if (toBlobNull) {
          queueMicrotask(() => callback(null));
          return;
        }
        // Use Node.js Blob for fast and deterministic unit testing
        queueMicrotask(() => {
          callback(new Blob(['webp-image-data'], { type: mimeType || 'image/webp' }));
        });
      };
      el.forceToBlobNull = () => { toBlobNull = true; };
      createdCanvases.push(el);
    }

    return el;
  }

  const doc: MockDocument = {
    nodeType: 9,
    nodeName: '#document',
    defaultView: globalThis,
    documentElement: null as unknown as MockElement,
    createElement: (tag: string) => makeElement(tag),
    createElementNS: (_ns: string, tag: string) => makeElement(tag),
    createTextNode: (text: string) => ({
      nodeType: 3,
      nodeName: '#text',
      nodeValue: text,
      textContent: text,
      ownerDocument: doc,
      parentNode: null,
    }),
    createComment: (text: string) => ({
      nodeType: 8,
      nodeName: '#comment',
      nodeValue: text,
      ownerDocument: doc,
      parentNode: null,
    }),
    addEventListener: () => {},
    removeEventListener: () => {},
  };

  doc.documentElement = makeElement('html');

  const globalScope = globalThis as unknown as Record<string, unknown>;
  globalScope.document = doc;
  globalScope.window = globalThis;
  (globalThis as unknown as { devicePixelRatio: number }).devicePixelRatio = 2;
  globalScope.HTMLDivElement = class {};
  globalScope.HTMLIFrameElement = class {};
  globalScope.IS_REACT_ACT_ENVIRONMENT = true;

  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;

  URL.createObjectURL = (blob: Blob) => {
    void blob;
    const url = `blob:nodedev/page-${++blobCounter}`;
    activeBlobUrls.add(url);
    return url;
  };
  URL.revokeObjectURL = (url: string) => {
    activeBlobUrls.delete(url);
  };

  type ObserverCallback = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => void;
  let activeObservers: {
    callback: ObserverCallback;
    options?: IntersectionObserverInit;
    targets: Set<Element>;
    disconnected: boolean;
  }[] = [];

  class MockIntersectionObserver {
    callback: ObserverCallback;
    options?: IntersectionObserverInit;
    targets = new Set<Element>();
    disconnected = false;

    constructor(callback: ObserverCallback, options?: IntersectionObserverInit) {
      this.callback = callback;
      this.options = options;
      activeObservers.push(this);
    }
    observe(target: Element) {
      this.targets.add(target);
    }
    unobserve(target: Element) {
      this.targets.delete(target);
    }
    disconnect() {
      this.disconnected = true;
      this.targets.clear();
    }
  }

  (globalThis as unknown as Record<string, unknown>).IntersectionObserver = MockIntersectionObserver;

  return {
    doc,
    createdCanvases,
    activeBlobUrls,
    getActiveObservers: () => activeObservers,
    cleanup: () => {
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
      activeObservers = [];
    },
  };
}

function serializeDOM(node: MockNode | null): string {
  if (!node) return '';
  if (node.nodeType === 3) return node.textContent || '';
  if (node.nodeType === 8) return '';
  const element = node as MockElement;
  const tag = (element.tagName || '').toLowerCase();
  if (!tag) return (element.childNodes || []).map(serializeDOM).join('');
  const attrs = Object.entries(element.attributes || {})
    .map(([k, v]) => ` ${k}="${String(v)}"`)
    .join('');
  const children = element.childNodes && element.childNodes.length > 0
    ? element.childNodes.map(serializeDOM).join('')
    : (element.textContent || '');
  return `<${tag}${attrs}>${children}</${tag}>`;
}

describe('PdfPageView lifecycle and rendering', () => {
  let dom: ReturnType<typeof setupDOM>;

  beforeEach(() => {
    dom = setupDOM();
  });

  afterEach(() => {
    dom.cleanup();
  });

  it('renders static markup placeholder with 1-based page number', () => {
    const mockDoc = {} as PDFDocumentProxy;
    const markupPage1 = renderToStaticMarkup(<PdfPageView document={mockDoc} number={0} />);
    expect(markupPage1).toContain('role="status"');
    expect(markupPage1).toContain('Menyiapkan halaman 1…');
    expect(markupPage1).not.toContain('<img');

    const markupPage4 = renderToStaticMarkup(<PdfPageView document={mockDoc} number={3} />);
    expect(markupPage4).toContain('Menyiapkan halaman 4…');
  });

  it('attaches IntersectionObserver with rootMargin 600px and defers loading until intersection', async () => {
    const mockDoc = {
      getPage: vi.fn(),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
    });

    const observers = dom.getActiveObservers();
    expect(observers.length).toBe(1);
    expect(observers[0].options?.rootMargin).toBe('600px');
    expect(observers[0].targets.size).toBe(1);
    expect(mockDoc.getPage).not.toHaveBeenCalled();

    // Trigger non-intersecting entry
    await act(async () => {
      observers[0].callback(
        [{ isIntersecting: false, target: container as unknown as Element } as unknown as IntersectionObserverEntry],
        observers[0] as unknown as IntersectionObserver
      );
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    expect(mockDoc.getPage).not.toHaveBeenCalled();
    expect(observers[0].disconnected).toBe(false);

    await act(async () => {
      root.unmount();
    });
  });

  it('executes full render lifecycle: 1-based getPage, canvas scaling, WebP blob, and sr-only text', async () => {
    let cancelCalled = false;
    let renderedCanvasRef: MockElement | null = null;
    let receivedAnnotationMode: number | null = null;

    const mockPage = {
      getViewport: vi.fn(({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale })),
      render: vi.fn(({ canvas, annotationMode }: { canvas: MockElement; annotationMode?: number }) => {
        renderedCanvasRef = canvas;
        receivedAnnotationMode = annotationMode ?? null;
        return {
          promise: Promise.resolve(),
          cancel: () => { cancelCalled = true; },
        };
      }),
      getTextContent: vi.fn(async () => ({
        items: [
          { str: 'Angkatan' },
          { str: '2026' },
          { notStr: 'ignore' },
          { str: 'Terbaik' },
        ],
      })),
    };
    const mockDoc = {
      getPage: vi.fn(async (pageNumber: number) => {
        void pageNumber;
        return mockPage;
      }),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 2 }));
    });

    const observer = dom.getActiveObservers()[0];

    // Trigger intersection
    await act(async () => {
      observer.callback(
        [{ isIntersecting: true, target: container as unknown as Element } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    // 1-based page indexing for number: 2 is page 3
    expect(mockDoc.getPage).toHaveBeenCalledWith(3);
    expect(mockPage.getViewport).toHaveBeenCalledWith({ scale: 1 });
    expect(mockPage.render).toHaveBeenCalled();
    expect(receivedAnnotationMode).toBe(0);
    expect(observer.disconnected).toBe(true);

    // Canvas reset in finally
    const finalCanvas = renderedCanvasRef as MockElement | null;
    expect(finalCanvas?.width).toBe(0);
    expect(finalCanvas?.height).toBe(0);

    const html = serializeDOM(container);
    expect(html).toContain('<img');
    expect(html).toContain('alt="Halaman PDF 3"');
    expect(html).toContain('draggable="false"');
    expect(html).toContain('src="blob:nodedev/page-1"');
    expect(html).toContain('Angkatan 2026  Terbaik');
    expect(html).toContain('sr-only');
    expect(dom.activeBlobUrls.has('blob:nodedev/page-1')).toBe(true);

    // Unmount revokes Blob URL
    await act(async () => {
      root.unmount();
    });

    expect(dom.activeBlobUrls.has('blob:nodedev/page-1')).toBe(false);
    expect(cancelCalled).toBe(false);
  });

  it('cancels in-flight render task and avoids state updates when unmounted during render', async () => {
    let cancelCalled = false;
    let resolveRenderPromise!: () => void;
    const renderPromise = new Promise<void>((resolve) => {
      resolveRenderPromise = resolve;
    });

    const mockPage = {
      getViewport: vi.fn(({ scale }: { scale: number }) => ({ width: 600 * scale, height: 800 * scale })),
      render: vi.fn(() => ({
        promise: renderPromise,
        cancel: () => { cancelCalled = true; },
      })),
      getTextContent: vi.fn(async () => ({ items: [] })),
    };
    const mockDoc = {
      getPage: vi.fn(async () => mockPage),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
    });

    const observer = dom.getActiveObservers()[0];

    // Trigger intersection to start render
    await act(async () => {
      observer.callback(
        [{ isIntersecting: true } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
      await new Promise((resolve) => setTimeout(resolve, 10));
    });

    expect(mockPage.render).toHaveBeenCalled();
    expect(cancelCalled).toBe(false);

    // Unmount before render completes
    await act(async () => {
      root.unmount();
    });

    expect(cancelCalled).toBe(true);
    expect(observer.disconnected).toBe(true);

    // Resolve the render promise after unmount
    await act(async () => {
      resolveRenderPromise();
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    // No blob URL should have been registered
    expect(dom.activeBlobUrls.size).toBe(0);
  });

  it('cancels gracefully if unmounted while getPage is still in flight', async () => {
    let resolveGetPage!: (page: unknown) => void;
    const getPagePromise = new Promise((resolve) => {
      resolveGetPage = resolve;
    });

    const mockPage = {
      getViewport: vi.fn(),
      render: vi.fn(),
      getTextContent: vi.fn(),
    };
    const mockDoc = {
      getPage: vi.fn(() => getPagePromise),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
    });

    const observer = dom.getActiveObservers()[0];

    await act(async () => {
      observer.callback(
        [{ isIntersecting: true } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
    });

    expect(mockDoc.getPage).toHaveBeenCalledWith(1);

    // Unmount before getPage resolves
    await act(async () => {
      root.unmount();
    });

    expect(observer.disconnected).toBe(true);

    // Resolve getPage after unmount
    await act(async () => {
      resolveGetPage(mockPage);
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(mockPage.render).not.toHaveBeenCalled();
    expect(dom.activeBlobUrls.size).toBe(0);
  });

  it('disconnects observer when unmounted before intersection occurs', async () => {
    const mockDoc = {
      getPage: vi.fn(),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
    });

    const observer = dom.getActiveObservers()[0];
    expect(observer.disconnected).toBe(false);

    await act(async () => {
      root.unmount();
    });

    expect(observer.disconnected).toBe(true);
    expect(mockDoc.getPage).not.toHaveBeenCalled();
  });

  it('handles getPage failure with accessible alert state and canvas cleanup', async () => {
    const mockDoc = {
      getPage: vi.fn(async () => {
        throw new Error('PDF page out of bounds or damaged');
      }),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
    });

    const observer = dom.getActiveObservers()[0];

    await act(async () => {
      observer.callback(
        [{ isIntersecting: true } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    const html = serializeDOM(container);
    expect(html).toContain('role="alert"');
    expect(html).toContain('Halaman gagal ditampilkan. Muat ulang reader untuk mencoba lagi.');
    expect(html).not.toContain('<img');
    expect(dom.activeBlobUrls.size).toBe(0);

    // Verify canvas was cleaned up in finally
    expect(dom.createdCanvases[0].width).toBe(0);
    expect(dom.createdCanvases[0].height).toBe(0);

    await act(async () => {
      root.unmount();
    });
  });

  it('handles null canvas blob by transitioning to error alert state', async () => {
    const mockPage = {
      getViewport: vi.fn(() => ({ width: 600, height: 800 })),
      render: vi.fn(() => ({
        promise: Promise.resolve(),
        cancel: vi.fn(),
      })),
      getTextContent: vi.fn(async () => ({ items: [] })),
    };
    const mockDoc = {
      getPage: vi.fn(async () => mockPage),
    };

    const container = dom.doc.createElement('div');
    const root = createRoot(container as unknown as HTMLElement);

    await act(async () => {
      root.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
    });

    // Force canvas.toBlob to yield null
    dom.createdCanvases[0].forceToBlobNull?.();

    const observer = dom.getActiveObservers()[0];

    await act(async () => {
      observer.callback(
        [{ isIntersecting: true } as unknown as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver
      );
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    const html = serializeDOM(container);
    expect(html).toContain('role="alert"');
    expect(html).toContain('Halaman gagal ditampilkan. Muat ulang reader untuk mencoba lagi.');
    expect(dom.activeBlobUrls.size).toBe(0);

    await act(async () => {
      root.unmount();
    });
  });

  it('isolates state and resources between concurrent pages', async () => {
    const page0 = {
      getViewport: vi.fn(() => ({ width: 500, height: 700 })),
      render: vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() })),
      getTextContent: vi.fn(async () => ({ items: [{ str: 'Teks Halaman 1' }] })),
    };
    const page1 = {
      getViewport: vi.fn(() => ({ width: 500, height: 700 })),
      render: vi.fn(() => ({ promise: Promise.resolve(), cancel: vi.fn() })),
      getTextContent: vi.fn(async () => ({ items: [{ str: 'Teks Halaman 2' }] })),
    };

    const mockDoc = {
      getPage: vi.fn(async (num: number) => (num === 1 ? page0 : page1)),
    };

    const container0 = dom.doc.createElement('div');
    const container1 = dom.doc.createElement('div');
    const root0 = createRoot(container0 as unknown as HTMLElement);
    const root1 = createRoot(container1 as unknown as HTMLElement);

    await act(async () => {
      root0.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 0 }));
      root1.render(React.createElement(PdfPageView, { document: mockDoc as unknown as PDFDocumentProxy, number: 1 }));
    });

    const observers = dom.getActiveObservers();
    expect(observers.length).toBe(2);

    // Trigger both observers
    await act(async () => {
      observers[0].callback(
        [{ isIntersecting: true } as unknown as IntersectionObserverEntry],
        observers[0] as unknown as IntersectionObserver
      );
      observers[1].callback(
        [{ isIntersecting: true } as unknown as IntersectionObserverEntry],
        observers[1] as unknown as IntersectionObserver
      );
      await new Promise((resolve) => setTimeout(resolve, 30));
    });

    expect(mockDoc.getPage).toHaveBeenCalledWith(1);
    expect(mockDoc.getPage).toHaveBeenCalledWith(2);

    const html0 = serializeDOM(container0);
    const html1 = serializeDOM(container1);

    expect(html0).toContain('alt="Halaman PDF 1"');
    expect(html0).toContain('Teks Halaman 1');
    expect(html1).toContain('alt="Halaman PDF 2"');
    expect(html1).toContain('Teks Halaman 2');

    expect(dom.activeBlobUrls.size).toBe(2);

    // Unmount page 0 only
    await act(async () => {
      root0.unmount();
    });

    // Page 1's blob URL remains alive
    expect(dom.activeBlobUrls.size).toBe(1);

    // Unmount page 1
    await act(async () => {
      root1.unmount();
    });

    expect(dom.activeBlobUrls.size).toBe(0);
  });

  it('verifies real @napi-rs/canvas toBlob produces valid WebP data for PDF rendering', async () => {
    const realCanvas = createCanvas(300, 400);
    const ctx = realCanvas.getContext('2d');
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 300, 400);

    const blob = await new Promise<Blob | null>((resolve) => {
      realCanvas.toBlob(resolve, 'image/webp', 0.94);
    });

    expect(blob).not.toBeNull();
    expect(blob!.type).toBe('image/webp');
    expect(blob!.size).toBeGreaterThan(0);
  });
});

