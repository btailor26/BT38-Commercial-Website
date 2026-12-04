# Partnership alignment — 4 December 2026

Branch: `sites-full-source-handover`. Production/rollback baseline: `c9d37bbe10e9dadac80fa817984eb88e4145042b`.
This is an implementation for review, not a production deployment or a financial-policy change.

## Contractual audit and release limitations

Read all three saved standard documents, their history, the actual accepted v1.0 document and its immutable hash, Programme Settings, and the incoming/outgoing payment code. The saved standard wording matches the existing GitHub wording. Rates remain 5% introduction, 5% BT38-assigned warm leads, and 10% full sales. The accepted v1.0 document has SHA-256 `c9e85786719b61e9bfe8ef9629502d80c8d96a42f1e522afc1033fa8f9bc971f`.

The actual agreements establish completion, customer acceptance, full customer payment in cleared funds, resolution of refunds/disputes, and BT38 verification/approval before commission is payable. They establish a project-specific confirmed payment date, and describe secure payout links. They do not establish a universal numeric clearance period, universal payout-day count, complete VAT/third-party deduction/partial-refund calculation formula, or a named outgoing payout provider. The disabled legacy settings' placeholder text and 30-day values must not be published as agreed policy.

The separate financial agreement review contains exact quotations and source record paths. No agreement wording or historical production record was changed. The code snapshots established conditions for future agreements, leaves genuinely undefined calculations blocked, and records real receipts without pretending uncalculated commission is earned. An outgoing secure payout-link adapter remains unconfigured. Recording an externally completed payout is a record-only operation, not a transfer or a substitute for that missing adapter.

## Finding disposition

| Finding | Implementation / evidence | Remaining limitation |
|---|---|---|
| F01 | Future issued agreements/referrals retain financial-condition snapshots; event-based clearance is distinct from an agreed numeric period; unknown calculation produces blockers, not invented amounts. | Existing accepted documents and six affected referrals are unchanged. Historical reconciliation requires separate reviewed authority. |
| F02 | Approval/payment require authoritative quote/order value and verified full gross settlement; net value is never assumed to equal gross. Partial, unverified, missing-gross and disputed evidence block eligibility. | Amount changes must already exist in the authoritative commercial record. |
| F03 | Programme Settings and earnings explain calculation readiness and provider blockers; unpublished placeholder settings stay disabled. | Undefined calculation details remain undefined. |
| F04 | Missing secure payout service is explicitly shown; no payment provider, bank collection form or transfer is invented. | Secure payout-link issuing is not implemented/configured and is not declared complete. |
| F05 | Technical approval shows approved capabilities and scope-dependent pending agreement; counters derive from real records. | Approval alone creates no job, contract or fee. |
| F06 | Agency technical navigation requires an approved technical capability. | Commercial and technical approval remain separate. |
| F07 | Digital approval and commercial agreement/acceptance are separately explained; administrator selects applicable existing model and social permissions. | No invented digital contract. Suitability of existing wording for an individual activity remains a commercial/legal decision. |
| F08 | Account suspension and terminated arrangements have distinct overview states. | Existing independent valid agreements retain their own status. |
| F09 | All-partner agreements have a separate administrator section; selected partner record does not display unrelated agreements. | Advanced authorised document exceptions remain available in Agreements. |
| F10 | One category-relevant approval form: open record, choose permissions, Approve/Reject. No typed reason or confirmation checkbox. Profile/history/documents remain separately expandable after approval. | Backend authorisation, origin, concurrency and audit controls remain enforced. |
| F11 | Four understandable technical permission groups; existing partially enabled management flags preserved until deliberately changed. | Capability is not actual work allocation. |
| F12 | Agreement acceptance is mandatory before administrator allocation. Legacy unaccepted reservations cannot activate work automatically on acceptance. | No real historical allocation was rewritten. |
| F13 | Application-approved, acceptance-pending, suspended and active agreement states are distinct; counts/filter share the same definition. Additional requests count separately. | One partner account can have multiple independent arrangements. |
| F14 | Counts-only admin bootstrap; lazy commercial sections/templates/settings; targeted receipt/refund selectors; lazy message bodies and 50-message pages with owner-scoped cursors and exact unread counts. Session snapshots/event patches retained. | Directory and inbox metadata remain session snapshots; explicit operational section views can load their relevant collection. No claim of unlimited-scale performance. |
| F15 | Read-only EXPLAIN ANALYZE inspected existing index use. Scoped owner lookup examined nine enquiry records (8.057ms); summary query examined nine relevant records (2.386ms). | Small live dataset is not a scale benchmark. No speculative index, DDL or schema change. |
| F16 | Controlled desktop/mobile browser budgets and screenshots are tested; public visual suite retained. | No universal live three-second guarantee. Earlier live TLS-dominated HTTP samples exceeded three seconds and do not identify an application bottleneck. |
| F17 | Explicit standard replacement: select published revision, issue replacement, partner explicitly accepts. Old rights/document stay intact pending acceptance. | Publishing alone never changes an accepted agreement. |
| F18 | Technical-only profiles omit extra commercial-model controls and commercial training/products; private admin shell retains BT38 branding without public navigation/footer. | Optional applications for additional partnership types stay collapsed and never grant rights by themselves. |

## Three-step operational review

| Workflow | Step 1 | Step 2 | Step 3 | Critical safeguard |
|---|---|---|---|---|
| Initial partner approval, all categories | Open applicant | Choose relevant permissions/models | Approve or Reject | No acceptance by administrator |
| Additional access | Open pending request | Choose permissions | Approve or Reject | Existing accepted permissions retained |
| Partner agreement | Open issued agreement | Review exact version/declaration | Explicitly accept | Authenticated owner, hash/version checks |
| Standard replacement | Open accepted agreement | Choose published revision | Issue replacement | Separate fresh partner acceptance |
| Technical arrangement | Scope and partner quotation | Agree quote and issue actual agreement; partner accepts | Administrator allocates and delivery begins | No allocation before acceptance |
| Warm lead assignment | Open lead | Choose eligible accepted warm-lead agreement | Assign lead | Existing attribution/financial safeguards |
| Partner referral | Open Manual Entry | Enter customer details and required data-sharing consent | Submit | Duplicate validation and owner attribution |
| Excel import | Select existing template/file | Review validated rows | Submit authorised rows | Per-row duplicate checks and idempotency |
| Profile/account management | Open partner information | Edit relevant fields/status | Save | Authorised audited change, concurrent-update check |
| Messaging | Open conversation | Write message | Send | Private ownership, escaped content, idempotency |
| Earlier message history | Open conversation | Select Earlier messages | Read bounded previous page | Owner-scoped cursor, no cross-conversation access |
| Commission | Review recorded financial evidence | Verify contractual conditions | Approve only if gates pass | Undefined basis/full settlement/provider blockers shown |
| Outgoing secure payout | Not activated | Actual configured provider required | Confirmed provider event required | No fabricated link, transfer or payment status |

The three steps describe user decisions, not a promise that legal review, a customer payment, or a partner's independent acceptance can be skipped.

## Verification

`npm test`, `npm run build`, `npm run validate`, `npm run test:ui`, and `node scripts/check-public-ui.mjs` are the required release checks. The new alignment suites are part of the ordinary backend/UI orchestrators and CI screenshot artifacts. Security/ownership/negative checks remain mandatory. All writes in these suites use isolated disposable synthetic stores. No real payment is created.

No deployment or automatic merge is authorised by this change. The Fly deployment workflow remains manual and requires the exact verified branch SHA. Production stays at the recorded rollback baseline until separately approved.
