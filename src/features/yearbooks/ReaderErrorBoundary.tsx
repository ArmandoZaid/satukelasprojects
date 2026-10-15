'use client';

import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface ReaderErrorBoundaryProps {
  children: ReactNode;
}

interface ReaderErrorBoundaryState {
  failed: boolean;
}

export class ReaderErrorBoundary extends Component<ReaderErrorBoundaryProps, ReaderErrorBoundaryState> {
  state: ReaderErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): ReaderErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Reader buku tahunan gagal dirender', error, info.componentStack);
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert" className="mx-auto max-w-xl border-2 border-black bg-[#F86F64] p-6 text-left text-black sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.16em]">Status / Reader</p>
          <h2 className="mt-2 text-2xl font-black">Buku gagal dibuka.</h2>
          <p className="mt-2 text-sm font-semibold leading-6">Muat ulang halaman untuk mencoba menyiapkan engine pembaca sekali lagi.</p>
          <button type="button" onClick={() => window.location.reload()} className="mt-5 inline-flex min-h-11 items-center gap-2 border-2 border-black bg-white px-4 py-2 text-sm font-black hover:bg-[#F6BF75]">
            <RefreshCw className="size-4" aria-hidden="true" /> Muat ulang reader
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
