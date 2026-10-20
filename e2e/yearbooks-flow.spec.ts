import { test, expect } from '@playwright/test';

test.describe('Buku Tahunan Satukelas - Public & Protected Access', () => {
  test('Halaman beranda publik dapat diakses dengan elemen neo-brutalism', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Satukelas Projects|Buku Tahunan/i);

    // Navigasi atau link ke buku tahunan / member
    const memberLink = page.getByRole('link', { name: /Buku Digital|Buku Tahunan|Digital Yearbook|Member/i }).first();
    await expect(memberLink).toBeVisible();
  });

  test('Pengunjung tanpa login diarahkan ke login member saat membuka /yearbooks', async ({ page }) => {
    await page.goto('/yearbooks');
    await expect(page).toHaveURL(/\/yearbooks\/login\?next=(%2F|\/)yearbooks/);

    // Verifikasi elemen halaman login
    await expect(page.getByRole('heading', { name: /Buka kenangan angkatan|Masuk/i })).toBeVisible();
    await expect(page.locator('#member-email')).toBeVisible();
    await expect(page.locator('#member-password')).toBeVisible();
    await expect(page.getByRole('button', { name: /Buka Buku Tahunan Saya/i })).toBeVisible();
  });

  test('Pengunjung tanpa login diarahkan ke login saat membuka buku digital langsung', async ({ page }) => {
    await page.goto('/yearbooks/gita-nawasena-2026');
    await expect(page).toHaveURL(/\/yearbooks\/login\?next=(%2F|\/)yearbooks(%2F|\/)gita-nawasena-2026/);
  });
});

test.describe('Autentikasi Member & Isolasi Akses Antar-Sekolah', () => {
  test('Member Sekolah Cakrawala hanya dapat melihat bukunya sendiri dan diisolasi dari sekolah lain', async ({ page, request }) => {
    console.log('STEP 1: Navigating to /yearbooks/login');
    await page.goto('/yearbooks/login', { waitUntil: 'domcontentloaded' });
    console.log('STEP 2: Page loaded, filling inputs');

    await page.fill('#member-email', 'cakrawala@satukelas.com');
    await page.fill('#member-password', 'cakrawala123');
    console.log('STEP 3: Inputs filled, clicking submit');

    await page.click('button[type="submit"]');
    console.log('STEP 4: Submit clicked, waiting navigation or response');

    await page.waitForURL('**/yearbooks', { timeout: 10000 }).catch(async (e) => {
      console.log('WAIT FOR URL FAILED:', e.message);
      const errText = await page.locator('#member-login-error').textContent().catch(() => null);
      console.log('CURRENT URL:', page.url(), 'ERROR TEXT ON PAGE:', errText);
    });

    console.log('STEP 5: Checking yearbooks page content');

    // 4. Verifikasi identitas dan sekolah Cakrawala
    await expect(page.getByText(/Sekolah Demo Cakrawala/i).first()).toBeVisible();
    await expect(page.getByText(/Budi Cakrawala/i).first()).toBeVisible();

    // 5. Verifikasi buku Cakrawala muncul di daftar
    await expect(page.getByText(/Lembayung Khatulistiwa|Buku Tahunan Angkatan 2026/i).first()).toBeVisible();

    // 6. Verifikasi buku sekolah lain (Nawasena dan Arunika) TIDAK ADA di halaman
    await expect(page.getByText('Gita Nawasena')).not.toBeVisible();
    await expect(page.getByText('Arunika Sang Pemula')).not.toBeVisible();

    // 7. Buka buku milik Cakrawala
    await page.goto('/yearbooks/lembayung-khatulistiwa-2026');
    await expect(page).toHaveURL(/\/yearbooks\/lembayung-khatulistiwa-2026/);
    await expect(page.getByText(/Lembayung Khatulistiwa|Cakrawala/i).first()).toBeVisible();

    // 8. Coba akses paksa URL buku sekolah Nawasena -> Wajib 404 (Not Found)
    const crossSchoolResponse = await page.goto('/yearbooks/gita-nawasena-2026');
    expect(crossSchoolResponse?.status()).toBe(404);

    // 9. Coba akses paksa API private PDF sekolah Nawasena -> Wajib 404
    const apiResponse = await request.get('/api/yearbooks/yb-sma-nawasena-2026-3630/pdf/dummy.pdf');
    expect(apiResponse.status()).toBe(404);

    // 10. Keluar akun
    await page.goto('/yearbooks');
    const logoutBtn = page.getByRole('button', { name: /Keluar Akun/i });
    if (await logoutBtn.isVisible()) {
      await logoutBtn.click();
      await page.waitForURL('**/yearbooks/login**');
    }
  });

  test('Member Sekolah Nawasena hanya dapat melihat bukunya sendiri dan diisolasi dari Cakrawala', async ({ page }) => {
    // 1. Buka login
    await page.goto('/yearbooks/login');

    // 2. Isi kredensial member Nawasena
    await page.fill('#member-email', 'nawasena@satukelas.com');
    await page.fill('#member-password', 'nawasena123');
    await page.click('button[type="submit"]');

    // 3. Menunggu redirect ke /yearbooks
    await page.waitForURL('**/yearbooks');

    // 4. Verifikasi identitas dan sekolah Nawasena
    await expect(page.getByText(/Sekolah Demo Nawasena/i).first()).toBeVisible();
    await expect(page.getByText(/Reza Nawasena/i).first()).toBeVisible();

    // 5. Verifikasi buku Nawasena muncul
    await expect(page.getByText(/Gita Nawasena/i).first()).toBeVisible();

    // 6. Verifikasi buku Cakrawala TIDAK ADA di halaman
    await expect(page.getByText('Lembayung Khatulistiwa')).not.toBeVisible();

    // 7. Buka buku Nawasena
    await page.goto('/yearbooks/gita-nawasena-2026');
    await expect(page).toHaveURL(/\/yearbooks\/gita-nawasena-2026/);
    await expect(page.getByText(/Gita Nawasena/i).first()).toBeVisible();

    // 8. Coba akses paksa URL buku sekolah Cakrawala -> Wajib 404
    const crossResponse = await page.goto('/yearbooks/lembayung-khatulistiwa-2026');
    expect(crossResponse?.status()).toBe(404);
  });
});
