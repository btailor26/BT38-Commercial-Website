# Partnership workflow extension — 3 December 2026

Audit baseline and rollback source: a9a552511330684d488f4f4ffee071c1d78bebe9, existing sites-full-source-handover branch. Successful baseline verification 47099248624 and deployment 47100467393 were inspected before implementation.

The audit confirmed compulsory sales-model/pipeline onboarding, commercial-only approval controls, combined pending counters and no complete private technical quotation/allocation/management workflow. Existing registration categories, commercial agreements, messaging, private documents, sales projects, commissions and checkout are retained.

## Storage and permissions

No database or SQL table is created and no production record is migrated or rewritten by this extension. Existing website.records stores additive partnership-type/availability fields on application/profile records when explicitly saved. Independent technical requests use technical/requests/{uuid}.json, owner-targeted technical/partners/{owner-hash}/{uuid}.json pointers and technical/awards/{existing-enquiry-id}/{project|management}.json allocation claims. Existing atomic update, audit events, recipient notifications and SSE transport are reused. Partner reads use only their owner index; existing commercial acceptance continues to govern sales/referral access.

Administrators independently approve contribution types and technical capabilities. Availability does not allocate work. Requests disclose only explicitly selected scope and cleared private files. Original quotation amount and ISO currency are retained without conversion. Accepted quotes do not constitute awards. Technical delivery/management agreements are separate, exact administrator-supplied documents with version, hashes, issuer, authenticated owner acceptance and immutable history. A pending allocation remains locked until explicit acceptance. Fee evidence records do not transfer money or create referral commissions. Reassignment atomically updates the affected requests and allocation claim; prior history and fees remain available.

## Operational limitations

Actual approved technical/management agreement wording must be supplied by BT38. No legal wording, fee rates or acceptance has been invented. File uploads retain existing private-storage configuration and quarantine/scanner requirements. Management/support eligibility is administrator-controlled; only assigned support requirements are shared, without private customer history. Payment evidence is manually recorded by authorised administration; no automatic payment execution is added. Test identities, agreements, documents and currencies are isolated synthetic fixtures.

## Verification

The dedicated backend regression checks technical/digital/agency and mixed onboarding, preserved commercial permissions, independent approval, original USD/JPY/KWD/INR currency handling, immutable quotation revisions, request and document privacy, explicit agreement acceptance, allocation gates, management reassignment/suspension, assigned support/work logs, evidence-only fees, private events and targeted storage. The real Chromium suite exercises desktop/mobile registration, quotation submission, agreement acceptance, activation and existing administrator Projects; screenshots and results are retained as CI artifacts. Existing full backend, build, validation, private UI and public UI suites remain mandatory deployment gates. Consult the exact commit's GitHub verification run for final results; adding a test is not evidence that it has passed.
