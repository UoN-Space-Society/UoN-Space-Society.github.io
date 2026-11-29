import { test, expect } from '@playwright/test';

// A local/CI build without a snapshot still exercises the empty state in the
// fixture tests. When a snapshot exists, guard its real generated image assets.
test('Activities serves responsive previews from the website', async ({
  page,
}) => {
  await page.goto('/activities.html');
  const images = page.locator('.post-image img');
  test.skip((await images.count()) === 0, 'No image snapshot in this build');
  await expect(images.first()).toHaveAttribute('loading', 'eager');
  await expect(images.first()).toHaveAttribute('fetchpriority', 'high');

  for (const image of await images.all()) {
    await expect(image).toHaveAttribute('srcset', /256w.*1080w/);
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate(
          (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
        ),
      )
      .toBe(true);
    const src = await image.evaluate((img: HTMLImageElement) => img.currentSrc);
    expect(new URL(src).origin).toBe(new URL(page.url()).origin);
    expect(new URL(src).pathname).toMatch(/^\/_astro\/.*\.webp$/);
    const response = await page.request.get(src);
    expect(response.ok()).toBe(true);
    // Covers high-DPR mobile images as well as desktop; the old JPEGs reached 539 KB.
    expect((await response.body()).byteLength).toBeLessThan(300_000);
  }
});
