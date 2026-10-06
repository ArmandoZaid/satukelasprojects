import { describe, expect, it } from 'vitest';
import { adminHeaderLayout } from './admin-header-layout';

describe('adminHeaderLayout', () => {
  it('menyusun aksi dalam grid dua kolom pada viewport sempit', () => {
    expect(adminHeaderLayout.actions).toContain('grid-cols-2');
    expect(adminHeaderLayout.status).toContain('col-span-2');
    expect(adminHeaderLayout.action).toContain('w-full');
  });
});
