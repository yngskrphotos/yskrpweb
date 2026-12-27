# YNGSKRPHOTOS

Photography portfolio for **www.yngskrphotos.com**. Next.js static export for GitHub Pages, with a separate authenticated Sanity Studio. Sanity project ID: `rp9ugv1h`, dataset: `production`. Formspree endpoint: `https://formspree.io/f/xqpbwyrb`.

## Quick start (local preview)

Use Node 22 or newer (Node 22 LTS recommended).

```bash
npm ci
NEXT_PUBLIC_SANITY_ENABLED=false npm run dev
```

Open http://localhost:3000. This preview displays eight project covers in Selected Work. Click a cover to see the full collection of photographs (59 photographs altogether), without needing a Sanity connection. Photographs are web-sized WebP files; keep the original full-resolution files in your original ZIP. The production site uses the **published Sanity photographs only**. No database server, Next.js server, or Resend key is required.

## 1. Prepare Sanity

1. In https://www.sanity.io/manage open project `rp9ugv1h`. Create a dataset called **production** if it does not exist. Select **public** dataset visibility because the static website needs unauthenticated read access.
2. In the project's API settings → CORS origins, add `https://www.yngskrphotos.com`, `https://yngskrphotos.com` (if you use the bare domain), and `http://localhost:3000` for local testing. Leave credentials **off** on these read-only public-site origins.
3. Make sure you have permission to publish every supplied photograph, especially any showing school pupils/under-18s. Remove any photo you do not have permission for before uploading or hosting it. The starter images come from your eight folders, sorted into Sports and Events.

### Import photos, categories, projects and website settings once

The import is retry-safe for existing published documents and does not overwrite existing photos or settings. It uploads the resized image files and sets up category/project references. It can take a few minutes.

In Sanity Manage → API → Tokens, create a temporary write-capable token (Editor/Administrator as available). **Never share this token, put it into NEXT_PUBLIC variables, or commit it to GitHub.**

From this repository root on your Linux computer:

```bash
read -rsp "Temporary Sanity token: " SANITY_WRITE_TOKEN; echo
export SANITY_WRITE_TOKEN
npm run import:content
unset SANITY_WRITE_TOKEN
```

Once successful, revoke the temporary token in Sanity Manage. If an import fails, rerun with a valid token; existing published photo documents will be skipped. Do not run the seed after intentionally deleting documents: it can recreate missing starter documents.

## Synchronise an existing imported portfolio (one time only)

If you rearranged `content/photos.json`, `content/projects.json` or the categories in
`content/site.json` after the first import, the existing Sanity records will not
change automatically. **Do not run the import again just to reorder existing photos.**

From the repository root, use a temporary Editor API token (no token in Git).
On Zsh (the usual shell on your current Linux setup):

```zsh
read -rs "SANITY_WRITE_TOKEN?Paste your Sanity token: "
export SANITY_WRITE_TOKEN
npm run sync:content
```

On Bash, use `read -rsp "Paste your Sanity token: " SANITY_WRITE_TOKEN; echo` instead of the first line.

The first sync is a read-only preview. Check the listed changes. When satisfied:

```sh
npm run sync:content -- --apply
unset SANITY_WRITE_TOKEN
```

The sync updates category and collection assignments, local display order, project
names/stories/covers and category names/order. It creates missing categories or
projects when needed. It does not re-upload or delete photographs, change their
image assets, titles, captions, visibility or the site settings. New Studio-only
photos are not changed. It uses the stable IDs from the first import, and stops
before writing if a required photo is missing, a matching document has an
unpublished draft that would be changed, or the local data is ambiguous.
It saves private metadata in `sanity-sync-backup-*.json` before applying and
uses revision checks to reject concurrent edits. Keep that backup private.
If the supplied JSON no longer matches what you want, edit your local copies
before previewing the sync. Do not run it again after moving to everyday Studio editing.

## 2. Your private editing dashboard

From the project root:

```bash
cd studio
npm ci
npm run login
npm run dev
```

Visit http://localhost:3333, sign in with your Sanity account, and check the imported content. You can edit the schema code locally if desired. To deploy the Studio to Sanity's own hosting:

```bash
npm run deploy
```

Select a unique Studio hostname when prompted, then bookmark the URL shown (normally `https://YOUR-CHOSEN-NAME.sanity.studio`). The admin is not linked from the public website; only authorized project members can edit it. Sanity handles authentication. The Studio login page itself may be discoverable, but no public user can edit content without authorization. Do not add untrusted members or grant public-site credentials.

### Day-to-day editing

