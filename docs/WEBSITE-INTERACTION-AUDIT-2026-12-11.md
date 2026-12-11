# BT38 website interaction and cache audit — 11 December 2026

Repository: `btailor26/BT38-Commercial-Website`. Branch: `sites-full-source-handover` only.
Audited live/rollback baseline: `9aed6514c37413ce1299e806c9f83866cec04e4f`.

## Confirmed root cause

The independent runtime wrapper in `runtime/worker.js` rebuilt every HTML/JavaScript response after replacing legacy sign-in wording. That included a valid cached-script `304 Not Modified` response. It read its absent body as an empty string and constructed `new Response('', {status:304})`. HTTP 304 responses cannot contain a body. Node threw `Response constructor: Invalid response status code 304`, and `runtime/server.js` converted that exception into HTTP 500.

The browser therefore could not load its cached public/carousel script. No carousel listeners were attached, so both mouse clicks and touch controls could appear dead. Individual scripts could succeed/fail independently, so another working feature did not rule out the delivery error.

Evidence, rather than a browser-version/cache-profile guess:

1. The owner reported dead dots/swipes on a Samsung Note 9, dead dots on the PC and failure in Incognito; Chat with BT38 worked. The supplied first-slide illustration was preserved.
2. The actual connected desktop Chrome session reproduced visible dots doing nothing, including a fresh tab. An ordinary Solutions link still navigated. The carousel script element existed, but this did not prove successful script delivery/execution.
3. The owner's refreshed Console reported `GET https://www.bt38inv.com/assets/public.js net::ERR_ABORTED 500 (Internal Server Error)`.
4. An explicit conditional request to the live `/assets/carousel.js` with its current ETag also returned HTTP 500. An unconditional request returned 200 and source matching the deployed branch. Live `/healthz` identified `9aed6514`.
5. The same runtime boundary reproduced the exact constructor exception locally. A new actual Node HTTP regression failed before the fix: `/assets/public.js conditional GET must not become HTTP 500`, with actual 500 and expected 304.
6. A one-off Ctrl+Shift+R hard reload in the actual connected desktop Chrome bypassed the failing revalidation path and restored all six navigation dots and caption changes, without deploying or altering cookies/security settings. This is direct desktop causal confirmation, rather than browser emulation.
7. After the fix, repeated conditional GET/HEAD requests returned empty 304 responses, preserved ETags/cache policy, and obsolete validators returned the current 200 source. Real browser reloads without request interception also passed.

The earlier intercepted/fresh-context browser tests disabled or avoided normal browser cache revalidation. They did not cover this server boundary. Passing those checks alone was insufficient; the new tests keep the real browser cache active and observe the wire-level conditional responses.

## Server correction

Only transform responses with a non-null body in the existing runtime wrapper. Leave bodyless responses, including 304/204, intact. Do not disable caching, strip validators, force all responses to 200, weaken CSP, bypass authentication or change production configuration.

## Existing slideshow correction

A separate confirmed gesture defect also existed: the old `pointerdown` returned for `button,a,input` targets. Native live-site Chromium gestures advanced over the image and heading but not when starting on a linked caption button.

Extended `frontend/carousel.js` in place:

- Touch and pointer fallback streams share one identified gesture; only the owning stream completes it.
- Preserve the touched DOM until gesture completion, then change exactly one slide. Links/text/images support swiping; form fields remain excluded.
- Retain vertical classification, native scrolling/pinch zoom and cancellation. No prevention of `touchmove`, polling, timers, network or database calls.
- Suppress link activation following a horizontal swipe; ordinary caption taps still navigate.
- Retain immediate absolute dot selection and keyboard navigation; isolate controller scope.
- Use incoming events rather than UA/maximum-touch-point assumptions.

No replacement component, image, caption, dimension, spacing, arrow or automatic rotation was introduced.

## Email locations and layout

Added exactly one `General enquiries: info@bt38inv.com` mailto link within the existing public footer. Updated current/retained page sources, approved reference and existing server-rendered footer path, including signup, privacy and referral terms. No duplicate footer.

Added the exact requested “Not ready to register or sign in?” wording, paragraph and `sales@bt38inv.com` mailto beneath customer access options on `/login` and `/signup`. The signup message is server-rendered outside the asynchronously updated customer workspace, so it is available without registration or successful account API access.

