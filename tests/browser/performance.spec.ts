import { test, expect } from '@playwright/test';

// Fixed DPR isolates changes in selected image bytes from the runner's device.
for (const width of [390, 768, 1440]) {
  test(`image transfer budgets at ${width}px`, async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    try {
      for (const { route, selector, budget } of [
        {
          route: '/projects.html',
          selector: '.division-gallery img',
          budget: 210_000,
        },
        { route: '/', selector: '.home-sponsor-logos img', budget: 130_000 },
      ]) {
        await page.goto(route);
        const images = page.locator(selector);
        const sources = new Set<string>();
        for (const image of await images.all()) {
          await image.scrollIntoViewIfNeeded();
          await expect
            .poll(() =>
              image.evaluate(
                (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
              ),
            )
            .toBe(true);
          sources.add(
            await image.evaluate((img: HTMLImageElement) => img.currentSrc),
          );
        }
        let bytes = 0;
        for (const src of sources) {
          if (src.startsWith('data:')) continue;
          const response = await page.request.get(src);
          expect(response.ok()).toBe(true);
          bytes += (await response.body()).byteLength;
        }
        console.log(`${route} ${width}px: ${bytes} image bytes`);
        expect
          .soft(bytes, `${route} unique image bytes at ${width}px`)
          .toBeLessThan(budget);
      }
    } finally {
      await context.close();
    }
  });
}

for (const density of [2, 3]) {
  test(`project photos retain detail at ${density}x density`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: density,
    });
    try {
      const page = await context.newPage();
      await page.goto('/projects.html');
      const photo = page.locator('.project-photo-card img').first();
      await photo.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          photo.evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
          ),
        )
        .toBe(true);
      const { selectedWidth, renderedWidth } = await photo.evaluate(
        (img: HTMLImageElement) => {
          const candidate = img.srcset
            .split(',')
            .find(
              (entry) =>
                new URL(entry.trim().split(/\s+/)[0], location.href).href ===
                img.currentSrc,
            );
          return {
            selectedWidth: Number(
              candidate?.trim().split(/\s+/)[1].replace('w', ''),
            ),
            renderedWidth: img.getBoundingClientRect().width,
          };
        },
      );
      expect(selectedWidth).toBeGreaterThanOrEqual(renderedWidth * density);
    } finally {
      await context.close();
    }
  });
}