- **Photographs:** New → upload an image → enter title and a meaningful alt description → select category → optionally select project and add caption → Publish.
- **Projects / shoots:** New → title → Generate URL identifier → write story → optionally select a cover photograph → Publish. Select that project in your photo documents. New projects with photographs automatically appear in Selected Work as one cover card, with a photograph count. Choose the project’s Cover photograph to control its homepage thumbnail. Use Display order to prioritise projects. The homepage initially displays up to eight collections, with a View more collections button when more are available. Photographs without a project automatically form a collection by category.
- **Categories:** add, rename, reorder or hide categories. Lower display-order numbers appear first.
- **Website, services & contact:** tabs for brand and hero, About, services/prices, contact and testimonials. Clear the testimonials array to hide the section. Upload your real About portrait here; none was identified in the starter folders, so this section is currently text-only.
- Toggle **Hide from website** or unpublish to remove items from the gallery. Public dataset content is readable through Sanity's APIs; the Hide switch only hides an item in the website UI. Unpublish material that should not be public, and delete unused public image assets as necessary. Never store private client information or restricted photos in this public dataset.
- On Publish, changes are read by the website automatically. The website queries the published Sanity API directly (not the query CDN): reload the page, return to the tab, or wait for its one-minute refresh. Image CDN delivery remains in use. No GitHub commit or site rebuild needed for normal content edits.

## 3. Formspree

Form endpoint `https://formspree.io/f/xqpbwyrb` is configured. Log in to Formspree, confirm the form is active, verify `rvphotography2010@outlook.com` as its receiving address, and add the website domain restriction if available. Verify spam settings and consent wording. Send a genuine test enquiry from the published site and confirm receipt in the inbox. The site does not contain mail API secrets. The public email address provides another way to get in touch. Changing the displayed contact address via the Studio does **not** change Formspree's destination; update it in Formspree too.

## 4. GitHub Pages deployment

1. Back up your existing GitHub repository. Copy the new project's **contents** into the repo root, keeping your existing Git history, not the surrounding directory. Replace old files with the updated files, including the compatibility route in `app/work/[slug]/` (now forwards old links to the live Sanity gallery). The old `public/admin/config.yml` can be removed; `public/admin/index.html` now links to Sanity instead of loading Decap. The legacy contact API source is retained, but GitHub Pages uses the existing Formspree form rather than a server route. Replace the old `public/photos/` placeholders with the new seed files locally. This clean source package contains the web-sized seed photographs but not original master photos, dependencies or build output. Retain your original photo archive separately. Do not commit `node_modules`, `.next`, `out`, `.env.local`, or API tokens. The studio folder can be in the repo; it is not exported to the public website.
2. The seed photos are needed only for the initial import/local preview. After the import, if using a **public repository**, keep the `public/photos` folder locally instead of committing it (the supplied .gitignore excludes it) (and do not commit the original master photos). The GitHub Actions workflow already removes starter photo files from the exported public artifact, but files committed to a public repository remain accessible there.
3. In GitHub → repository → Settings → Pages, select **GitHub Actions** as the build source. Retain custom domain `www.yngskrphotos.com` and the existing DNS configuration. The included `public/CNAME` contains the same domain. Enable HTTPS when available.
4. Commit and push to `main`. If your default branch is different, change the workflow's branch name. Open Actions and check that “Deploy GitHub Pages” has completed.
5. Visit your site and test navigation, gallery filters, project URLs, mobile layout, Formspree receipt, and published Sanity edits.

For a local production build: `npm run build`, then serve the `out/` folder using `python3 -m http.server 3000 --directory out`. If Sanity is not seeded you will see an empty online gallery (not broken placeholder images); seed the dataset first or preview with `NEXT_PUBLIC_SANITY_ENABLED=false`.

## Files & configuration

- `app/`, `components/` and `lib/`: website UI, legal pages, client-side Sanity read integration.
- `studio/`: authenticated editing dashboard, separate from public deployment.
- `scripts/import-content.mjs`, `content/` and `public/photos/`: first-time import and offline preview sources.
- `public/brand/`: logo, touch icons and sharing image; `public/favicon.webp`: supplied tab icon; `public/favicon.ico`: compatible browser fallback.
- `.env.example`: public configuration defaults. You can copy it to `.env.local` for overrides.
- `.github/workflows/pages.yml`: static GitHub Pages deployment.

The existing terms content is retained and the privacy text was updated to name the new providers; please review the actual retention, consent, privacy and booking arrangements before launch. The site has no client payment or private client-gallery functionality.
