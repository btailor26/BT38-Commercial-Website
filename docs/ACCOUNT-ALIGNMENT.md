# Customer, partner and administrator alignment

## Scope and source

Work remains on `sites-full-source-handover` in `btailor26/BT38-Commercial-Website`. The approved `BT38-checkout-scope-aligned-preview.html` is preserved as `frontend/approved/account-areas.html`; its CSS is adapted in `frontend/account.css`. Fictional preview data, payment simulations and agreement-acceptance handlers are never served. The existing Worker routes, Node runtime, Google identity, Neon record store, Revolut integration and event delivery remain authoritative.

Baseline/rollback source: `ae739a330b671eba5144e7e7dfad3140775343a8`. The last successful governed commercial deployment found during the audit was GitHub Actions run `46161055498` at that SHA. This is workflow evidence, not a fresh independent inspection of the Fly release. This alignment has not been deployed.

Initial findings and the read-only schema audit are in `audits/2026-11-30-account-alignment.md`. Confirmed gaps included a two-item checkout catalogue versus four public packages, HTML-only invoices, fragmented navigation, no explicit additional-model application, missing payout preferences and unnecessarily broad nonadministrator enquiry queries.

## Final workspaces

| Area | Navigation and connected behaviour |
| --- | --- |
| Customer | Products, My projects, Payments, Messages, My profile. First-time company registration is reused; returning sessions reuse saved data. |
| Partner | Dashboard, Payments, Messages, My profile. One CRM for all accepted models; inline lead activity/manual entry/import, pipeline, search, affiliate copy, documents and agreements. |
| Administrator | Dashboard, Customers, Projects, Partners, Payments, Messages, Settings. Existing partner directory, approvals, agreements, commercial records, messages and settings are retained. |

The four fixed offers and complete 72-row comparison are extracted from the approved public pricing source during the build, then consumed by customer Products and checkout: Audit £99, Essential £4,999, Connected £9,999, Complete Bespoke £19,999. Custom work uses the existing quotation journey. Technical support requires a verified owned payment on the server. Support prices remain subject to an approved scoped quotation; the preview's illustrative support price does not create a new commercial offer.

Requirements reuse the customer's company/email, prefill the contact and telephone, and update the existing enquiry plus optional owned order link. Actual stored paid invoices can be downloaded as PDFs. Existing support-ticket history and replies remain available through Messages and the existing support URL. Opening history retrieves it once; committed support events patch the affected ticket without exposing another account or replacing an active draft. New technical-support submissions remain payment-gated. No invoice or support entitlement is created from a browser success URL or unverified payment claim.

## Permission matrix

| Action | Lead Introduction | BT38 warm lead | Full Sales | Administrator |
| --- | --- | --- | --- | --- |
| Own manual/import referrals | Accepted agreement + enabled entry permission | No | Accepted agreement + enabled entry permission | Existing enquiry validation |
| View lead progress | Own lead | Assigned lead + effective assigned-lead permission | Own lead | All |
| Change commercial progress/ownership | No | No | No | Controlled transitions and audited assignment |
| Record call/email outcomes | No | Assigned lead + effective permission | Applicable own lead + effective permission | Yes |
| Callback/follow-up | No | Assigned lead + callback permission | Applicable own lead + callback permission | Yes |
| Internal BT38 discussion | Own lead | Own assigned lead | Own lead | Yes |
| Customer messaging | No | Explicit administrator authorisation + agreement permission | Explicit administrator authorisation + agreement permission | Yes |
| Prepare/approve binding quotation | No | Request preparation | Request preparation | Existing draft/approve workflow |
| Send approved quotation | No | Effective send permission + linked customer | Effective send permission + linked customer | Yes |
| Change verified receipts/commission/payout | No | No | No | Existing verification and financial gates |
| Accept issued agreement | Own explicit acceptance only | Own explicit acceptance only | Own explicit acceptance only | Cannot accept for a partner |

A partner's additional application is stored on the existing application record. Administrator approval issues an existing configured agreement; absent authorised wording/configuration, issuing remains blocked rather than fabricating terms. New permissions remain locked until explicit, version/hash-bound acceptance. Previously accepted permissions remain available. Effective permissions are checked for the agreement governing each lead, so one model cannot expand another model's rights.

