import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/auth';

test.describe('Admin AR Management (/admin/ar)', () => {
  test.beforeEach(async ({ context }) => {
    await loginAsAdmin(context);
  });

  test('Admin dapat membuka /admin/ar, melihat ringkasan statistik dan daftar tracker', async ({ page }) => {
    await page.goto('/admin/ar');
    await expect(page).toHaveURL(/\/admin\/ar/);

    // Verifikasi header halaman
    await expect(page.getByRole('heading', { name: /Manajemen Target Tracker & Objek 3D AR/i })).toBeVisible();

    // Verifikasi ringkasan statistik
    await expect(page.getByText(/Total Trackers/i)).toBeVisible();
    await expect(page.getByText(/Total Objek AR/i)).toBeVisible();

    // Verifikasi tabs navigasi
    await expect(page.getByRole('button', { name: /Object Tracker Markers/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Objek 3D & Proyeksi Media/i })).toBeVisible();

    // Verifikasi tombol Tambah Tracker Baru
    await expect(page.getByRole('button', { name: /Tambah Tracker Baru/i })).toBeVisible();
  });

  test('Admin dapat membuka dan menutup modal Tambah Tracker Marker', async ({ page }) => {
    await page.goto('/admin/ar');

    // Buka modal
    await page.getByRole('button', { name: /Tambah Tracker Baru/i }).click();

    // Verifikasi modal terbuka
    await expect(page.getByRole('heading', { name: /Tambah Object Tracker Baru/i })).toBeVisible();
    await expect(page.locator('#tracker_name')).toBeVisible();

    // Tutup modal
    await page.getByRole('button', { name: /Batal/i }).click();
    await expect(page.getByRole('heading', { name: /Tambah Object Tracker Baru/i })).not.toBeVisible();
  });

  test('Admin dapat berpindah ke tab Objek 3D & Video AR dan membuka modal Tambah Objek', async ({ page }) => {
    await page.goto('/admin/ar');

    // Klik tab kedua
    await page.getByRole('button', { name: /Objek 3D & Proyeksi Media/i }).click();

    // Verifikasi tombol tambah objek muncul
    const addObjBtn = page.getByRole('button', { name: /Tambah Objek AR/i });
    await expect(addObjBtn).toBeVisible();

    // Buka modal
    await addObjBtn.click();
    await expect(page.getByRole('heading', { name: /Tambah Objek Proyeksi AR Baru/i })).toBeVisible();
    await expect(page.locator('#obj_name')).toBeVisible();

    // Tutup modal
    await page.getByRole('button', { name: /Batal/i }).click();
    await expect(page.getByRole('heading', { name: /Tambah Objek Proyeksi AR Baru/i })).not.toBeVisible();
  });
});
