# QuickLinks 🌹

A modern file-sharing SaaS with a rose, white, and black design. Built with Next.js App Router, Supabase Auth + PostgreSQL, and private Cloudflare R2 object storage.

**Status: initial working application source; not yet verified in a live environment.** This is a foundation, not full LinkInSeconds parity. Follow setup below before using the app publicly.

## Implemented in source

- Responsive landing page, pricing, FAQ, terms/privacy drafts.
- Email magic-link and Google OAuth authentication.
- Private account dashboard, upload interface, file search, and storage usage.
- Direct-to-R2 uploads with progress, metadata reservations, size/MIME allowlists, free-plan storage quota, and completion verification.
- Public links, custom slugs, mobile-friendly viewer for PDF/image/audio/video/text, attachment fallback.
- Password protection, expiry, view limit, enable/disable, download toggle.
- Views/downloads, event history, 14-day basic visualization.
- QR code download, file deletion, abuse reporting, cleanup endpoint.
- Ownership checks and RLS policies.

## Launch blockers / limitations

- **No antivirus scanning or human moderation console.** Uploads are not malware scanned; avoid opening to the general public until these are implemented. The abuse reporting endpoint records reports but is not rate-limited.
- No real paid subscriptions. Prices on the site are hypothetical.
- No albums, file requests, WebRTC transfer, HTML hosting, static site deployment, PDF editing, teams, browser extension, advanced analytics, email notifications, custom domains, API keys, watermarking or media editing.
- Download controls do not constitute DRM. Short-lived object URLs can be retained until expiry.
- Free-plan only: 10 MiB per file, 100 MiB total; higher plan infrastructure not implemented.
- Supabase Auth limits/rate protection, security/privacy legal review, backups, monitoring and production deployment must be configured.
- Build/typecheck and live acceptance are **not yet verified**.

## Requirements

Node.js >= 20, npm, a Supabase project, a private Cloudflare R2 bucket, optional Vercel.

## Local setup

```bash
npm install
cp .env.example .env.local
# Add your credentials to .env.local, never commit it.
npm run dev
```

Open http://localhost:3000.

### Supabase

1. Project Settings → API → copy project URL, **anon** key, and **service_role** key.
2. SQL Editor → run `supabase/migrations/001_init.sql`, then `002_reports.sql`.
3. Authentication → Providers → enable Email OTP. Configure your domain's **Site URL** and add `http://localhost:3000/auth/callback` and `https://YOUR_DOMAIN/auth/callback` under redirect allowlist.
4. Enable Google provider only after creating Google OAuth credentials in Google Cloud and configuring the provider's OAuth redirect URL (as provided by Supabase).
5. Keep service_role key server-only. Never use the Supabase service key in a browser or in a `NEXT_PUBLIC_` variable.

### Cloudflare R2

1. Create bucket `quicklinks-files`; keep it **private**.
2. Create an R2 API token with object read/write/delete access limited to this bucket.
3. Enter account ID, access-key ID, secret-access key and bucket name in `.env.local`.
4. Add an R2 bucket CORS policy permitting your exact front-end origin and `PUT` uploads with `Content-Type` request header. Example policy:

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://YOUR_DOMAIN"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["Content-Type"],
    "ExposeHeaders": ["ETag"],
    "MaxAgeSeconds": 3600
  }
]
```

### Deployment

1. Import the GitHub repository into Vercel.
2. Set all `.env.example` keys in Vercel Environment Variables, replacing localhost with the production origin.
3. Deploy, configure Supabase Auth redirects, and update R2 CORS with the exact production domain.
4. Configure `CRON_SECRET` and call `POST /api/cleanup` with `Authorization: Bearer <CRON_SECRET>` from your scheduler daily; it cleans abandoned pending uploads older than one day.
5. Run `npm run build` and manual end-to-end upload, share, expiry, access, delete, permission and abuse tests.
6. Add malware scanning, abuse throttling, content moderation review, operational alerts and legally appropriate policy documents before opening public registrations.

## Environment variable reference

| Variable | Required | Purpose |
| --- | --- | --- |
| NEXT_PUBLIC_APP_URL | Yes | Public site origin |
| NEXT_PUBLIC_SUPABASE_URL | Yes | Supabase URL |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Yes | Public Supabase API key |
| SUPABASE_SERVICE_ROLE_KEY | Yes | Private backend DB access |
| R2_ACCOUNT_ID | Yes | R2 account |
| R2_ACCESS_KEY_ID | Yes | R2 scoped credentials |
| R2_SECRET_ACCESS_KEY | Yes | R2 scoped credentials |
| R2_BUCKET | Yes | Private file bucket |
| R2_SIGNED_URL_TTL | Optional | Signed view link validity |
| CRON_SECRET | For cleanup | Secret used by your scheduler |

## Next releases

- Phase 2: albums, multi-file collection links, file requests, additional analytics, share-preview customization, browser paste and safer processing pipeline.
- Phase 3: payment integration, real paid quota enforcement, file replacement/versioning, custom branding and domains, team sharing.
- Phase 4: static website hosting with isolated origins, advanced media/PDF editor, WebRTC sharing, API/SDK, browser extension and MCP.

For issues and development, see the repository's history.
