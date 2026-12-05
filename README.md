# Manufacturing Edge Digital (DIGITAL EDGE)

Bilingual (Arabic/English) company website built with **Vinext** (Next.js App Router on Vite) running on **Cloudflare Workers** with D1 and R2.
Full Arabic guide: [README-AR.md](README-AR.md). Launch report: [docs/LAUNCH-REPORT-AR.md](docs/LAUNCH-REPORT-AR.md).

## Run locally

Requires Node.js 22.13+ (tested on Node 24).

```powershell
npm.cmd ci
npm.cmd run setup:local     # creates the local D1 database and .dev.vars from .dev.vars.example
npm.cmd run dev             # http://localhost:5173
```

`.dev.vars` (never committed) holds local settings. With `EMAIL_PROVIDER=log` forms work end to end and the full email is printed in the server terminal instead of being sent.

### If the site does not open

- Run the commands in the folder that contains `package.json` (Windows "Extract All" creates a nested folder with the same name).
- If port 5173 is busy (an older copy still running), `npm run dev` now picks the next free port and prints the link to open, e.g. `http://localhost:5174`.
- `memory allocation ... failed`: the computer is out of memory, usually because old dev servers are still running. Close old terminals that ran `npm run dev` (or restart), then start one server.
- npm 11's `install-scripts not yet covered by allowScripts` warning during `npm ci` is harmless; the required binaries are installed.

## Environment variables

Names only are listed in [.env.example](.env.example). Email setup step by step: [docs/EMAIL-SETUP-AR.md](docs/EMAIL-SETUP-AR.md).

| Variable | Purpose |
|---|---|
| `EMAIL_PROVIDER` | `resend` in production, `log` for local development only |
| `EMAIL_API_KEY` | Resend API key (`re_...`) — **secret**, server only |
| `EMAIL_FROM` | Sender, e.g. `Digital Edge <noreply@your-domain.com>` |
| `EMAIL_TO` | Recipient(s); defaults to the company email in `config/contact.ts` (`digitaledge.sa2026@gmail.com`) |
| `CHAT_EMAIL_POLICY` | `important` (default), `all` or `off` — when assistant messages are emailed |
| `SITE_URL`, `ALLOW_OWNER_BOOTSTRAP`, `TRUST_IDENTITY_HEADERS`, `ADMIN_FRAME_ANCESTORS` | Existing hosting/admin settings (see `docs/DEPLOYMENT-GUIDE-AR.md`) |

## Where things live

| Area | Files |
|---|---|
| Interface text (AR/EN) | `locales/ar.json`, `locales/en.json` — used as `t('section.key')` |
| Language system | `proxy.ts` (request language), `shared/site/language.ts`, `shared/site/LanguageProvider.tsx`, `shared/site/messages.ts` |
| Content (services, projects, FAQ) | `content/` (single source for the site, admin and assistant) |
| Contact details / WhatsApp | `config/contact.ts` |
| Forms | `features/contact/InquiryForm.tsx`, `features/assistant/TeamMessageForm.tsx`, API `app/api/inquiries/route.ts` |
| Email | `lib/email/` (templates, Resend sender, env config) |
| Assistant knowledge base | `knowledge-base/` (editable JSON, see its README) |
| Assistant engine & API | `features/assistant/knowledge/`, `app/api/chat/route.ts` |

## Checks

```powershell
npm.cmd run check        # TypeScript
npm.cmd run lint         # ESLint
npm.cmd test             # Node tests (language, email, forms API, knowledge base, chat API, content)
npm.cmd run kb:check     # validate knowledge-base/*.json (also runs before every build)
npm.cmd run kb:ask -- "How do I start a project?" --lang en
npm.cmd run build        # production build
```

Browser tests (dev server running; one browser at a time on Windows):

```powershell
npm.cmd run test:e2e -- --project=chromium --workers=1
```

Use `$env:E2E_BASE_URL='http://127.0.0.1:5199'` to test a server on another port.

## Production

Deployment has **not** been performed. Before launch: set the email variables as hosting secrets, send a real test message (see `docs/EMAIL-SETUP-AR.md`), confirm the WhatsApp number in `config/contact.ts`, and follow `docs/DEPLOYMENT-GUIDE-AR.md`.
