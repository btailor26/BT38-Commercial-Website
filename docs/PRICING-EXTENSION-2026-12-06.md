# BT38 five-option pricing and audit extension — 6 December 2026

Repository: `btailor26/BT38-Commercial-Website`. Branch: `sites-full-source-handover`.
Audited branch and live `/healthz` rollback baseline: `45f59a1594df9b87a136fbbf9394f01330b17683`.
No merge or production deployment is included in this implementation.

## Approved sources and product identity

The approved `bt38-pricing-preview-v2.html` is retained byte-for-byte in `frontend/approved/pricing-v2.html`; its source identity/hash is recorded in `frontend/manifest.json`. The implementation also uses the explicitly supplied integration examples, individual-profile requirements and revised audit scope. Existing navigation, logo, image assets, six-slide controls and 27 FAQs remain in the existing site.

| Order | Display name | Existing/new key | Amount in pence | Action |
|---|---|---|---:|---|
| 1 | Bespoke | `bespoke_quote` — new quote-only catalogue entry | 0 | Existing Contact / customer requirements / approved quotation workflow |
| 2 | Business Systems Audit | `audit` — unchanged identifier | 9900 | Existing Revolut checkout |
| 3 | Essential System | `system` — unchanged | 499900 | Existing enquiry / checkout / delivery |
| 4 | Connected System | `connected` — unchanged | 999900 | Existing enquiry / checkout / delivery |
| 5 | Complete Bespoke Build | `bespoke` — unchanged | 1999900 | Existing enquiry / checkout / delivery |

The existing paid `bespoke` identifier was not repurposed as £0. The server rejects quote-only/zero-priced entries in checkout. Quotation requests do not create a paid order, invoice, payment or completed sale. Actual bespoke work uses an approved positive-value quotation and the existing payment route.

## Audit map

| Area | Source / binding audited | Alignment |
|---|---|---|
| Approved pricing, homepage and legacy pricing source | `frontend/approved/single-page.html`, `frontend/pages/home.html`, `frontend/pages/price.html`, approved V2 source | Actual five cards, integration grid/examples, delivery schedule and five-column comparison transferred. All original development comparison values are regression checked against the committed v1 fixture. |
| Public styling, navigation, contact and FAQs | `frontend/public.css`, `frontend/public.js`, `frontend/pages/contact.html`, FAQ sources, manifest, `worker/public-frontend.js` | Scoped pricing styles; existing site navigation retained. Selected product survives Contact navigation. Individual enquiries permit no company. Approved document modes are consistent. No polling/public opening queries. |
| Catalogue generation and public assistant | `scripts/build-public-frontend.mjs`, `worker/commercial-terms.js`, `worker/public-chat.js` | Five canonical product keys generated from served HTML; assistant continues deriving answers from the approved public pages. No independent duplicated knowledge base. |
| Commercial fallback and FAQ renderer | `worker/commercial-content.js`, `worker/portal-ui.js`, `worker/index.js` | Runtime fallback catalogue/comparison derives from the same five offers. Obsolete unused checkout constant removed. Historical original preview archives remain unserved provenance, rather than being rewritten as new contracts. |
| Revised audit and historical scope | `worker/audit-service.js`, order/invoice snapshots, `worker/sales-api.js` | New purchases/quotes snapshot `audit-2026-12-v2` entitlements: 60 minutes, written recommendations in three working days, private walkthrough, no included clarification month or implementation. Old orders and accepted historical audit quotations retain their original scope. Delivery cannot reset a prior support period. |
| Signup, profile, billing and invoice | `worker/customer-accounts.js`, `worker/customer-client.js`, `worker/index.js`, `worker/invoice-pdf.js` | Individual/business validation matches both sides. Company remains compulsory for a declared business, optional for an individual. Existing account identity/creation date/referral attribution remain. Individual invoice naming works without a fictitious company. |
| Audit requirements | Existing `/api/customer/projects` and My projects | Problem, outcome, implementation budget, tools/subscriptions, current website, monthly expenses, integrations and further requirements. Audit fee stays separate. Common credential/private-key submissions are rejected. |
| Quotation and additional work | Existing `worker/sales-api.js` / `worker/sales-client.js` | All five offers available to administration. Optional implementation requests remain on the same customer enquiry, using existing support/additional-work and quotation actions. No extra checkout merely from requesting a quotation. |
| Investigation progress and technical allocation | Existing Projects, `worker/technical-projects.js`, audit progress actions | Explicit progress records, customer-visible completion, source-linked technical quotations. New pricing-journey allocations require linked customer, applicable verified payment, recorded service-start timing and separately accepted technical agreement. Unrelated historical technical workflows are retained. |
| Private report/video delivery | `worker/customer-deliverables.js`, existing `private-objects.js`, scanner and runtime file adapter | Authenticated owner/admin routes, immutable content-addressed file objects, hashes, bounded uploads, byte ranges, explicit sensitive-content review. No public object URL or automatic publication. Complex reports/video require a clean malware scan. |
| Administrator workspace | Existing partner-management lead rows, sales workspace and customer administration | Search includes service and audit stage; source enquiry stays in the same Projects workspace. Existing payment, partner and CRM controls remain. |
| Published account content and saved catalogue | `worker/account-content.js`, approved content JSON, `pricing-content-revision.json` | Explicit administrator seed action updates only exact known old audit wording and catalogue digest. Manual edits are preserved and returned as conflicts. Every revision retains the old body/history. No GET-time migration or background rebuilding. |
| Google, referrals, agreements, commissions, events | Existing auth, policy/agreement, commercial event and payment modules | Existing identity, ownership, origin checks, accepted agreements, rates, referral attribution, payment verification and duplicate protection retained and covered by regression suites. |

