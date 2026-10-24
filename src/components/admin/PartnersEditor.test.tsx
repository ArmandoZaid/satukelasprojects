// @vitest-environment happy-dom
import { useState } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PartnersEditor } from './PartnersEditor';
import type { PartnerItem } from '@/types';
afterEach(cleanup);
function Form() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  return <PartnersEditor value={partners} onChange={setPartners} />;
}
describe('curated partner editor', () => {
  it('adds, edits, reorders, and removes partner rows without submitting the parent form', () => {
    render(<Form />);
    fireEvent.click(screen.getByRole('button', { name: 'Tambah mitra' }));
    fireEvent.change(screen.getByLabelText('Nama mitra 1'), { target: { value: 'Partner Satu' } });
    fireEvent.click(screen.getByRole('button', { name: 'Tambah mitra' }));
    fireEvent.change(screen.getByLabelText('Nama mitra 2'), { target: { value: 'Partner Dua' } });
    fireEvent.click(screen.getByRole('button', { name: 'Naikkan mitra 2' }));
    expect((screen.getByLabelText('Nama mitra 1') as HTMLInputElement).value).toBe('Partner Dua');
    fireEvent.click(screen.getByRole('button', { name: 'Hapus mitra 1' }));
    expect(screen.queryByLabelText('Nama mitra 2')).toBeNull();
    expect((screen.getByLabelText('Nama mitra 1') as HTMLInputElement).value).toBe('Partner Satu');
    expect(screen.getByRole('button', { name: 'Tambah mitra' }).getAttribute('type')).toBe('button');
  });
});
