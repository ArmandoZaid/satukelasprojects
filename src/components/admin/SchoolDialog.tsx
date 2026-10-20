'use client';

import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';

export function SchoolDialog({ title, busy, onClose, children }: {
  title: string;
  busy: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  const controls = useRef({ busy, onClose });
  useEffect(() => { controls.current = { busy, onClose }; }, [busy, onClose]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const focusable = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(
      'input:not(:disabled), textarea:not(:disabled), button:not(:disabled), select:not(:disabled), [tabindex="0"]'
    ) || []);
    (panel.current?.querySelector<HTMLElement>('input') || focusable()[0] || panel.current)?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!controls.current.busy) controls.current.onClose();
      }
      if (event.key === 'Tab') {
        const items = focusable();
        const first = items[0];
        const last = items.at(-1);
        if (!first) { event.preventDefault(); panel.current?.focus(); }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
      if (previous?.isConnected) previous.focus();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4">
      <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} aria-busy={busy}
        className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-[3px] border-2 border-black bg-white p-5 shadow-[5px_5px_0px_#000] sm:p-6">
        <div className="mb-5 flex items-start justify-between gap-3 border-b-2 border-black pb-3">
          <h2 id={id} className="text-xl font-black">{title}</h2>
          <button type="button" aria-label="Tutup dialog sekolah" disabled={busy} onClick={onClose}
            className="flex size-11 shrink-0 items-center justify-center border-2 border-black bg-[#F8F6EF] focus-visible:outline-4 disabled:opacity-50">
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