Manual screenshot review caught inherited global sidebar styling compressing an initially used `aside` into columns on signup. The new wording now uses a normal content block, preserving existing sidebar styling. Regression assertions require its heading, paragraph and mail link to stack in reading order with readable widths. Corrected desktop/mobile screenshots were reviewed before final handover.

## Source and verification alignment

- Approved reference behaviour/content, complete CSS cascade and affected manifest page checksums updated; existing generated frontend rebuilt.
- Navigation checks permit only the two exact authorised mailto targets. Existing HTTP same-origin/working-route rules remain unchanged.
- Existing pixel, three-second controlled-network and security thresholds remain unchanged.
- `check-node-http.mjs`: real Node conditional GET/HEAD tests for public.js, carousel.js, chat.js and public styles; empty 304 bodies, matching validators/cache headers, repeated revalidation and stale-validator current-source refresh.
- `check-public-cache-ui.mjs`: actual HTTP browser loading, no request interception, Chromium/Android and WebKit/iPhone profiles, cold plus two warm visits, all six native dot taps per visit, no script HTTP failures. Chromium network events prove actual JavaScript conditional requests and wire-level 304s.
- `check-mobile-carousel.mjs`: desktop 1440, touch tablet 820, Android-profile 393 and WebKit iPhone-profile 375. Dots, both directions across all image/text areas, linked captions, single completion, cancellation, native Chromium vertical scrolling, normal links, keyboard/pointer fallback, hit areas, footer/email counts and readable stacked copy.
- The new browser checks are part of the complete UI runner. Both existing verification and guarded deployment workflows install WebKit alongside Chromium and preserve evidence.
- Native-scroll tests wait for previous inertial scrolling to settle before resetting the next gesture's start position. Required scroll/slide assertions were retained.
- No npm dependency or lockfile changes.

## Test method and physical-device boundaries

Required commands: `npm test`, `npm run build`, `npm run validate`, `npm run test:ui`, `node scripts/check-public-ui.mjs`.

| Surface | Verification | Physical-device claim |
|---|---|---|
| Affected connected desktop Chrome, live old deployment | Dead dots reproduced; owner Console/live conditional error obtained; one-off hard reload restored all six dots before deployment | Real connected desktop observation; revised source not deployed there |
| Chromium desktop/tablet/Android-profile | Rendering, native browser dot taps, native CDP swipes/scrolling, pointer fallback and actual warm-cache HTTP loads | Browser emulation, not a Samsung handset certification |
| WebKit iPhone/Safari-profile | Rendering, native browser dot taps and actual HTTP reloads; synthetic DOM touch sequences for swipe-handler compatibility | Engine emulation, not physical iPhone Safari certification |
| Public 1440/1024/390/360 | Independent approved-preview comparisons, six slide dimensions/overlaps, 27 FAQs, existing routes/forms and controlled 5 Mbps / 80 ms latency budgets | Controlled measurements, not a universal production speed guarantee |
| Existing customer/partner/admin/billing | Full isolated backend and authenticated browser regressions | No real provider payment or production administrative mutation |

The final handover receipt supplies exact commit/GitHub run results. Screenshots, native event traces, wire-cache results and the Android-profile recording are evidence of these stated tests.

## Production preservation and next verification

No production database query/mutation, schema, identity, credential, payment configuration, Fly application or inventory system change was required. No merge, new database/application/hosting environment or production deployment.

The live website remains on the recorded rollback commit until separately approved deployment. The corrected source is not claimed to be live. After approved deployment, verify repeated normal/warm reloads, all six dots, both swipe directions, vertical scrolling, ordinary caption taps and both emails on the actual Samsung Note 9, desktop and iPhone before physical-device sign-off. Production success is not claimed from a build or HTTP 200 alone.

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
- `runtime/worker.js`
- `scripts/check-mobile-carousel.mjs`
- `scripts/check-node-http.mjs`
- `scripts/check-public-cache-ui.mjs`
- `scripts/check-public-ui.mjs`
- `scripts/test-ui.mjs`
- `worker/portal-ui.js`

## Final local result

All 22 backend suites, the standalone build/validation, all eight browser suites (including actual HTTP warm-cache regression), source integrity and the independent four-width public visual/functional suite passed after the server correction. Final GitHub verification is linked in the handover receipt. Physical Samsung/iPhone testing of the newly deployed correction remains a post-approval deployment check; no production success is claimed before it.
