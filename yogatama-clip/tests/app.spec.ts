import { test, expect } from '@playwright/test';

test.describe('Yogatama Clip 9:16', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for Svelte to hydrate - wait for header to appear
    await page.waitForSelector('header', { timeout: 30000 });
  });

  test('loads without errors', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Yogatama Clip 9:16/);
    
    // Check header is visible
    await expect(page.locator('header')).toBeVisible();
    
    // Check main content
    await expect(page.locator('main')).toBeVisible();
  });

  test('displays sidebar with 4 tabs', async ({ page }) => {
    // Check sidebar tabs
    await expect(page.locator('text=1. Video & Crop')).toBeVisible();
    await expect(page.locator('text=2. Caption')).toBeVisible();
    await expect(page.locator('text=3. Posisi & Gaya')).toBeVisible();
    await expect(page.locator('text=4. AI Clipper')).toBeVisible();
  });

  test('displays preview canvas', async ({ page }) => {
    // Check canvas element
    await expect(page.locator('canvas')).toBeVisible();
    
    // Check empty state overlay
    await expect(page.locator('text=Canvas 9:16')).toBeVisible();
  });

  test('can switch tabs', async ({ page }) => {
    // Click on Caption tab
    await page.click('text=2. Caption');
    await expect(page.locator('text=Teks Caption')).toBeVisible();
    
    // Click on Style tab
    await page.click('text=3. Posisi & Gaya');
    await expect(page.locator('text=Outline / Stroke Teks')).toBeVisible();
    
    // Click on AI tab
    await page.click('text=4. AI Clipper');
    await expect(page.locator('text=AI Auto-Clipping Pipeline')).toBeVisible();
  });

  test('video file input accepts files', async ({ page }) => {
    // Check file input exists (hidden)
    const fileInput = page.locator('input[type="file"]#videoFileInput');
    await expect(fileInput).toBeAttached();
  });
});