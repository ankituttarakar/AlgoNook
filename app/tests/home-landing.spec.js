import { test, expect } from '@playwright/test';

test.describe('signed-out AlgoNook Home', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('shows the cinematic landing, real roadmap destination, and existing feature sections', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    await expect(page.getByRole('heading', { name: /Master DSA\. One mission at a time\./i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Start learning/i })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: /Get started/i })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Explore the AlgoNook roadmap' })).toHaveAttribute('href', '/roadmap');
    await expect(page.getByRole('heading', { name: 'Everything you need to prepare' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'A structured path, not a dumping ground' })).toBeVisible();
    await expect(page.locator('.algorithm-field')).toHaveAttribute('aria-hidden', 'true');
  });

  test('offers sign in and account creation after either roadmap link', async ({ page }) => {
    for (const name of ['Explore the AlgoNook roadmap', 'Explore the roadmap']) {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.getByRole('link', { name }).click();

      await expect(page).toHaveURL(/\/roadmap$/);
      await expect(page.getByRole('dialog', { name: 'Sign in to explore the roadmap' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
    }
  });

  test('shows the same authentication prompt on direct roadmap navigation', async ({ page }) => {
    await page.goto('/roadmap', { waitUntil: 'domcontentloaded' });

    await expect(page).toHaveURL(/\/roadmap$/);
    await expect(page.getByRole('dialog', { name: 'Sign in to explore the roadmap' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Create account' })).toBeVisible();
  });

  test('opens the corresponding Clerk modal for either authentication choice', async ({ page }) => {
    for (const choice of ['Sign in', 'Create account']) {
      await page.goto('/roadmap', { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: choice }).click();

      await expect(page.getByRole('dialog').nth(1)).toBeVisible();
    }
  });

  test('reflows at tablet and mobile widths, scrolls normally, and honors reduced motion', async ({ page }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    for (const viewport of [{ width: 768, height: 1024 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(viewport);
      await expect(page.getByRole('heading', { name: /Master DSA\. One mission at a time\./i })).toBeVisible();
      await expect(page.getByRole('button', { name: /Start learning/i })).toBeVisible();
      const scrolls = await page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);
      expect(scrolls).toBe(true);
    }

    await page.emulateMedia({ reducedMotion: 'reduce' });
    const animationName = await page.locator('.algorithm-route-lime').evaluate((element) => getComputedStyle(element).animationName);
    expect(animationName).toBe('none');
    await expect(page.getByRole('link', { name: 'Explore the AlgoNook roadmap' })).toBeVisible();
  });
});
