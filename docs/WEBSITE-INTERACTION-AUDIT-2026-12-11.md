# BT38 website interaction audit — 11 December 2026

Repository: `btailor26/BT38-Commercial-Website`. Branch: `sites-full-source-handover` only.
Audited live and branch baseline: `9aed6514c37413ce1299e806c9f83866cec04e4f`.

## Status and root-cause evidence

The reported Samsung Note 9 and desktop failure is **not yet signed off**. The owner confirms that both dots and swipes fail while Chat with BT38 works. No physical Android phone or iPhone is connected to this test environment. The phone is a Samsung Note 9. Its Chrome version and affected-device console/network trace remain unavailable. The owner also confirmed that the dots still fail in Incognito. Do not present browser emulation as a verified repair of that device's complete failure.

Read-only live checks established:

- `/healthz` identified the same `9aed6514` source as the branch.
- `/assets/carousel.js` returned 200 with JavaScript content type, a revalidation ETag and content byte-identical to `frontend/carousel.js` at that commit.
- A touch-enabled Chromium session against the actual HTTPS site loaded public scripts/images successfully, recorded no page JavaScript exceptions and activated all six slides through dot taps. Hit testing found each dot centre uncovered; the frame had `touch-action: pan-y pinch-zoom`.
- Native Chromium touch sequences against that live site advanced over the image and heading, but a swipe beginning on the linked caption button remained on slide 1. The old `pointerdown` explicitly returned for `button,a,input` targets. This is the confirmed linked-caption swipe defect; it does **not** establish why the owner's phone has completely inactive dots and swipes.

No cache problem, disabled JavaScript, browser version, overlay or production secret has been asserted as the cause without evidence. The owner’s Incognito result does not support a normal-profile-only explanation.

## Corrections

### Existing slideshow controller

Extended `frontend/carousel.js` in place. No replacement component, image, caption, layout, banner dimension, arrow or automatic rotation was introduced.

- Native touch and pointer fallback streams share a single identified gesture; only its owning stream can complete it.
- Preserve the touched DOM until gesture completion, then change exactly one slide. Links/text/images are all valid starting areas; form fields remain excluded.
- Keep vertical gesture classification, native scrolling/pinch zoom and cancellation. No `touchmove` prevention, polling, timers, network or database calls.
- Suppress link activation after a completed horizontal swipe, while retaining ordinary link taps.
- Retain immediate absolute dot selection through click/pointer/touch completion, keyboard navigation, and isolate the controller's classic-script scope.
- Use actual incoming events rather than user-agent or `maxTouchPoints` assumptions. The Linux WebKit emulation reported touch support with zero maximum touch points; this must not disable real touch handling.

### Email locations

Added exactly one `General enquiries: info@bt38inv.com` mailto link within the existing footer. Updated current public page sources, retained source pages, approved reference and the existing server-rendered footer path, including signup/privacy/referral terms. No duplicate footer.

Added the exact requested “Not ready to register or sign in?” heading, paragraph and `sales@bt38inv.com` mailto beneath customer access options on `/login` and `/signup`. The signup message is server-rendered outside the asynchronously updated customer workspace, so it remains available without registration or successful account API access. Authentication, registration, billing and account handlers are unchanged.

### Source/test alignment

Updated approved reference behaviour/content, retained the complete approved CSS cascade, updated affected manifest page checksums, and rebuilt the existing generated frontend. The public navigation test now permits only the two exact authorised mailto targets; all HTTP links retain the existing same-origin and working-route assertions. Existing pixel/performance/security thresholds remain unchanged.

Added `scripts/check-mobile-carousel.mjs` to the existing complete UI runner. Verification and governed deployment workflows install WebKit alongside Chromium and retain the new evidence folder. The deployment workflow was not dispatched; its existing approval, exact-SHA, branch, application and regression guards remain intact. No package dependency or lockfile changes.

## Verification and boundaries

Required checks: `npm test`, `npm run build`, `npm run validate`, `npm run test:ui` and `node scripts/check-public-ui.mjs`. The final handover receipt supplies exact commit and GitHub run results.

