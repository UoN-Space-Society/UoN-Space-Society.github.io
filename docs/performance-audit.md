# Performance audit — 29 November 2026

Branch: `perf/optimize`, based on local `dev` at `b128383`.

## Changes and measured results

Astro check initially reported zero errors, warnings or hints across 33 files. The production build generated all 20 pages successfully. No diagnostic-driven fixes were needed.

The browser audit found that project directory cards render at a maximum of 300 CSS pixels, but advertised `45vw` on desktop. Their `sizes` now matches the actual card width, and Astro generates 300/600/900px candidates for standard and high-density screens. Featured cards retain their larger candidates.

Homepage sponsors previously inherited the larger sponsors-page sizing hints. A compact mode now follows the homepage's two-, three- and five-column grids. The sponsors page also gets sizing hints that account for its tablet grid, padding and maximum width.

Measured unique, external image response bodies after scrolling through each image, using Chromium with a fresh context and DPR 1:

| Image group       | Viewport | Before (bytes) | After (bytes) | Reduction |
| ----------------- | -------- | -------------- | ------------- | --------- |
| Project directory | 390px    | 244,938        | 160,084       | 34.6%     |
| Project directory | 768px    | 244,938        | 160,084       | 34.6%     |
| Project directory | 1440px   | 323,618        | 160,084       | 50.5%     |
| Homepage sponsors | 390px    | 177,527        | 97,555        | 45.0%     |
| Homepage sponsors | 768px    | 97,555         | 97,555        | 0%        |
| Homepage sponsors | 1440px   | 177,527        | 97,555        | 45.0%     |

## Astro features evaluated

