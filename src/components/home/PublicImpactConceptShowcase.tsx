'use client';

import { useEffect, useState } from 'react';
import { ImpactConceptShowcase, type ImpactConceptShowcaseProps } from './ImpactConceptShowcase';
import type { ConceptCategory, ConceptItem } from './impact-concept-data';

export function PublicImpactConceptShowcase(props: Omit<ImpactConceptShowcaseProps, 'concepts' | 'categories'>) {
  const [concepts, setConcepts] = useState<ConceptItem[] | null>(null);

  const [categories, setCategories] = useState<ConceptCategory[]>([]);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch('/api/concepts?include=categories', { cache: 'no-store' });
        if (!response.ok) throw new Error('Gagal memuat katalog konsep');
        const data = await response.json();
        if (!data || !Array.isArray(data.concepts) || !Array.isArray(data.categories)) throw new Error('Respons katalog tidak valid');
        if (active) { setConcepts(data.concepts); setCategories(data.categories); }
      } catch {
        if (active) setError(true);
      }
    }
    void load();
    return () => { active = false; };
  }, [attempt]);

  if (error) return (
    <div className="border-b-2 border-black bg-white p-6">
      <p role="alert" className="font-bold">Gagal memuat katalog konsep. Silakan coba lagi.</p>
      <button type="button" onClick={() => { setError(false); setAttempt((value) => value + 1); }} className="mt-3 border-2 border-black bg-[#FD5392] px-4 py-2 font-bold shadow-[3px_3px_0_#000] focus-visible:outline-2 focus-visible:outline-offset-4">Coba lagi</button>
    </div>
  );
  if (concepts === null) return <p role="status" className="border-b-2 border-black bg-white p-6 font-bold">Memuat katalog konsep...</p>;
  return <ImpactConceptShowcase {...props} concepts={concepts} categories={categories} />;
}