Only administrators can assign BT38 warm leads. Explicit reassignment is limited to BT38-origin warm leads before quotations, projects or ledger records exist. It preserves previous attribution in audit history, checks the expected owner and stage, and sends a removal projection to the previous partner. Partner-generated introductions cannot be transferred through that action. Earlier activity remains administrator-visible and is hidden from the newly assigned partner.

## Database and migration evidence

No SQL DDL, new table, new database, data reset or production migration was required. Existing `website.records` stores the following backward-compatible JSON additions only when the relevant authorised action occurs:

| Existing record prefix | Additive fields / purpose |
| --- | --- |
| `customers/accounts/` | First valid referral `attribution`; existing identity/profile preserved |
| `records/enquiry/` | `sales.requirements`, `customer_order_id`, administrator source/actor; `assignment_history` only on explicit warm-lead reassignment |
| `referrals/applications/` | `additional_applications[]` with request/decision/acceptance links; existing approval and accepted permission evidence preserved |
| `referrals/profiles/` | `payment_preference` method/comments; no bank, card or account credentials |

Existing agreements, acceptance hashes, quotation versions, checkout orders, paid invoices, ledger entries and message records remain authoritative. Existing optimistic revision/atomic writes and event publication are reused. Old agreements with no optional history array render safely. Existing physical bank-detail constraints remain intact. Tests use temporary file stores and synthetic identities/payment fixtures; no production customer, partner or agreement was changed.

## Events, performance and privacy

Nonadministrator sales queries target the authenticated owner. Profile, project, support and billing changes use the existing push stream; billing events request the affected order by ID and replace that row. Partner lead events patch the affected row/counters. Search and filters use session data. No new timers, continuous polling, background import service or full-dataset refresh was added. Existing stream heartbeat comments are transport keepalives, not database queries.

Logical cleanup preserves permanent records and financial history: unanswered leads after three recorded unsuccessful attempts over a month and old unsuccessful leads after three months are excluded at authorised workspace/event projection. Cleanup does not delete records or cancel commission. There is no scheduled database sweep.

Referral attribution is retained in Google return destinations, the customer's first recorded profile attribution, checkout and linked enquiries. Existing lead attribution takes priority; another affiliate click cannot silently change an existing lead's owner. `BT38-DIRECT` identifies administrator-origin enquiries without manufacturing a partner commission.

## Verification and evidence

Run `npm ci`, `npm test`, `npm run build`, `npm run validate`, `npx playwright install --with-deps chromium`, `npm run test:ui` and `node scripts/check-public-ui.mjs`. The existing verification workflow runs every gate on the exact pushed SHA and preserves `approved-public-frontend-evidence`.

`check-account-alignment.mjs` covers catalogue/profile/requirements ownership, unpaid support rejection, payout validation, additional application approval/rejection, explicit acceptance, retained permissions, mixed-model restrictions, call/email/callback validation, administrator entry/import, warm assignment/reassignment, historical privacy and event isolation. Existing suites retain verified Revolut receipt/refund/invoice/commission, Google session security, agreements, duplicate checking, messaging, document quarantine and independent startup checks. `check-customers.mjs` covers actual PDF content type, format and ownership.

`check-partner-ui.mjs` exercises administrator decisions and exact document acceptance in Chromium. `check-account-ui.mjs` exercises first/returning customer profiles, all four real checkout destinations with prefilled data, project requirements, partner profile/preferences/additional requests, and the seven administrator sections at 1440px and 390px. Its network harness shares 5 Mbps response throughput with 80 ms latency and enforces a three-second initial usable budget. Screenshots and timings are in `artifacts/account-alignment`. Public design/reference comparisons and regression screenshots remain in `artifacts/public-frontend`.

Browser verification found and corrected missing customer header controls, premature acceptance-test reload before confirmed permissions, and rendering of old agreements without history. A passing backend build alone is not acceptance: inspect the completed workflow, browser assertions and screenshot artifacts for the final SHA.

Google tests use signed synthetic identities; they do not claim a live provider sign-in. Revolut tests use controlled verified-event fixtures and create no real charges. Private documents remain quarantined without configured malware scanning. Production authentication, live provider configuration, real payment settlement and production browser operation must be checked only after an approved deployment; none is silently enabled or replaced by this work.

## Deployment and rollback

