import { test, expect } from '@playwright/test';

test.describe('Mobile header layout', () => {
  test('keeps controls and the menu button inside narrow viewports without overlap (LTR & RTL)', async ({ page }) => {
    await page.goto('/');

    for (const dir of ['ltr', 'rtl'] as const) {
      if (dir === 'rtl') {
        const languageSelect = page.locator('header select:visible').first();
        await languageSelect.selectOption('ar');
        await expect(page.locator('[dir="rtl"]')).toBeVisible();
      }

      for (const width of [320, 360, 375, 390]) {
        await page.setViewportSize({ width, height: 800 });

        const measurements = await page.evaluate(() => {
          const header = document.querySelector('header');
          const brand = header?.querySelector('h1');
          const language = [...(header?.querySelectorAll('select') ?? [])]
            .find((element) => element.getBoundingClientRect().width > 0);
          const menu = header?.querySelector('button[aria-label="Open menu"]');

          if (!header || !brand || !language || !menu) {
            throw new Error('Mobile header controls were not rendered');
          }

          const brandRect = brand.getBoundingClientRect();
          const languageRect = language.getBoundingClientRect();
          const menuRect = menu.getBoundingClientRect();

          return {
            clientWidth: document.documentElement.clientWidth,
            scrollWidth: document.documentElement.scrollWidth,
            brandLeft: brandRect.left,
            brandRight: brandRect.right,
            languageLeft: languageRect.left,
            languageRight: languageRect.right,
            menuLeft: menuRect.left,
            menuRight: menuRect.right,
          };
        });

        expect(measurements.scrollWidth).toBeLessThanOrEqual(measurements.clientWidth);

        if (dir === 'ltr') {
          expect(measurements.brandRight).toBeLessThanOrEqual(measurements.languageLeft);
          expect(measurements.menuRight).toBeLessThanOrEqual(measurements.clientWidth);
        } else {
          expect(measurements.languageRight).toBeLessThanOrEqual(measurements.brandLeft);
          expect(measurements.menuLeft).toBeGreaterThanOrEqual(0);
        }

        await page.locator('header button[aria-label="Open menu"]').click();
        const mobileNavLink = page.locator('header a:visible').nth(1);
        await expect(mobileNavLink).toBeVisible();
        const mobileNavLinkBox = await mobileNavLink.boundingBox();
        expect(mobileNavLinkBox).not.toBeNull();
        if (!mobileNavLinkBox) {
          throw new Error('Mobile navigation link has no bounding box');
        }
        expect(mobileNavLinkBox.x).toBeGreaterThanOrEqual(0);
        expect(mobileNavLinkBox.x + mobileNavLinkBox.width)
          .toBeLessThanOrEqual(measurements.clientWidth);
        await page.getByRole('button', { name: 'Close menu' }).click();
      }
    }
  });
});