## Database and storage

Read-only inspection confirmed the existing `website.records` JSON record store and its views (`customer_accounts`, `billing_orders`, `invoices`, `customer_enquiries`, onboarding, partners, commissions and support), along with `sites` and `schema_migrations`. The existing website database/role was used. No inventory database, new database, table, column, index or SQL schema migration was created.

Backward-compatible JSON extensions are used only on affected future records:

- Profiles: `customer_type`, defaulting historical profiles to `business` on read.
- New offers/orders/quotes: immutable audit version/entitlements; individual consumer purchase text/version/hash and approved country rule when that journey is configured.
- Existing enquiry: `commercial_journey_version`, structured `sales.requirements.audit`, `sales.audit_progress`, `sales.audit_assets` and `sales.audit_delivery`.
- Private objects: `customer-deliverables/<owner hash>/<project UUID>/<file UUID>/<SHA-256>` in the existing approved private storage adapter.

Production schema/record reads were audit-only. No production migration, profile edit, payment, accepted-agreement change or file upload was performed. Historical purchases and their agreed support are not backfilled with new entitlements.

## Consumer purchase and international billing review

The available source did not contain an approved consumer purchase/cancellation document or country-by-country consumer tax/service-start review sufficient to enable the expanded individual payment journey. The existing privacy source also retains its previously stated controller/retention review requirement. These are release/configuration matters; no generic policy, new tax rate, refund formula, commission percentage or automatic early-start waiver was invented.

Business checkout keeps the existing configured tax and payment pathway. Individual registration, enquiries and quotation requests work independently of enabling consumer payments. Individual payment is closed unless all of the following actual approved configuration is supplied:

- `CONSUMER_CHECKOUT_ENABLED=true` following approval.
- `CONSUMER_PURCHASE_REVIEW_REFERENCE`.
- `CONSUMER_PURCHASE_TERMS_VERSION`, `CONSUMER_PURCHASE_TERMS_TEXT`, `CONSUMER_CANCELLATION_TEXT`.
- `BILLING_CONSUMER_COUNTRY_TAX_JSON`: explicit reviewed country entries, not a wildcard copied from B2B.
- `CONSUMER_COUNTRY_RULES_JSON`: explicit service-start delay and review reference per supported country. There is no worldwide fallback rule. The UK route does not permit an unrecorded early start.

The user explicitly accepts the exact displayed terms version/hash; changed terms must be reloaded/reviewed. An immutable copy is stored on the order. No early-start consent is inferred. The configured country timing gates investigation work/allocation. This is not a claim that every jurisdiction is legally ready: classification, evidence of customer location, local rights, refund/cancellation operation and tax treatment must be reviewed before country activation.

Primary references checked during this review:

- UK Consumer Contracts Regulations 2013, particularly regulations 29–36: https://www.legislation.gov.uk/uksi/2013/3134/part/3/made
- GOV.UK distance/online selling guidance: https://www.gov.uk/online-and-distance-selling-for-businesses
- HMRC VAT Notice 741A, especially service classification, B2B/B2C and section 12: https://www.gov.uk/guidance/vat-place-of-supply-of-services-notice-741a

The implemented product scope and prices come from BT38's approved instructions, not these legal references. Production policy/configuration must be supplied by the authorised operator following appropriate review.

## Private delivery controls and operational limits

Private file uploads reuse existing Neon-compatible S3 settings and scanner variables. No storage credential or bucket was created or changed. Plain validated TXT can be delivered without a scanner; PDF/DOCX and MP4/WebM remain quarantined until the configured scanner reports clean. A revised audit cannot be marked complete without a ready written report and video. Rescans require an administrator action. Private delivery records `publication_permission=false`; there is no automatic publishing path.

For the existing 256 MB Fly machine, uploads default to 20 MiB with a hard 32 MiB configurable ceiling (`CUSTOMER_DELIVERABLE_MAX_BYTES`). Unauthorised large uploads are rejected before body buffering. Larger recordings need compression or a separately reviewed streaming/storage extension; they are not silently made public. No recorder, transcoder, background processing, polling or paid AI service is introduced.

Reports/recordings are created by the authorised delivery team and uploaded through the existing project administration. Technical partner quotations/allocation remain scoped to that customer enquiry and require their own accepted work agreement. This does not give a referral partner access to private customer deliverables.

## Release operations — only after deployment approval

