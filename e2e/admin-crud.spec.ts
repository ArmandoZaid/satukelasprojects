import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/auth';

test.describe('Admin CRUD Sekolah & Manajemen Buku Tahunan', () => {
  test.beforeEach(async ({ context }) => {
    await loginAsAdmin(context);
  });

  test('Admin dapat membuka /admin/yearbooks, melihat data sekolah, dan membuka modal Tambah Sekolah', async ({ page }) => {
    await page.goto('/admin/yearbooks');
    await expect(page).toHaveURL(/\/admin\/yearbooks/);

    // Verifikasi heading dan kontrol
    await expect(page.getByRole('heading', { name: /Buku tahunan PDF/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Tambah sekolah/i })).toBeVisible();

    // Buka modal Tambah Sekolah
    await page.getByRole('button', { name: /Tambah sekolah/i }).click();

    // Verifikasi dialog terbuka
    const dialog = page.getByRole('dialog', { name: /Tambah sekolah/i });
    await expect(dialog).toBeVisible();
    await expect(page.locator('#school-name')).toBeVisible();
    await expect(page.locator('#school-city')).toBeVisible();

    // Tutup dialog
    await page.getByRole('button', { name: /Batal/i }).click();
    await expect(dialog).not.toBeVisible();
  });

  test('Admin dapat menambah sekolah baru secara dinamis', async ({ page }) => {
    const uniqueSchoolName = `SMA E2E Test ${Date.now()}`;

    await page.goto('/admin/yearbooks');
    await page.getByRole('button', { name: /Tambah sekolah/i }).click();

    await page.fill('#school-name', uniqueSchoolName);
    await page.fill('#school-city', 'Surabaya');
    await page.getByRole('button', { name: /Simpan sekolah/i }).click();

    // Setelah simpan, dialog tertutup dan sekolah baru terpilih atau ada di dropdown
    await expect(page.getByRole('dialog', { name: /Tambah sekolah/i })).not.toBeVisible();
    await expect(page.getByRole('combobox')).toHaveValue(new RegExp('.+'));
  });

  test('Admin dapat membuka halaman manajemen member /admin/members', async ({ page }) => {
    await page.goto('/admin/members');
    await expect(page).toHaveURL(/\/admin\/members/);

    await expect(page.getByRole('heading', { name: /Kelola Akun Member/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Tambah Member Baru/i })).toBeVisible();
  });

  test('Admin dapat membuka modal Kelola Sampul & Judul pada daftar buku', async ({ page }) => {
    await page.goto('/admin/yearbooks');

    // Cari tombol Kelola Sampul & Judul pertama jika ada buku yang terdaftar
    const manageCoverBtn = page.getByRole('button', { name: /Kelola Sampul & Judul/i }).first();
    if (await manageCoverBtn.isVisible()) {
      await manageCoverBtn.click();
      const modal = page.getByRole('dialog', { name: /Kelola Sampul & Judul/i });
      await expect(modal).toBeVisible();
      await expect(page.locator('#edit-cover-title')).toBeVisible();
      await expect(page.getByRole('button', { name: /Simpan Perubahan/i })).toBeVisible();

      // Tutup modal
      await page.getByRole('button', { name: /Batal/i }).click();
      await expect(modal).not.toBeVisible();
    }
  });
});
