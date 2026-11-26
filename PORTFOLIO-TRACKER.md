# PORTFOLIO TRACKER — 33 projects / 11 services

Source of truth: `content/portfolio/projects.ts` (`status` field). A project is only marked **live** after its demo
is built and its core functions are tested; `live` is what enables the "Try" button and the `/demos/<slug>` route.

Legend: ✅ live · 🟡 in progress · ⬜ planned (registry entry, service/project pages and "request similar" only — no demo button)

| # | Project | Service | Status | Implemented | Remaining |
|---|---|---|---|---|---|
| 01 | مصنع جمالك — Jamalak Factory | websites | ✅ | Original site integrated as an isolated static demo (`public/static-demos/jamalak-factory`): video intro, 6 GLB packages (rotate/zoom/reset/full screen), live body & cap recolouring, innovation lab, 6-station factory tour, Jama assistant (text + voice), quote request saved locally, product filter/search. Runs in DemoShell (reset clears its session data). | English mode; move from CDN `model-viewer` to the shared ThreeStage; WebP/AVIF variants. |
| 02 | أبعاد العقارية — Abaad Real Estate | websites | ✅ | All 12 interfaces: cinematic 3D entrance (morning/sunset/night, pointer parallax, blueprint scroll indicator); About (blueprint→3D on scroll, clickable principles, interactive 6-phase timeline, fictional team roles); Projects explorer (7 working filters, cards/list/schematic map, hover camera shift, favourites, project comparison); Project details (3D model with hotspots, plans, unit availability); 3D masterplan (selectable units, status colours, fly-to, top/3D, zoom, reset, touch); Units (10 filters) + unit page with explodable villa (roof removal, hide/separate floors, clickable rooms with areas, 2D plan/3D toggle); procedural 3D virtual tour (9 rooms, waypoints, minimap, WASD/arrows/touch, full screen, 4 lighting times with interior lamps); Interior studio (4 rooms, 11 option groups, 3 style presets, undo, reset, before/after, save, PNG snapshot, attach to booking); Smart comparison (≤3, diff-only, charts, price/m², CSV, save, explained priority recommendation); Mortgage calculator (correct amortisation incl. 0 %, pie + balance chart, optional DTI, 3 saved scenarios); 6-step booking (calendar, validation, ticket, edit, cancel, ICS, local history); DAR concierge (3D robot with greet/think/listen/speak states, slot-filling over sample data, real in-app actions, voice in/out, mute, close). AR/EN. | Real photography/video assets; GLB furniture library. |
| 03 | ابتسامة — Smile Clinic | websites | ✅ | Procedural 3D jaw (32 selectable teeth, FDI numbers & roles, open jaw, upper/lower, type highlight, shade, reset); animated 3D procedures (implant, braces, whitening, filling) with play/scrub and steps; illustrative smile studio (shade, length, width, gum line, alignment, before/after, save); services & fictional doctors with filter/search; booking (validation, loading state, conflicts, ICS); demo patient file (appointments, cancel, history, dental chart, treatment plan, notes); Lulu assistant (text + voice, safety reply for emergencies). AR/EN. | Real clinic photography; insurance flow. |
| 04 | أثر — Athar Perfumes | ecommerce | ⬜ | Registry, pages | Scent composer, note pyramid, 3D bottle, cart, demo checkout |
| 05 | هيبة — Haybah Fashion | ecommerce | ⬜ | Registry, pages | Filters, fabrics/sizes, look builder, wishlist, cart, checkout |
| 06 | مسكن — Maskan Furniture | ecommerce | ⬜ | Registry, pages | 3D furniture + materials (reuse Abaad studio), virtual room, cart |
| 07 | لمسة — Lamsah Beauty | mobile-apps | ⬜ | Registry, pages | App + shared phone-frame/device switcher |
| 08 | موتري — Motori | mobile-apps | ⬜ | Registry, pages | Workshops, booking, repair status, service log |
| 09 | مهارة — Maharah | mobile-apps | ⬜ | Registry, pages | Lessons, quizzes, challenges, points, tutor |
| 10 | انتشار — Entishar | social-media | ⬜ | Registry, pages | Calendar, scheduling, campaign analytics, post gallery |
| 11 | تأثير — Influence | social-media | ⬜ | Registry, pages | Creators, agreements, codes, commissions |
| 12 | استوديو المحتوى — Content Studio | social-media | ⬜ | Registry, pages | Editor, copy, format previews, brand kit |
| 13 | تاجر — Tajer | store-operations | ⬜ | Registry, pages | Unified marketplace dashboard |
| 14 | مخزوني — Stockly | store-operations | ⬜ | Registry, pages | Stock, barcode, picking, returns, alerts |
| 15 | ربحي — Profitly | store-operations | ⬜ | Registry, pages | Fees/shipping/ads/returns → net profit |
| 16 | مسار — Masar Logistics | logistics | ⬜ | Registry, pages | Fleet, drivers, trips, simulated map |
| 17 | عبور — Obour Shipping | logistics | ⬜ | Registry, pages | Mode comparison, quotes, documents, timelines |
| 18 | المستودع الذكي — Smart Warehouse | logistics | ⬜ | Registry, pages | 3D racks (reuse masterplan picking) |
| 19 | إنتاج — Entaj | manufacturing | ⬜ | Registry, pages | Orders, materials, workforce, costs, capacity |
| 20 | نبض المصنع — Factory Pulse | manufacturing | ⬜ | Registry, pages | 3D machines, simulated telemetry, alerts |
| 21 | جودة — Quality Track | manufacturing | ⬜ | Registry, pages | Batches, inspections, tracing, mock recall |
| 22 | مذاق — Mathaq POS | retail | ⬜ | Registry, pages | POS, tables, kitchen, invoices, reports |
| 23 | تجزئة — Retail Pro | retail | ⬜ | Registry, pages | Sales, branches, sizes, barcodes, loyalty |
| 24 | صالوني — Salon Pro | retail | ⬜ | Registry, pages | Staff, bookings, commissions, reports |
| 25 | لقمة — Loqmah | delivery | ⬜ | Registry, pages | Customer/restaurant/courier/admin apps |
| 26 | وصّل — Wassel | delivery | ⬜ | Registry, pages | Pricing, courier, simulated tracking |
| 27 | مقاضي — Magadi | delivery | ⬜ | Registry, pages | Catalogue, offers, cart, delivery slots |
| 28 | ميزان — Meezan Accounting | accounting | ⬜ | Registry, pages | Chart of accounts, journals, statements |
| 29 | مشروعي — Project Finance | accounting | ⬜ | Registry, pages | Budgets, claims, labour, materials |
| 30 | فاتورة — Fatoorah | accounting | ⬜ | Registry, pages | Invoices, payments, illustrative e-invoice (no certification claim) |
| 31 | فريق ذكي — AI Workforce | automation-ai | ⬜ | Registry, pages | Agents, routing, review, audit log (simulation clearly labelled) |
| 32 | تدفق — Flow AI | automation-ai | ⬜ | Registry, pages | Node editor, conditions, test run |
| 33 | مساعد — Assist AI | automation-ai | ⬜ | Registry, pages | KB, triage, complaints, human handoff |

## Shared platform (done)
- Registry, 11 service pages, 33 project pages, home scroll showcase, `/work` index, DemoShell toolbar, isolated demo storage + reset, ThreeStage, assistant routing to projects.
- Not yet: shared phone frame / device switcher for mobile apps (needed by 07–09, 25–27).

## Verification log
See the "Verification" section of `DEVELOPMENT-PLAN.md`.
