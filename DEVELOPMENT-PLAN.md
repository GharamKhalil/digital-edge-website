# DEVELOPMENT PLAN — Digital Edge Interactive Portfolio

Branch: `feature/interactive-portfolio` (baseline commit = the original export, unchanged).

## 1. Audit of the existing project (before any change)

| Area | Finding |
|---|---|
| Stack | Next.js 16 App Router built with **Vinext** (Vite) + `@cloudflare/vite-plugin`; D1 (Drizzle) for projects/inquiries; R2 for media; React 19, Tailwind 4, lucide-react. Node `>=22.13`. |
| Identity | `config/brand.ts` (navy `#03111E`, orange `#F47700`, IBM Plex Sans Arabic + Manrope, light/dark themes). Kept unchanged. |
| Content | `content/services.ts` (10 services), `content/projects.ts` (4 sample projects), `features/demos/demoMeta.ts` (9 small widget demos). |
| Routes | `/services/<slug>` (static per slug), `/solutions/*`, `/work`, `/work/[slug]` (DB + samples), `/demos/[slug]` (9 widgets), `/admin/*` (owner-only CMS), `/api/*`. |
| Assistant | `features/assistant` — local knowledge base behind `/api/chat` with rate-limiting; no API keys in the client. |
| 3D | One hand-written WebGL scene (`shared/three/DigitalScene.tsx`); no Three.js. |

### Problems found
- **`npm run check` fails on a clean export**: `vite.config.ts` imports `./.openai/hosting.json`, which is git-ignored and absent from the export. Fix for local work: create `.openai/hosting.json` with `{"d1":"DB","r2":"BUCKET"}` (not committed — the folder is ignored by design).
- **`npm run lint` has 7 pre-existing errors** (`react-hooks/set-state-in-effect`, one `react-hooks/refs`) in `ThemeToggle`, `Header`, `AssistantProvider`, `InquiryForm`, `ContactPopover`/`site` files. They are in untouched original code and were left as-is to avoid changing working behaviour.
- **Windows long paths**: inside a very deep folder `npm ci` fails when a nested package's install script spawns `cmd.exe` (`ENOENT`). Workaround: `npm ci --ignore-scripts` (all native binaries — esbuild, rolldown, workerd — arrive as optional dependencies) or move the project to a short path such as `C:\de-portfolio`.
- Service detail pages only covered 7 of the 11 portfolio services; logistics, manufacturing, retail and delivery lived under `/solutions` with no projects.
- Demos were small widgets inside the site chrome — no per-project identity, no full-screen experience, no shared 3D tooling.

## 2. Architecture added (reuses the existing structure)

```
content/portfolio/            ← central registry (single source of truth)
  types.ts                    PortfolioService / PortfolioProject types
  services.ts                 11 services: problems, audiences, features, phases, tech
  projects.ts                 33 projects: id, AR/EN names, service, sector, summary, description,
                              problem, solution, identity, tech, features, screens, images, video,
                              demo (react | static), type, status, screen count
features/portfolio/
  PortfolioPages.tsx          service page, project page, home showcase, /work index (generated)
  ProjectPoster.tsx           programmed visual preview per project identity (not a screenshot)
  DemoShell.tsx               full-screen demo host + toolbar (back, language, reset, full screen, request similar)
  demoRegistry.tsx            code-split map slug → React demo (next/dynamic, ssr:false)
  demoKit.ts                  per-visitor isolated storage (`de-demo:<slug>:*`), ICS/CSV download, speech helpers
  three/ThreeStage.tsx        shared Three.js stage: OrbitControls, picking, fly-to, render-on-demand,
                              IntersectionObserver pause, low-power DPR, reduced-motion, WebGL fallback,
                              procedural PBR-style textures (marble, wood, stone, fabric, tile)
demos/abaad/                  Abaad Real Estate (12 interfaces)
demos/smile/                  Smile Clinic (8 interfaces)
public/static-demos/jamalak-factory/   Jamalak Factory (original static site, isolated, lazy)
```

Routing (existing routes extended, nothing duplicated):
- `/services/<slug>` for all 11 services → `PortfolioServicePage` (4 new route files: logistics, manufacturing, retail, delivery). `design`, `business-systems`, `maintenance` keep the original `ServiceDetail`.
- `/work/<slug>` → portfolio project page when the slug is in the registry, otherwise the original DB/admin project page.
- `/demos/<slug>` → full-screen `DemoShell` for released (`status: 'live'`) portfolio demos; the 9 original widget demos keep working; unreleased projects return 404 (no dead "try" buttons).

**Adding a project later:** append one entry to `content/portfolio/projects.ts`. When its demo is ready, add one line to `demoRegistry.tsx` (or point `demo.src` at a static build) and set `status: 'live'`. No page code changes.

### Performance
- Home page loads no demo code: demos are separate chunks loaded only on `/demos/<slug>`; Three.js ships only inside those chunks.
- Jamalak's GLB models, video and images stay under its own folder and are fetched only inside its iframe.
- `ThreeStage` renders on demand (only while something moves), pauses off-screen / in hidden tabs, caps pixel ratio and disables shadows/antialias on low-power devices, disposes geometry/materials on unmount, and falls back to a message when WebGL is unavailable.
- `prefers-reduced-motion` disables camera flights, idle animations and CSS motion. No audio ever autoplays (voice is opt-in; assistants start muted).

