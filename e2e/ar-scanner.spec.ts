import { expect, test } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

// Deterministic colored camera input; Chromium's default fake device can expose a 2x2 ended stream.
const cameraFixture = path.join(tmpdir(), 'satukelas-ar-camera.y4m');
const y = Buffer.alloc(640 * 480, 180);
const u = Buffer.alloc(320 * 240, 60);
const v = Buffer.alloc(320 * 240, 170);
writeFileSync(cameraFixture, Buffer.concat([Buffer.from('YUV4MPEG2 W640 H480 F10:1 Ip A1:1 C420jpeg\n'), Buffer.from('FRAME\n'), y, u, v]));

test.use({
  permissions: ['camera'],
  launchOptions: {
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-video-capture=${cameraFixture}`],
  },
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 844, height: 390 }]) {
  test(`camera feed and scanner HUD stay visible at ${viewport.width}x${viewport.height}`, async ({ page }, testInfo) => {
    await page.setViewportSize(viewport);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto('/ar-demo');
    await expect(page.getByRole('status')).toContainText('MENCARI FOTO', { timeout: 60000 });
    const area = page.getByRole('region', { name: 'AR Viewport Area' });
    await area.scrollIntoViewIfNeeded();
    const video = area.locator('video');
    await expect(video).toHaveCount(1);
    await expect.poll(() => video.evaluate((element: HTMLVideoElement) => element.currentTime)).toBeGreaterThan(0);
    await page.screenshot({ path: testInfo.outputPath('active.png'), fullPage: true });

    // The native camera frame must also be visible in the composited page, not hidden behind black.
    const screenshot = await area.screenshot();
    const brightness = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = `data:image/png;base64,${base64}`;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(image.width / 4, image.height / 3, image.width / 2, image.height / 3).data;
      let total = 0;
      for (let index = 0; index < pixels.length; index += 4) total += Math.max(pixels[index], pixels[index + 1], pixels[index + 2]);
      return total / (pixels.length / 4);
    }, screenshot.toString('base64'));
    expect.soft(brightness, 'camera pixels must not be hidden by the black panel background').toBeGreaterThan(30);
    await expect.soft(page.locator('body > .mindar-ui-overlay'), 'no document-level vendor scan mask').toHaveCount(0);
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'no horizontal page overflow').toBe(true);

    const reticle = area.locator('[data-testid="ar-reticle"]');
    await expect(reticle).toBeVisible();
    const frame = await reticle.boundingBox();
    const top = await area.getByRole('status').boundingBox();
    const bottom = await area.getByRole('button', { name: 'Beralih ke Simulator 3D' }).boundingBox();
    expect(frame!.y).toBeGreaterThanOrEqual(top!.y + top!.height);
    expect(frame!.y + frame!.height).toBeLessThanOrEqual(bottom!.y);
    expect(errors).toEqual([]);
  });
}
