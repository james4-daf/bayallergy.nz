# Bay Allergy website

One single-page site for Bay Allergy, Tauranga, with a launch switch. A small script with no dependencies (`build.mjs`) turns `src/` and `public/` into `dist/`, and `vercel.json` tells Vercel to run it.

- `site.config.mjs`: the launch switch and other settings
- `src/index.html`: the whole page (FAQ, steps and "why choose" content are arrays in the script at the bottom)
- `public/`: logo assets, clinician photos, `robots.txt`, `sitemap.xml`

Preview locally: `node build.mjs`, then open `dist/index.html`. Add `--launched` to see the launched site.

## To launch

Change `launched: false` to `launched: true` in `site.config.mjs` and push. The coming soon section goes, and "Register your interest" becomes "Get started" with the questionnaire link.

## Before-launch and after-launch wording

Text that differs is wrapped in `<!--before-->…<!--/before-->` or `<!--launched-->…<!--/launched-->` (`/*before*/` and so on inside CSS and scripts). Everything else is shared, so it is edited once. The part that isn't in use is left out of the built page.

## Collecting emails

"Register your interest" posts to a MailerLite embedded form. Copy the account and form numbers from its embed code into `site.config.mjs`. Turn reCAPTCHA off on that form in MailerLite, or it will refuse sign-ups from this page.