Do not merge or deploy without explicit approval. The exact final verified SHA and governed command are supplied in the completion report. The existing `deploy-fly.yml` requires the current branch SHA and `confirm_production_deploy=DEPLOY_GITHUB_COMMIT_TO_BT38_COMMERCIAL`; it targets `bt38-commercial-website`, never the inventory application.

If rollback is required, preserve any subsequent branch work, create a normal reviewed commit restoring affected application files to the baseline tree, run all verification on that new current commit, and deploy its exact SHA through the existing governed workflow. Do not force-reset the branch or restore/delete database records. Additive JSON fields can remain; rollback must retain accepted agreements and financial evidence. Do not dispatch the old baseline SHA while the workflow requires a different current branch head.

## Approved managed resources and social profiles (2 December 2026)

The final approved reference is `frontend/approved/aligned-training.html`. The uploaded instructions override earlier preview wording. The initial catalogue comprises 106 unique FAQ/training/guidance records: 17 customer FAQs, 21 partner FAQs, 14 cold-calling modules, 14 warm-lead modules, 24 objections, six full-sales modules, nine social modules and one profile description. The duplicate warm-lead requirements headings have been consolidated with both approved explanations retained. No prompts, preview people or example business records are seeded.

`worker/account-content.js` uses the existing indexed website JSON store: `content/items/<section>/<id>.json`, unique title claims and a versioned seed marker. Protected administrator CRUD supports order, publication, soft removal/restoration, optimistic versions and actor history. Existing content is never overwritten by the seed. Customers receive customer FAQs; partners receive only sections allowed by their accepted agreements. Draft/removal events redact the body. The previous training endpoint delegates to the same managed content rather than maintaining another library.

Training flags extend existing agreement permission snapshots: lead generation, social media, warm-lead training and full sales. Legacy accepted introduction/warm/full agreements retain their established training. Additional permission requests use the existing approval/automatic issuing flow. New rights remain locked until explicit partner acceptance; existing accepted rights remain active. Training rights do not authorise sales outcomes, lead assignment, financial verification or agreement acceptance by administrators.

Structured website/social-account updates use the same existing partner application and profile records, atomically. Multiple accounts and custom platforms are supported; only validated HTTP(S) profile URLs without embedded credentials are accepted. The initial registration, current profile and administrator editor share the same field component.

Products derive from `OFFERS` and `PACKAGE_COMPARISON`, with no partner purchase controls. Each resource section is fetched once on demand and retained in the authenticated session. Committed events patch affected records; drafts, open editors and expanded cards are retained. Product versions use the existing event transport. No new polling or timers retrieve resources.

Administrator-initiated conversations validate an existing recipient, persist through the existing private messaging APIs and use permanent `BT38-M-...` references. Compact inbox and directory rows expand to the original operational controls. Exact conversation lookups replace repeated thread searches. A bounded, idempotent one-time migration adds missing legacy lookup keys without rewriting any original message, application, receipt or agreement.

### Deployment and rollback

Use only the existing governed workflow on `sites-full-source-handover`, with its exact current SHA and existing commercial app. The release command `node scripts/seed-website-content.mjs` performs the approved additive seed and lookup migration using the existing `WEBSITE_DATABASE_URL`; failure blocks the release and does not overwrite existing business records. The script logs only version/counts/commit. No SQL schema migration or new database is needed.

One existing commercial machine remains running in AMS to remove the observed 4.2–4.5 second cold-start delay. `/healthz` performs no database queries and reports the deployed source SHA. Google, private storage and Revolut credentials are unchanged. Upload quarantine remains until an authorised scanner is configured.

Rollback source: `1e3e18af3f47c3fcecf6e805f5a554a45f175663`, production release v32. An application rollback must preserve the additive content/index records and all subsequent business events; it must not restore or delete customer data. The governed workflow requires the exact branch head, so any source rollback must be a reviewed revert commit on the existing branch.

### Verification

`check-managed-resources.mjs` exercises content publication/isolation, duplicate seed titles, idempotent/non-overwriting seeding, live committed FAQ delivery and missed-event recovery, accepted training rights, social profiles, real generated referral/contact attribution, consultation validation, duplicate submissions, private new conversations and non-destructive lookup migration. `check-managed-resources-ui.mjs` exercises the actual scripts/rendering on 1440px and 390px viewports, cache reuse, role navigation, clipboard contents, CMS drafts, social profiles and private replies. Existing full regression and public visual suites remain mandatory. Evidence is retained by GitHub Actions.
