# Portfolio site

The code in this repository is the portfolio. The root `README.md` stays the GitHub profile page.
It runs on Cloudflare Workers, built with [vinext](https://github.com/cloudflare/vinext) (the Next.js API on Vite).

## Run it

```sh
npm ci
npm run dev       # local development
npm run build && npm run preview   # the built Worker, locally
npm test          # admin sign-in and save flow against a fake GitHub
```

## Deploy on Cloudflare

In the Cloudflare dashboard: **Workers & Pages → Create → Import a repository** and pick this repository.

- Project name: `moovendhan-v` (matches `cloudflare.config.ts`)
- Build command: leave empty
- Deploy command: `npm run deploy` (builds, then deploys)
- Production branch: `main`

Or deploy from your computer: `npx cf auth login`, then `npm run deploy`.

## Set up the admin sign-in (once)

1. Create an OAuth app at <https://github.com/settings/developers>. Set **Authorization callback URL** to
   `https://<your domain>/api/auth/callback`.
2. Put the app's client ID in `cloudflare.config.ts` (`GITHUB_CLIENT_ID`). In the Worker's
   **Settings → Variables and Secrets**, add `GITHUB_CLIENT_SECRET` and `SESSION_SECRET` (32 or more random
   characters), each with the type **Secret**.
3. Open `https://<your domain>/admin`.

## Blog and photos

New posts on the blog appear by themselves, from its public feed. Photos in `public/uploads` and `public/images` are
served from this repository through jsDelivr, so this repository must stay public.

## Facts for search engines and AI tools

`lib/facts.ts` holds the answers on `/about` and in `/llms.txt`. They use `content/site.json`, so most of them follow an edit there. Add a new
app to the list in that file.

## Edit the site

Sign in at `/admin`, change what you want and press **Save changes**. That makes one commit on `main` with
`content/site.json` and any new images (in `public/uploads/`), and Cloudflare rebuilds. Only the account named in
`ADMIN_GITHUB_LOGIN` (default `moovendhan-v`) can sign in. `main` must allow direct pushes.

The sign-in asks for GitHub's `public_repo` permission, which covers all your public repositories. The token is kept
only in an encrypted, HTTP-only cookie for eight hours.

See `.env.example` for every setting. For local runs, copy it to `.dev.vars`.

## Search engines

`/sitemap.xml` says when the files of each page last changed (`lib/page-dates.mjs`). Once a day, a job in the Md2Magic repository (`indexnow.yml`) sends the pages that changed to Bing and others. They know that it comes from the owner by the key at `/cybertechmind-sites-indexnow.txt`, which is not a secret. Google reads the sitemap itself.
