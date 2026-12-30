# Prime Podcast Edit — Admin workspace

This folder contains the first visual scaffold for the private administration website.

## Current state
- Dashboard layout and navigation are in place.
- Sections are placeholders only: Overview, Inquiries, Our Work, Packages, Payments and Website Settings.
- No customer data is collected or stored by this scaffold.
- There is no authentication yet. Do not publish this folder as a usable admin site until server-side access control is implemented.

## Required before launch
1. Configure GitHub OAuth (or a GitHub App) with a server-side callback.
2. Store OAuth credentials and tokens only in hosting-provider environment variables.
3. Enforce an allowlist for the administrator account on the server; hiding the URL is not access control.
4. Add server-side API routes for reading/writing the shared website content and business records.
5. Connect the public website to the shared content source.
6. Add privacy-conscious visitor analytics and inquiry storage.
7. Test unauthorized access, writes, and public-page rendering before launch.

## Hosting
Deploy this directory as a separate project with admin as its root directory only after authentication and API routes are ready.