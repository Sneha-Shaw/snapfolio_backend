# portfolio-api

Express + MongoDB API shared by two frontends:

- **portfolio-site** — the personal portfolio, served at `/` (dev: http://localhost:5173)
- **portfolio-builder** — the admin app where the portfolio is created and edited (dev: http://localhost:5174)

Both origins must be listed in `CLIENT_URL` (comma-separated). `SITE_URL` is the personal site's origin, used for sitemap URLs.

## Accounts and portfolios

- **super_admin** — runs the platform (`npm run create:admin` makes one). Its portfolio is the one portfolio-site shows (or set `SITE_OWNER_EMAIL`). Manages accounts via `GET/PATCH /api/users`.
- **user** — created by `POST /api/auth/subscribe` (simulated checkout: card is validated, never charged or stored beyond brand + last 4) and signed straight in.

Every account has its own profile, projects, experience, education, technologies and links. Reads without a session return the site owner's portfolio; the builder sends `?scope=mine` to read the signed-in account's. On boot, data from before accounts existed is assigned to the site owner and old `admin` roles become `super_admin`.

**Sharing:** every account has a `username` (chosen at signup; generated once for older accounts on boot) and a `portfolioPublic` flag, off by default. `?site=<username>` reads that account's portfolio when it's public, or when the request comes from the owner's own session. `GET /api/account/username/:username` checks availability (works signed out, rate-limited); `PATCH /api/account/sharing` updates username / public.

**Link previews:** `GET /s/<username>` (outside `/api`) is the link the builder's Share dialog hands out. It returns Open Graph / Twitter card tags — name, headline, bio, a project or profile image — for LinkedIn, WhatsApp, Slack, X…, then forwards people to `<APP_URL>/p/<username>`. Private or unknown usernames get a generic, `noindex` card. Set `APP_URL` to portfolio-builder's public origin. To serve share links from the app's own domain, proxy `/s/*` to this API and set the builder's `VITE_SHARE_URL`.

**Plans** (`src/config/plans.ts`, served at `GET /api/plans`, prices in INR): a 30-day free trial (no card), then Monthly (₹499) or Yearly (₹4,990). Every plan has full access. When a trial (or canceled plan) ends the account can still sign in, read its data and pay (`POST /api/account/subscription`), but edits return **402** and its shared link goes offline until it picks a plan. Paid plans renew automatically (checkout is simulated). `PATCH /api/account/subscription` schedules a Monthly ↔ Yearly switch for the next renewal (no charge; the current plan clears it); `POST …/subscription/cancel` stops renewal with access until the period ends; `POST …/subscription/resume` undoes that before the end. Super admins never need a plan. On boot, accounts on the retired Starter/Pro/Studio plans move to Monthly.

**Onboarding:** the account's `profession` (`PATCH /api/account/profession`) — the builder leads with designs made for it.

```sh
cp .env.example .env   # then fill in MONGODB_URI, JWT_SECRET, …
npm install
npm run dev
```
