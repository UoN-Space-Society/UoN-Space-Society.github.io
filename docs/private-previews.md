# Private development previews

The public website stays on GitHub Pages, built from `main`. Cloudflare Pages
hosts development previews separately. Push commits to a branch to update its
preview; local uncommitted changes are never deployed.

## Hosting configuration

- Repository: `UoN-Space-Society/UoN-Space-Society.github.io`.
- Build command: `npm run build:preview`.
- Output directory: `dist`.
- Node version: `22.23.4` or newer (set `NODE_VERSION` in Cloudflare).
- Use the same preview build command for both Cloudflare environments.
- Enable branch previews for `dev` and feature branches.
- Keep the GitHub Pages workflow unchanged.

The preview build disables the live GA4 ID and writes `robots.txt` and an
`X-Robots-Tag` header into `dist`. These discourage indexing; they do **not**
make a site private. Cloudflare Access must protect the site before it is used.
Do not copy production credentials into Cloudflare: the checked-in Instagram
snapshot can be used without a Supabase or Instagram API key.

## Add another developer

1. Open Cloudflare and select the account that owns the Pages project.
2. Open **Zero Trust → Access controls → Applications**.
3. Select the Access application for the preview project, then **Policies**.
4. Edit its **Allow** policy. Under **Include**, choose **Emails** and enter each
   developer's exact email address. Save the policy.
5. Apply the same allowlist to the application protecting the project's base
   `pages.dev` address, if it has a separate application.
6. Developers open the preview URL and authenticate using an enabled login
   method. For email codes, enable **One-time PIN** in the Zero Trust login
   methods if needed.
7. Verify a signed-out visitor cannot see either the page or its image URLs.

Use exact email addresses, not an `Everyone` rule. Removing a developer from the
GitHub repository does not remove an email-based Access rule: remove their
address from Access too and revoke active sessions when appropriate. Access to
view previews does not require giving the developer Cloudflare administrator
permissions.

## Protect every address

In **Workers & Pages → project → Settings → General**, enable the preview access
policy. Cloudflare initially protects preview subdomains, not the base project
address. Protect the base address with a second Access application as well.
Before the first deployment, check protection for both:

- `<project>.pages.dev`
- `*.<project>.pages.dev` (branch aliases and individual deployment URLs)

For the documented procedure, see:

- https://developers.cloudflare.com/pages/configuration/preview-deployments/
- https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain

## Local checks

```sh
npm ci
npm run check
npm run build:preview
```

`npm run build` still produces the ordinary public website. Never upload a local
folder containing `.env`, `.git`, or source credentials; deploy only `dist`.
