'use client';

import { useCallback, useEffect, useState } from 'react';
import type { PartnerItem } from '@/types';
import { parsePartners } from '@/lib/partners';
import { PartnersSection } from './PartnersSection';

export function PublicPartnersSection() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => { setStatus('loading'); setAttempt((value) => value + 1); }, []);

  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      try {
        const response = await fetch('/api/partners', { cache: 'no-store', signal: controller.signal });
        if (!response.ok) throw new Error('Partners unavailable');
        const data: unknown = await response.json();
        if (!Array.isArray(data)) throw new Error('Invalid partners');
        if (!controller.signal.aborted) {
          setPartners(parsePartners(data));
          setStatus('ready');
        }
      } catch {
        if (!controller.signal.aborted) setStatus('error');
      }
    };
    void load();
    return () => controller.abort();
  }, [attempt]);

  return <PartnersSection partners={partners} status={status} onRetry={retry} />;
}
