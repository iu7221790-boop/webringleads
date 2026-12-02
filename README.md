# WeBringLeads — Cloudflare Pages + D1 + Admin panel (free, commercial use allowed)

Everything on the site lives in a D1 database and is editable at **`/admin`**: homepage text, plans, portfolio, FAQs, colours, hero image, SEO, GEO (local + AI), Privacy/Terms, blog posts, and enquiries.

Project layout: `public/` = static files (output folder) · `functions/` = server code (pages, API, sitemap, robots, llms.txt) · no build step.

## Part 1 — GitHub
1. github.com → sign up → **New repository** (`webringleads`, Private) → Create.
2. Unzip this project. On the repo page click **uploading an existing file** and drag in the **contents** of the folder: `functions`, `public`, `package.json`, `README.md`. **Commit changes.**
   `functions` and `public` must be at the top level of the repo.

## Part 2 — Cloudflare Pages
1. dash.cloudflare.com → sign up (free).
2. **Workers & Pages → Create application → Pages tab → Connect to Git** (if you only see "Workers", look for the link "Looking to deploy Pages? Get started"). Authorise GitHub and pick your repo.
3. Build settings: **Framework preset: None** · **Build command: (leave empty)** · **Build output directory: `public`** → **Save and Deploy**.
4. The first load shows "Site is almost ready" until Part 3 is done.

## Part 3 — Free database (D1)
1. **Storage & databases → D1 SQL database → Create database** → name `webringleads` → Create.
2. Open your Pages project → **Settings → Bindings → Add → D1 database** → Variable name must be exactly **`DB`** → select `webringleads` → Save (for Production).
3. No SQL to run — tables and starter content (including your 4 blog posts) are created automatically on first visit.

## Part 4 — Admin password
1. Pages project → **Settings → Variables and Secrets → Add** → name `ADMIN_PASSWORD`, type **Secret**, value = a long password → Save.
2. **Deployments → latest deployment → ⋯ → Retry deployment** so the binding and password take effect.
3. Open `https://your-project.pages.dev/admin` and sign in.

## Part 5 — Your Hostinger domain
Cloudflare Pages needs the domain on Cloudflare's DNS (this is what makes both `yourdomain.com` and `www` work, free HTTPS included).
1. Cloudflare dashboard → **Add a domain** → enter your domain → choose the **Free** plan. Cloudflare scans and copies your existing DNS records.
   **Check the copied records, especially MX/TXT records if you use Hostinger email**, so email keeps working.
2. Cloudflare shows two **nameservers**. In Hostinger hPanel → **Domains → your domain → DNS / Nameservers → Change nameservers** → paste both → Save. Propagation takes 5 minutes–a few hours.
3. When the domain shows "Active", open your Pages project → **Custom domains → Set up a custom domain** → add `yourdomain.com`, then `www.yourdomain.com`. Cloudflare creates the DNS records and HTTPS automatically.
4. In `/admin → SEO` set **Canonical** to your main address (e.g. `https://www.yourdomain.com`).
5. Add the site to Google Search Console, paste the verification code in **SEO → Verification**, submit `/sitemap.xml`.

## What the admin controls
Homepage sections · Settings (brand, social, colours/fonts, hero image, calculator, chat, cookie text, Privacy/Terms) · **SEO** (title, description, canonical, share image, noindex, Search Console, Analytics, custom head, Google preview + checklist) · **GEO** (address, map position, phone, hours, areas served, AI-crawler allow/block, `llms.txt` intro) · Blog · Enquiries (status + CSV).
Auto-generated from the database: `/sitemap.xml`, `/robots.txt`, `/llms.txt`, JSON-LD (business, website, FAQ, offers, blog posts, breadcrumbs). Edits go live within ~30 seconds.

## Images
Add image files to the `public/` folder on GitHub (Add file → Upload files), then use `/filename.jpg` in the admin (Hero image, SEO share image) — or paste a full `https://` URL.

## Optional environment variables
`RESEND_API_KEY` + `NOTIFY_EMAIL` (+ `FROM_EMAIL`) → email each new enquiry. `WEBHOOK_URL` → forward to Slack / Zapier / Google Sheets.

## Free-plan limits (comfortable for a business site)
Pages Functions: 100,000 requests/day · D1: 5 GB storage, 5 million reads and 100,000 writes/day. Commercial use is allowed.

To reset all content: **Admin → Advanced (JSON) → Reset everything to defaults.**
