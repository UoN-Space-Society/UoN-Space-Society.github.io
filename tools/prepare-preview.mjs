import { writeFile } from 'node:fs/promises';

// Run after Astro builds. Keep these changes in dist, never in public/.
// Cloudflare Access supplies authentication; noindex is not access control.
await Promise.all([
  writeFile('dist/analytics-config.js', "window.SPACE_ANALYTICS_ID = '';\n"),
  writeFile('dist/robots.txt', 'User-agent: *\nDisallow: /\n'),
  writeFile(
    'dist/_headers',
    '/*\n  X-Robots-Tag: noindex, nofollow, noarchive\n',
  ),
]);
console.log('Preview output: analytics disabled; search indexing blocked.');