Kept Astro's existing build-time WebP transforms and explicit responsive widths/sizes. [Astro's image guidance](https://docs.astro.build/en/guides/images/) supports custom sizing hints; switching to automatic layout would not capture these particular grid constraints more accurately.

Tested AVIF encoding of the hero using the installed Sharp library at quality 65 against the existing WebP quality 80. At widths 960/1440/1920/2583px, WebP bodies were 61,846/119,634/193,878/332,182 bytes and AVIF bodies were 56,937/111,108/184,437/365,638 bytes. Savings ranged from 5–8% at the smaller sizes, while the largest became 10% larger. Kept WebP: these results do not justify another format and build transform without further visual-quality testing. Encoder quality numbers are not equivalent perceptual quality scores.

The site already uses static HTML, local subset fonts, deferred analytics, lazy loading below the fold, and a high-priority eager homepage hero. Navigation is small and works without JavaScript; hero scroll work is already scheduled with animation frames and avoids repeated layout reads. No framework, font or script replacement was warranted in this pass.

## Verification

- Red: download-budget tests failed on the original production output at mobile, tablet and desktop widths. Used soft assertions to collect both affected image groups.
- Green: the same tests pass after rebuilding, with a 210 KB directory-image budget and 130 KB homepage-sponsor budget.
- Additional browser tests verify that a project photo selects at least its rendered width multiplied by DPR at 2× and 3×.
- `npm test`: build, analytics tests, static-output tests and all 106 browser tests pass, including every route on desktop/mobile, accessibility, keyboard navigation and reduced motion.
- `npm run check`: zero errors, warnings and hints across 34 files after adding the performance tests.
- `npm run format:check` and `git diff --check` pass.
- Loaded all 20 production pages at 390/768/1440px, scrolled to every image and awaited decoding and fonts. No failed requests or page errors in the 60 page visits. Visually checked the mobile project directory and desktop sponsor grid.

## All-page resource audit

Values below are decoded same-origin resource bodies in decimal KB, rounded to one decimal. They include below-the-fold images after scrolling, fonts, CSS and external script files. They exclude the HTML document and embedded data URLs. These are reproducible payload observations, not Lighthouse scores or real-user load-time measurements. The local static server does not model production compression, caching, latency or analytics after consent.

| Page                         | 390px | 768px | 1440px |
| ---------------------------- | ----- | ----- | ------ |
| `/about.html`                | 136.8 | 136.8 | 136.8  |
| `/contact.html`              | 88.5  | 88.5  | 88.5   |
| `/index.html`                | 365.6 | 374.9 | 374.9  |
| `/projects.html`             | 248.6 | 248.6 | 248.6  |
| `/projects/esac.html`        | 93.4  | 93.4  | 93.4   |
| `/projects/helia.html`       | 129.5 | 129.5 | 156.3  |
| `/projects/invictus.html`    | 101.2 | 101.2 | 101.2  |
| `/projects/isam.html`        | 102.2 | 102.2 | 102.2  |
| `/projects/little-john.html` | 105.8 | 105.8 | 117.0  |
| `/projects/medlab.html`      | 118.9 | 118.9 | 143.8  |
| `/projects/nrc.html`         | 100.9 | 100.9 | 100.9  |
| `/projects/preburner.html`   | 107.6 | 107.6 | 121.5  |
| `/projects/rovin.html`       | 92.4  | 92.4  | 92.4   |
| `/projects/sampo.html`       | 110.8 | 110.8 | 110.8  |
| `/projects/siderus.html`     | 100.8 | 100.8 | 100.8  |
| `/projects/stark.html`       | 105.4 | 105.4 | 105.4  |
| `/projects/vector.html`      | 108.8 | 108.8 | 110.6  |
| `/projects/vesper.html`      | 106.0 | 106.0 | 106.0  |
| `/projects/vigil.html`       | 106.0 | 106.0 | 106.0  |
| `/sponsors.html`             | 266.0 | 266.0 | 266.0  |

Re-run the regression checks with `npm run build && npx playwright test tests/browser/performance.spec.ts`. The tests scroll through images and sum unique selected response bodies, so cached duplicates are counted once. Thresholds leave room for minor asset changes while preventing the original oversized downloads from returning.

## Activities follow-up after merging current dev

The original audit above predates the Activities merge. The populated Activities
page has now been tested separately with the existing nine-post snapshot. No
paid Apify import or database change was needed for these measurements.

The original JPEG previews totalled 2,660,664 bytes at every viewport. Astro now
generates local WebP previews with responsive width candidates and square crops
matching the existing card layout. The first post image is eager/high priority;
subsequent previews remain lazy. No client JavaScript was added.

| Viewport (DPR 1) | Before          | After         | Reduction |
| ---------------- | --------------- | ------------- | --------- |
| 390px            | 2,660,664 bytes | 151,900 bytes | 94.3%     |
| 768px            | 2,660,664 bytes | 79,150 bytes  | 97.0%     |
| 1440px           | 2,660,664 bytes | 79,150 bytes  | 97.0%     |

These totals sum the nine selected image response bodies after scrolling to and
decoding every preview. They exclude HTML, fonts and other resources. The images
were loaded in fresh Chromium contexts with a 900px viewport height. The largest
selected preview was 45,504 bytes at 390px and 21,096 bytes at 768/1440px. This is
a payload comparison, not a real-user timing claim; high-density screens select
larger variants.

Red/green verification: a fixture test initially failed because the first image
was lazy and responsive candidates were absent. It now verifies priority, width
candidates, breakpoint hints and preserved referrer policy. All six fixture tests
pass, including keyboard disclosure with JavaScript disabled. The browser suite
also checks real generated previews when a snapshot exists: they must load from
the website, use WebP and stay below 300 KB each, including mobile high-DPR output.
The populated build passed all 110 browser tests. Astro check reports zero errors,
warnings or hints. Mobile and desktop screenshots were inspected after decoding
every image. See `instagram-setup.md` for the new build-time CDN dependency and
preview retention behaviour.

## Final review before merging into dev

Reviewed the remaining layout, header/footer, navigation and hero scripts,
contact/about pages, project detail pages, font loading, analytics loading and
production output. The prior directory, sponsor and Activities optimisations
were left unchanged. Astro check reported no errors, warnings or hints; there
were no outstanding diagnostic recommendations to apply.

Found one additional issue in the previously untouched project detail template:
its `51vw` image sizing hint continued to grow after the page reached its maximum
width. The hint now uses `min(48vw, 766px)` above the mobile breakpoint. This
conservatively covers the image column while respecting the layout cap; mobile
keeps its existing `90vw` hint. Existing width candidates and quality are retained.

A production-browser test at 2560×1440, DPR 1, failed against the old output:
the HELIA image downloaded 78,888 bytes, exceeding a 75 KB budget. After the
change the browser selected the 960px candidate at 67,844 bytes, a 14.0% reduction.
The test also verifies that the selected candidate covers the rendered width.
This is a single-image payload result on a wide screen, not an overall page-speed
claim.

Kept the remaining code as-is: there are no hydrated UI frameworks or embeds,
navigation is a small native-details enhancement, analytics scripts are deferred,
fonts are local WOFF2 with swap and a primary-font preload, and the homepage
scroll handler already batches updates. Astro's [font guidance](https://docs.astro.build/en/guides/fonts/)
provides a managed alternative, but replacing the existing local subset setup
would add migration work without an established payload benefit. Prefetching
would add requests rather than remove current page work, so it was not enabled.