| Coverage | Method | Physical device? |
|---|---|---|
| Desktop 1440; tablet 820; Android-profile 393 | Chromium rendering, real browser hit-tested taps, native CDP touch input for mobile swipes and scrolling | No |
| iPhone/Safari-profile 375 | WebKit engine rendering and browser tap input; synthetic DOM touch sequences for swipe handler compatibility | No |
| Public desktop 1440, laptop 1024, mobile 390/360 | Existing independent approved-preview comparison, six slide dimensions/overlaps, 27 FAQs, real route/form/auth/checkout bindings and controlled 5 Mbps / 80 ms latency budgets | No |
| Existing customer/partner/admin/payment functionality | Existing isolated backend and authenticated browser regressions; no live purchases or administrative changes | No live provider transaction |

New assertions cover six dots, both directions across all slide image/text areas, linked-caption swipes without navigation, single completion, cancellation, native Chromium vertical scrolling, ordinary caption taps, keyboard, pointer fallback, uncovered gesture areas, one footer, correct mailto locations and responsive overflow. Screenshots, event traces and an Android-profile browser recording are test evidence, not a physical-handset certification.

All tests use isolated temporary records. No production database query or mutation was required for this frontend task; no schema, identity, credentials, payment integration or production record was modified. No merge, new application/database/hosting environment or Fly deployment.

## Remaining physical-device verification

The complete reported carousel-init failure remains open until the affected browser can be examined or its model/version and console/network evidence are available. The revised source has not been deployed, so no statement that the live site now contains these corrections is made. After separately approved deployment, retest all six dots, both swipe directions, vertical scrolling, ordinary CTA taps and both mailto locations on the actual Android phone and iPhone before final physical-device sign-off.

## Modified files

- `.github/workflows/deploy-fly.yml`
- `.github/workflows/verify.yml`
- `docs/WEBSITE-INTERACTION-AUDIT-2026-12-11.md`
- `frontend/approved/faqs.html`
- `frontend/approved/single-page.html`
- `frontend/carousel.js`
- `frontend/manifest.json`
- `frontend/pages/about.html`
- `frontend/pages/contact.html`
- `frontend/pages/faqs.html`
- `frontend/pages/home.html`
- `frontend/pages/login.html`
- `frontend/pages/price.html`
- `frontend/pages/services.html`
- `frontend/pages/solutions.html`
- `frontend/pages/work-with-us.html`
- `frontend/public-bindings.css`
- `frontend/public.css`
- `scripts/check-mobile-carousel.mjs`
- `scripts/check-public-ui.mjs`
- `scripts/test-ui.mjs`
- `worker/portal-ui.js`

## Local verification receipt

All 22 backend suites, the standalone build/syntax validation, all seven browser suites (including the new Chromium/WebKit coverage), the source-integrity check and the independent four-width public visual/functional suite passed locally. GitHub verification for the exact final commit is recorded in the handover receipt. The root-cause/physical-device limitation above remains open even when these automated checks pass.

## Connected desktop reproduction and visual review

The connected Chrome browser subsequently reproduced the owner's report on the actual live site: six dots were visible; clicking Show slide 2 left its `aria-current` false and slide 1 unchanged. A fresh tab repeated the result. Ordinary native link navigation to Solutions worked, and Home's `aria-current=page` showed that public-navigation initialisation had run. The carousel script element was present and the document complete. The captured browser log contained extension message-channel errors, but no evidenced carousel startup exception; these extension errors are not asserted as the website root cause. This supersedes any inference that the wider failure is confined to Android or cannot be reproduced on a desktop. The owner also confirms the PC failure.

The exact startup/delivery fault still requires the affected desktop Console/Network error. The live script's presence in HTML and the successful headless/proxy tests do not prove its successful execution in the affected browser. Do not label this complete merely because GitHub passes.

Screenshot review found inherited global `aside` sidebar styling compressing the newly added signup message into columns. The message now uses a normal content block, preserving existing sidebar styles. Added assertions require the heading, paragraph and mail link to stack in reading order with readable widths. Native-scroll tests also wait for preceding inertial scrolling to settle before resetting their next gesture's start position; the required scroll/slide assertions are retained. Updated screenshots verify the readable mobile result.