1. Review this source, the approved V2 pricing and actual configured purchase/privacy/tax/scanner readiness. Keep consumer checkout disabled where approval/configuration is missing.
2. After a separately authorised deployment of the exact verified SHA to the existing commercial Fly app, use the existing administrator content seed action (`POST /api/admin/content/seed`, authenticated and same-origin) once. It aligns the saved catalogue and two exact known old audit training items. Review any returned manual-edit conflicts; do not force replacements.
3. Verify public five-option pricing, customer/B2B checkout and private delivery in that deployment. Activate individual payment countries only after their actual approved terms/tax/rules are supplied and tested. Do not merge, create infrastructure or modify `bt38-prod`.

## Verification strategy

Required checks: `npm test`, `npm run build`, `npm run validate`, `npm run test:ui`, and `node scripts/check-public-ui.mjs`.

The added backend regression tests all original development comparison entitlements, £0 no-sale behavior, individual/business validation, exact-term consumer acceptance, unconfigured-country/payment gates, server £99 pricing, duplicate payments, invoice ownership, separate implementation budget, credential rejection, private file ownership/quarantine/ranges, report/video completion conditions, technical acceptance/payment/service-start gates, optional quotations, historical clarification support and exact/idempotent content migrations with manual-edit conflicts.

The added browser suite exercises the actual frontend and Worker handlers on desktop/mobile: individual registration, five-option catalogue, synthetic UK/international checkout, mocked Merchant completion, invoice, requirements, administrator report and real WebM test-file upload, private customer download, committed event update and optional quotation. All records, identities, policy wording, tax and merchant/scanner responses in those tests are explicitly synthetic and disposable. No real purchase is made.

Existing regression coverage remains for business profiles, the three development packages, all partner models, Google sessions, quotations/CRM, payment webhooks, duplicate/referral validation, accepted agreements, technical fees, messages, authentication and permissions. Public comparisons retain their original pixel thresholds, six-slide interactions, zero storage reads on opening, 27 FAQ accordions and representative three-second controlled-network budgets. Fixed four-option assertions were updated to the approved five-option contract; security checks were not bypassed.

## Completed local verification

On 6 December 2026, all 22 backend/regression suites, the independent Node build and syntax validation, all six authenticated desktop/mobile browser suites and the independent public visual/interaction suite passed. Public checks covered desktop 1440, laptop 1024 and mobile 390/360 widths. The pricing-specific browser suite also passed after bounded screenshot capture and isolation of pricing styles from legacy homepage hero/card/button rules. It independently compares rendered hero, heading, card and action styles against the untouched V2 preview at desktop/mobile widths. Browser evidence is synthetic test data; payment completion and malware scanning are mocked, rather than live transactions or a live scanner certification.

A second read-only Neon comparison returned the same counts and record/revision/body fingerprints for all 26 existing record collections. No production record, schema, deployment or secret was modified. Live rollback remains `45f59a1594df9b87a136fbbf9394f01330b17683`. GitHub verification for the final commit must also pass before any separately approved deployment.

## Changed source files

- `.env.example`
- `.github/workflows/verify.yml`
- `docs/PRICING-EXTENSION-2026-12-06.md`
- `frontend/approved/faqs.html`
- `frontend/approved/pricing-v2.html`
- `frontend/approved/single-page.html`
- `frontend/manifest.json`
- `frontend/pages/contact.html`
- `frontend/pages/faqs.html`
- `frontend/pages/home.html`
- `frontend/pages/login.html`
- `frontend/pages/price.html`
- `frontend/pages/solutions.html`
- `frontend/pages/work-with-us.html`
- `frontend/public.css`
- `frontend/public.js`
- `runtime/file-objects.js`
- `runtime/server.js`
- `scripts/build-public-frontend.mjs`
- `scripts/check-account-alignment.mjs`
- `scripts/check-account-ui.mjs`
- `scripts/check-managed-resources.mjs`
- `scripts/check-node-http.mjs`
- `scripts/check-pricing-extension-ui.mjs`
- `scripts/check-pricing-extension.mjs`
- `scripts/check-public-ui.mjs`
- `scripts/check-sales-workflow.mjs`
- `scripts/fixtures/audit-walkthrough-synthetic.webm`
- `scripts/fixtures/pricing-development-scope-v1.json`
- `scripts/test-ui.mjs`
- `scripts/test.mjs`
- `worker/account-content.js`
- `worker/approved-account-content.json`
- `worker/audit-service.js`
- `worker/commercial-api.js`
- `worker/commercial-content.js`
- `worker/commercial-terms.js`
- `worker/consumer-policy.js`
- `worker/customer-accounts.js`
- `worker/customer-client.js`
- `worker/customer-deliverables.js`
- `worker/index.js`
- `worker/invoice-pdf.js`
- `worker/learning-client.js`
- `worker/partner-management-client.js`
- `worker/portal-client.js`
- `worker/portal-ui.js`
- `worker/pricing-content-revision.json`
- `worker/sales-api.js`
- `worker/sales-client.js`
- `worker/technical-projects.js`