### Privacy & safety
- Demos never send payments, messages or orders; forms validate and store locally in the visitor's own browser (`localStorage` under a per-demo prefix) and the toolbar's reset wipes them.
- No secrets or API keys anywhere in the client. The company assistant still goes through `/api/chat` (server, rate-limited); demo assistants (DAR, Lulu) are local knowledge bases over each demo's sample data, ready to be swapped for a backend call.
- Every demo and project page states that it is a concept built by Digital Edge with sample data, not client work. People shown in demos are labelled as fictional personas.
- Company data (`content/services.ts`, contact config, admin DB) is untouched and separate from demo data.

## 3. Changes log
1. Registry: `content/portfolio/*` (11 services, 33 projects).
2. Shared layer: `features/portfolio/*` (+ `three` 0.170.0 dependency).
3. Routes: 11 service pages, `/work/[slug]`, `/demos/[slug]` extended.
4. Home: `PortfolioShowcase` (scroll-driven, service switches as you scroll, 3 animated previews each) inserted after the company intro. `/work`: `PortfolioIndex` grouped by service with a "live demos" filter.
5. Assistant: `features/assistant/knowledge.ts` now recognises project names and sectors and links to the service, project page and live demo; tests extended in `scripts/assistant.test.mjs`.
6. Site icon map extended (Truck, Factory, Store, Bike).
7. Projects 01–03 implemented (see `PORTFOLIO-TRACKER.md`).

## 4. How to run
```
npm ci            # on Windows deep paths: npm ci --ignore-scripts
# one-time: create .openai/hosting.json  →  {"d1":"DB","r2":"BUCKET"}
npm run setup:local
npm run dev       # http://localhost:5173
npm run check && npm run lint && npm run build
node --test scripts/assistant.test.mjs
```
Demos: `/demos/jamalak-factory`, `/demos/abaad-real-estate`, `/demos/smile-clinic` (append `?lang=en` for English).

## 5. Next phases
- Phase 2 (priority order): 04 Athar, 06 Maskan (reuse ThreeStage materials), 07–09 mobile apps (+ shared device-frame component), 13 Tajer, 22 Mathaq POS, 32 Flow AI.
- Phase 3: remaining systems; then per-project screenshots/video posters (WebP/AVIF) generated from the live demos.
- Jamalak: add an English mode and replace the CDN `model-viewer` with the shared Three.js stage.

## 6. Verification (2026-11-25)
Automated
- `tsc --noEmit`: passes.
- ESLint on all new/changed files: 0 errors (the 7 pre-existing errors in untouched original files remain).
- `node --test scripts/assistant.test.mjs`: 6/6 pass (new test: projects and sectors route to the service page, project page and live demo only when released).
- `npm run build`: passes (run from a short-path clone of the same commit; Three.js is emitted only in the `ThreeStage` chunk and each demo is its own chunk loaded from `/demos/<slug>`).

Browser (dev server, Chromium; desktop 1024px and mobile 375px)
- Service page `/services/websites`: hero, problems, phases, 3 project rows; "Try" links to `/demos/<slug>` for the 3 live projects only.
- DemoShell: back link, language switch (AR→EN, RTL→LTR), reset (cleared all 5 `de-demo:abaad-real-estate:*` keys), request-similar link.
- Abaad: 3D entrance + night lighting; projects filters (city → 1 result), cards/list/map, project comparison, favourite saved; project hotspots (EN); masterplan colours + selection panel; villa explode, roof toggle; units pool filter (8/28) and add-to-compare; comparison (12 rows, diff-only 8, charts, recommendation); finance (900k @ 5 % / 25 y = 5,261 SAR/month; 0 % = 800k/120 = 6,667, cost 0; scenario saved); 6-step booking with validation, ticket and local save; tour (room switch, night interior lamps, minimap); studio preset, undo, attach-to-booking; About principles + timeline; DAR slot-filling and "filter units" action (exact 2 matches).
- Smile: tooth picking on the 3D jaw (FDI number + role), implant animation and steps, booking (doctor filtered by specialty) → patient file, smile studio before/after, Lulu prices + emergency safety reply.
- Jamalak: runs in the shell; lab GLB model loads ("ready to rotate").
- Mobile 375px: no horizontal overflow on home or Abaad units.

Bugs found and fixed during testing
- Abaad header (fixed on home) covered the demo toolbar → made sticky with an overlap offset.
- Global `.compact` class from the original site made Abaad stat values white → demo classes renamed (`ab-compact`, `pf-compact`).
- DAR read "4 rooms" as a 4 M budget and suggested villas over budget → numbers count as budget only when asked or with a currency unit.
- Comparison: price/m² highlighted the highest value; recommendation reasons could be inaccurate → fixed.
- Booking allowed past time slots today → disabled.
- Mobile filter checkboxes collapsed → fixed.

Known limitations
- The home showcase on mobile switches to a horizontal list; the preview area there does not follow horizontal scrolling.
- Jamalak is Arabic only and loads `model-viewer` from a CDN.
