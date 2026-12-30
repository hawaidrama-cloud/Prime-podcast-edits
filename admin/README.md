# Prime Podcast Edit — Admin workspace

## Connected infrastructure
- Supabase project: `prime-podcast-edit`
- Project ref: `ttjgcvzijqjkybyjxtxt`
- Region: `ap-south-1` (Mumbai)
- Database migration: `initial_admin_dashboard_schema`
- RLS is enabled on all dashboard tables. Business records are readable/writable only by an active row in `public.admin_users`.
- Public visitors can submit inquiry records, read published portfolio/packages and record anonymous page views.
- The dashboard uses only the Supabase publishable key in browser code. Never add a service-role/secret key to this repository.

## Dashboard sections
- Overview: live database counts and recent inquiries.
- Inquiries: review submissions and update follow-up status.
- Our Work: create, publish/unpublish and delete video entries.
- Packages: create, publish/unpublish and delete packages.
- Payments: manually track paid/pending/overdue amounts.
- Website Settings: store business contact settings.

## Required owner setup before login
1. In GitHub, create an OAuth App for this site.
   - Homepage URL: `https://hawaidrama-cloud.github.io/Prime-podcast-edits/`
   - Authorization callback URL: `https://ttjgcvzijqjkybyjxtxt.supabase.co/auth/v1/callback`
2. In Supabase Dashboard → Authentication → Providers → GitHub, enable GitHub and enter the OAuth Client ID and Client Secret. Keep the client secret inside Supabase only; do not put it in GitHub or browser code.
3. Open `https://hawaidrama-cloud.github.io/Prime-podcast-edits/admin/` after GitHub Pages is publishing this repository. Sign in with the intended owner GitHub account. The dashboard will show that account's Supabase user UUID because it is not yet allowlisted.
4. The owner must provide that UUID to the project maintainer. The maintainer then inserts exactly that UUID into `public.admin_users` (active=true). Only then will the dashboard grant access. Never auto-authorise the first person who signs in.
5. Configure the Supabase Auth Site URL and allowed redirect URL to the admin URL above.

## Important limitations
- The GitHub Pages deployment itself must be enabled and publishing the `main` branch root. This repo may still need deployment configuration.
- Portfolio and package management currently writes to Supabase; public pages still contain existing hardcoded sections until the public rendering code is connected to these tables.
- The website visit counter is privacy-light and records page path, referrer, random session token and timestamp; it does not collect names, email addresses or precise location.
- Inquiry form submission must be wired to the database before website inquiries will appear here. Existing WhatsApp inquiry behaviour may still be active.
- This is a static GitHub Pages admin front end backed by Supabase RLS. The OAuth provider and allowlisted admin UUID are mandatory before it is usable.
- Free-tier limits and provider policies can change. No paid plan was selected or intentionally enabled.
