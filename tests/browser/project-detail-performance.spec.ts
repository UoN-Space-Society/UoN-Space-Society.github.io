import { test, expect } from '@playwright/test';

// The detail layout stops growing on wide monitors. Its preview should not
// download a larger image simply because the viewport continues to grow.
test('project detail image respects the maximum page width', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 2560, height: 1440 },
    deviceScaleFactor: 1,
  });
  try {
    const page = await context.newPage();
    await page.goto('/projects/helia.html');
    const image = page.locator('.project-page-figure img');
    await expect
      .poll(() =>
        image.evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
    const { src, renderedWidth, selectedWidth } = await image.evaluate(
      (img: HTMLImageElement) => {
        const candidate = img.srcset
          .split(',')
          .find(
            (entry) =>
              new URL(entry.trim().split(/\s+/)[0], location.href).href ===
              img.currentSrc,
          );
        return {
          src: img.currentSrc,
          renderedWidth: img.getBoundingClientRect().width,
          selectedWidth: Number(
            candidate?.trim().split(/\s+/)[1].replace('w', ''),
          ),
        };
      },
    );
    expect(selectedWidth).toBeGreaterThanOrEqual(renderedWidth);
    const response = await page.request.get(src);
    expect(response.ok()).toBe(true);
    expect((await response.body()).byteLength).toBeLessThan(75_000);
  } finally {
    await context.close();
  }
});
