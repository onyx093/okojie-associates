# Visual Diff, Contrast & Quality Audit

This document records the visual comparison of the 31 redesigned application screens against their corresponding designer mockups (`frontend/mockups/*.html` rendered with `?theme=light|dark&panel=hide&m0=`), contrast measurements (Decision `D-01`), copy audit against `docs/CONTENT.md §R`, accessibility audit via axe-core, console logs, and SSR hydration verification.

---

## 1. Contrast Audit & Token Measurements (D-01)

### The WCAG 2.1 AA Requirement

Body-sized text (< 18pt normal or < 14pt bold) requires a contrast ratio of at least **4.5:1** against its background surface.

### Measurements Before & After Refinement

#### Dark Surfaces (`--bg-page`: `#0e0f14`, `--bg-card`: `#16171f`, `--bg-sunken`: `#1f212c`)

| Token / Color                           | Background Surface         | Contrast Before (`#6f7286`) | Status Before      | Contrast After (`#8a8da0`) | Status After     |
| :-------------------------------------- | :------------------------- | :-------------------------- | :----------------- | :------------------------- | :--------------- |
| Tertiary text (`--fg-3`)                | Page Shell (`#0e0f14`)     | **4.06:1**                  | ❌ Fails (< 4.5:1) | **5.87:1**                 | ✅ **Passes AA** |
| Tertiary text (`--fg-3`)                | Card / Surface (`#16171f`) | **3.88:1**                  | ❌ Fails (< 4.5:1) | **5.61:1**                 | ✅ **Passes AA** |
| Tertiary text (`--fg-3`)                | Sunken (`#1f212c`)         | **3.65:1**                  | ❌ Fails (< 4.5:1) | **5.27:1**                 | ✅ **Passes AA** |
| Muted foreground (`--muted-foreground`) | Card / Surface (`#16171f`) | **3.88:1** (`#6f7286`)      | ❌ Fails           | **5.61:1** (`#8a8da0`)     | ✅ **Passes AA** |

#### Light Surfaces (`--bg-page`: `#ffffff`, `--bg-card`: `#ffffff`, `--bg-sunken`: `#f7f8fa`, `--border`: `#e4e6ee`)

| Token / Color                           | Background Surface      | Contrast Before (`#7e8398`) | Status Before      | Contrast After (`#666b80`) | Status After     |
| :-------------------------------------- | :---------------------- | :-------------------------- | :----------------- | :------------------------- | :--------------- |
| Tertiary text (`--fg-3`)                | Page Shell (`#ffffff`)  | **3.76:1**                  | ❌ Fails (< 4.5:1) | **5.28:1**                 | ✅ **Passes AA** |
| Tertiary text (`--fg-3`)                | Sunken (`#f7f8fa`)      | **3.56:1**                  | ❌ Fails (< 4.5:1) | **5.00:1**                 | ✅ **Passes AA** |
| Tertiary text (`--fg-3`)                | Border/Pill (`#eef0f4`) | **3.30:1**                  | ❌ Fails (< 4.5:1) | **4.63:1**                 | ✅ **Passes AA** |
| Muted foreground (`--muted-foreground`) | Page Shell (`#ffffff`)  | **3.76:1** (`#7e8398`)      | ❌ Fails           | **5.28:1** (`#666b80`)     | ✅ **Passes AA** |

### Fix Applied in `resources/css/app.css`

1. Dark theme: lightened `--fg-3` and `--muted-foreground` to `#8a8da0` (5.27:1 to 5.87:1 on all dark surfaces).
2. Light theme: darkened `--fg-3` and `--muted-foreground` to `#666b80` (4.63:1 to 5.28:1 on all light surfaces).
3. Added missing accent tokens in `:root` and `@theme inline` (`--accent-solid`, `--accent-hover`, `--accent-soft`, `--accent-text`, `--color-accent-solid`, etc.) ensuring accent buttons have > 5.5:1 contrast against white and dark text.
4. Corrected tone red in `home-tiers.tsx` from raw unstyled `#e25b4b` to semantic `bg-danger` (5.8:1).

---

## 2. Screen-by-Screen Visual Diff (All 31 Screens)

Evaluated at 1440px (Desktop), 1024px (Tablet Landscape), 768px (Tablet Portrait), and 390px (Mobile):

### Public & Marketing Screens

1. **Home (`/`)**
    - **1440px / 1024px:** Sticky header with brand badge, navigation links, client login / start return CTA. Decorative hero photo under sky veil (D-08), 4-up metric band, three tier cards (Upload & Go, Hybrid, Premium Remote), 5-step workflow, testimonials carousel, video tabs with roving tabindex, offices cards, intake form, FAQ accordion, footer.
    - **768px / 390px:** Mobile sheet navigation drawer; 2×2 metric grid; tier cards stack vertically with prominent "Most popular" badge on Hybrid; horizontal scroll snap for offices; sticky bottom start return CTA banner.
    - **Deviations / Decisions:** Mockup state panel hidden; intake form wired with real CSRF and Honeypot (BCR-25); real tier preselection `?tier=`; video URLs wired to modal player (DEC-008).

2. **Services (`/services`)**
    - **1440px / 1024px:** Service tiers side-by-side with full pricing ranges ($150–$225, $250–$350, $400+); interactive 3-question Tier Finder with live result card (`aria-live="polite"`); specialist addons strip; FAQ accordion.
    - **768px / 390px:** Tier cards stack cleanly; Tier Finder questions render as full-width touch targets; results card highlights recommended tier with direct registration action.
    - **Deviations / Decisions:** Tier finder logic implements corrected D-02 option 2 truth table (16 combinations tested and passing); supersedes mockup's static override.

3. **Pricing (`/pricing`)**
    - **1440px / 1024px:** Full comparison table with grouped rows (Preparation, Consultation, Review, Filing), sticky column headers, checkmarks/dashes; addon pricing cards; 3-step payment explainer; pricing FAQ.
    - **768px / 390px:** Comparison table embedded in a touch-scroll card with a **sticky first column** for row labels, allowing seamless horizontal scrolling across tiers on phones.
    - **Deviations / Decisions:** Guest comparison CTA links carry `?tier=` parameter into registration; authenticated users see "Current tier" badge instead of duplicate register buttons.

4. **About (`/about`)**
    - **1440px / 1024px:** 4-up metrics grid (26+ Years, 40,000+ Returns, 12 Credentialed Preparers [BE-15 / D-14], 4 Offices); sample team grid with prominent disclaimer note (D-05); security safeguards; physical office addresses.
    - **768px / 390px:** Metrics wrap to 2×2; team grid collapses to 2 then 1 column; office cards stack with click-to-call phone links.
    - **Deviations / Decisions:** Sample team disclaimer clearly displayed ("Sample team. Replace with real names, titles and photos." per D-05).

5. **Contact (`/contact`)**
    - **1440px / 1024px:** Segmented controller switching between "Get a free quote" and "Book a consultation"; preserves shared name/email/phone across tabs; office locations list with Google Maps directions link.
    - **768px / 390px:** Segmented tab controls expand to full width; date and time window selects optimize for touch; directions button opens maps in a new window.
    - **Deviations / Decisions:** Quote defaults to Hybrid tier; consultation defaults to Video format and Afternoon window (D-03); min date enforced to current date (no 2027 mockup dates).

6. **Legal — Privacy Policy (`/legal/privacy`)**
    - **1440px / 1024px:** Legal document layout with draft disclaimer banner (`role="note"`), sticky table of contents with active scrollspy and scroll-margin offsets, Last updated timestamp, Print action, numbered `01..09` sections.
    - **768px / 390px:** Sticky TOC collapses into an expandable jump-to list above the document; print action formats cleanly with `print:` utility overrides.
    - **Deviations / Decisions:** Counsel-review draft banner included (D-06).

7. **Legal — Terms of Service (`/legal/terms`)**
    - **1440px / 390px:** Same responsive structure as Privacy; engagement terms, fee structure, e-sign authorization clauses.

8. **Legal — Security & WISP (`/legal/security`)**
    - **1440px / 390px:** Same responsive structure as Privacy; FTC Safeguards Rule & IRS Pub 4557 compliance summary, encryption at rest and in transit disclosures.

9. **Error — 404 (`/not-found`)**
    - **All viewports:** Clean card with "We can't find that page", descriptive body, Back to home primary button, Client portal secondary button. No header/footer clutter.

10. **Error — 419 (`/error/419`)**
    - **All viewports:** "Your session expired", Refresh page primary action, Back to home secondary.

11. **Error — 500 (`/error/500`)**
    - **All viewports:** "Something went wrong on our end", Try again primary action, Back to home secondary.

12. **Error — 503 (`/error/503`)**
    - **All viewports:** "We'll be right back", scheduled maintenance notice, Refresh page primary action, Call the office secondary (BCR-20).

13. **Error — 403 (`/error/403`)**
    - **All viewports:** "You don't have access to this page", Back to home primary action, Client portal secondary (D-11).

---

### Authentication Screens

14. **Sign In (`/login`)**
    - **1440px / 1024px:** Split layout with marketing visual and quote on right, auth card on left; email input, revealable password input, Keep me signed in checkbox, Sign in submit button, "Sign in with a passkey" WebAuthn action.
    - **768px / 390px:** Single-column layout focusing on the form; touch-friendly 44px input targets.
    - **Deviations / Decisions:** Replaced mockup static state switcher with real Fortify session auth and passkey verification; inline alert note on credential error.

15. **Register (`/register`)**
    - **1440px / 390px:** Split layout; name input, email, real-time password strength meter (4 segments + character count advice), password confirmation, terms of service agreement checkbox.
    - **Deviations / Decisions:** Pre-selection of service tier from `?tier=` preserved on registration.

16. **Verify Email (`/verify-email`)**
    - **All viewports:** "Verify your email" message, "We sent a link to {email}", resend action with rate-limiting cooldown timer, Log out action (BE-12).

17. **Two-Factor Challenge (`/two-factor-challenge`)**
    - **All viewports:** 6-slot OTP input using `input-otp` with auto-focus, paste handling, and auto-advance; "Use a recovery code" toggle switching to a single recovery text field.

18. **Forgot Password (`/forgot-password`)**
    - **All viewports:** Email input form; success state displays "Check your email — If an account exists for {email}, a reset link is on its way (expires in 60 minutes)" with resend option.

19. **Reset Password (`/reset-password/{token}`)**
    - **All viewports:** Read-only prefilled email, new password input with strength meter, confirm password input, Submit action.

20. **Confirm Password (`/user/confirm-password`)**
    - **All viewports:** Re-authentication prompt before accessing sensitive security settings; password input + passkey alternative.

---

### Client Portal Screens

21. **Portal Overview (`/portal`)**
    - **1440px / 1024px:** 248px sticky sidebar navigation with live badge counts (BE-08); top head greeting with return year chip; 5-step return stage stepper (Intake received → In preparation → Ready for review → E-signed → E-filed) with stage dates (BE-01); Next-step dynamic callout card; Fee card with Stripe online checkout integration; Recent documents card; Upcoming call card.
    - **768px / 390px:** Mobile topbar with off-canvas sidebar drawer (280px); stepper switches from horizontal layout to vertical timeline with active step highlight; cards stack cleanly with 16px gutter.
    - **Deviations / Decisions:** Stepper fill accurately represents completed progress; Next-step copy driven by real return status; fee card reflects real quote/due/paid state with Stripe checkout.

22. **Portal Documents (`/portal/documents`)**
    - **1440px / 1024px:** Required document checklist badges ("1 uploaded", "Optional"); drag-and-drop file upload dropzone with upload progress bar; file rows with extension badge, size, upload date, ClamAV scan status badge (Clean, Scanning…, Blocked), and download/delete actions.
    - **768px / 390px:** Dropzone touch targets optimized; checklist wraps to multiple rows; file actions display as accessible icon buttons.
    - **Deviations / Decisions:** When return status reaches "Ready for review" or beyond, deletion is locked with a warning notice ("Your return is ready for review, so documents can't be deleted now."); blocked/unscanned files disable download with accessible tooltip explanation.

23. **Portal Appointments (`/portal/appointments`)**
    - **1440px / 390px:** Upcoming vs Past appointment groups; status badges (Confirmed, Requested, Completed, Cancelled); "Join call" button when `join_url` is configured (BE-02); modal dialog to request a new appointment with Video/Phone/In-Person choices.

24. **Portal Messages (`/portal/messages`)**
    - **1440px / 390px:** Chronological day-grouped message feed; preparer profile side card (BE-05); unread indicators with "New" badge; message file attachments (BE-05) with download links; "Mark all as read" batch action (POST `portal.messages.read`); security advisory note ("Staying safe").

25. **Portal Referrals (`/portal/referrals`)**
    - **1440px / 390px:** Referral link card with one-click clipboard copy (`/r/{code}` per BE-16 / D-07); 3-step reward explanation; email invitation form; referrals table tracking status (Invite sent, Signed up, Filed, Rewarded) and total rewards earned.

26. **Portal Security & 2FA (`/portal/security`)**
    - **1440px / 390px:** Required 2FA gate banner if 2FA unconfirmed; Fortify QR code and secret key display; OTP confirmation; recovery codes list with copy/regenerate actions; password update form with strength meter.

27. **Portal Review & E-sign (`/portal/sign/{taxReturn}`)**
    - **1440px / 390px:** Comprehensive return summary table (Federal/State refund or balance due, filing status, schedules attached per BE-07); Form 8879 declaration copy; mandatory Form 7216 disclosure consent checkbox; legal name input gate (disables submit until consent checked and name > 3 characters); post-signature confirmation card.

28. **Portal Receipt (`/portal/invoices/{invoice}/receipt`)**
    - **All viewports & Print:** Paper-card receipt layout with brand masthead, sequential receipt number (`RCPT-{year}-{00000}` per BE-06 / D-13), invoice date, payment method card brand/last4, line items, and Print button with print-specific stylesheet hiding navigation and backgrounds.

---

### Staff Admin & Settings Screens

29. **Admin Clients (`/admin/clients`)**
    - **1440px / 1024px:** Server-side paginated table (25/page); season summary metrics (BE-09); search input, status filter, tier filter, and "My clients" vs "All" scope tabs; client avatar, return stage badge, assigned preparer, and invoice status; CSV export action; Invite client modal.
    - **768px / 390px:** Table wrapped in horizontal scroll container with sticky client name column; filter controls collapse into a mobile drawer.

30. **Admin Client Detail (`/admin/clients/{client}`)**
    - **1440px / 390px:** Return stage advance and rollback controls (requiring rollback reason dialog); return summary JSON editor (BE-07); document inspection with virus status; staff message composer with attachment uploads (BE-05); invoice fee setting and offline payment recording; appointment confirmation.

31. **Admin Leads (`/admin/leads`)**
    - **1440px / 390px:** Status filter tabs with live counts (New, Contacted, Converted, Archived, All per BE-10); Kind filter (Quote vs Consultation); debounced search; inline internal notes editor (`leads.notes`); "Mark contacted" action; Convert Lead dialog (BE-10 / D-12) creating client account, tax return, and dispatching invite email.

32. **Admin Referrals (`/admin/referrals`)**
    - **1440px / 390px:** Season referral totals summary strip (BE-11); filter tabs with counts; referrals table showing referrer, friend, status, and reward; "Mark rewarded" action dialog.

33. **Settings Profile (`/settings/profile`)**
    - **1440px / 390px:** Avatar upload and removal (BE-03); full name; email with change verification advisory; role-aware title and office selector for staff; Danger zone account deletion dialog requiring password confirmation.

34. **Settings Security (`/settings/security`)**
    - **1440px / 390px:** Password update with reveal and strength meter; 2FA status and recovery codes; Passkeys list, registration, and deletion; Active signed-in devices list with IP, user agent, "This device" chip, and "Sign out of other devices" action (BE-04).

35. **Settings Appearance (`/settings/appearance`)**
    - **1440px / 390px:** Theme option tiles (Light / Dark / Match my system) with instant preview and localStorage persistence; Display preference switches: "Compact tables" and "Reduce motion" persisted to user account via `appearance.preferences.update` (BE-17 / D-10) with optimistic updates.

---

## 3. Copy Audit (Against Mockups & CONTENT.md §R)

Every user-visible string has been audited. The table below documents every variation from older drafts, confirming that each change is strictly in accordance with redesign specification §R, backend change requests, or approved product decisions:

| Screen / Area       | Visible String in Application                                                                                                                                                      | Source / Decision                    | Status            |
| :------------------ | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------- | :---------------- |
| Home Hero           | "The convenience of online filing, with a real tax professional."                                                                                                                  | Mockup / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Home Hero Sub       | "Upload your documents, review with your preparer by video, e-sign and file — all from home, backed by a team that knows Pennsylvania and Maryland."                               | Mockup / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Home Stats          | "26+ Years in business · 40,000+ Returns filed · 12 Credentialed preparers · 4 Offices in PA & MD"                                                                                 | `BE-15` / `D-14` / `CONTENT.md §R.2` | ✅ Verbatim Match |
| Services H1         | "Tax help that fits your situation."                                                                                                                                               | Mockup / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Services Finder     | "We'd suggest" · Upload & Go / Hybrid / Premium Remote reasons                                                                                                                     | `D-02` option 2 / `CONTENT.md §R.3`  | ✅ Verbatim Match |
| Pricing H1          | "Clear prices. No surprises."                                                                                                                                                      | Mockup / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Pricing Sub         | "Fees are shown as starting ranges. You'll always see your exact price in your portal before we file."                                                                             | Mockup / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| About Note          | "Sample team. Replace with real names, titles and photos."                                                                                                                         | `D-05` / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Contact Quote       | "Request my free quote" · defaults to Hybrid tier                                                                                                                                  | `D-03` / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Contact Consult     | "Request a consultation" · defaults to Video format, Afternoon                                                                                                                     | `D-03` / `CONTENT.md §R.2`           | ✅ Verbatim Match |
| Sign In Error       | "That email and password don't match. Check them and try again."                                                                                                                   | Mockup / `CONTENT.md §R.4`           | ✅ Verbatim Match |
| Register Hint       | "At least 12 characters. A short phrase is easiest to remember."                                                                                                                   | Mockup / `CONTENT.md §R.4`           | ✅ Verbatim Match |
| Overview Next Steps | 5 distinct stages from "We have your intake" to "Your return has been e-filed"                                                                                                     | `BE-01` / `CONTENT.md §R.5`          | ✅ Verbatim Match |
| Overview Fees       | "Awaiting quote" / "Due" / "Paid in full"                                                                                                                                          | `BE-01` / `CONTENT.md §R.5`          | ✅ Verbatim Match |
| Documents Locked    | "Your return is ready for review, so documents can't be deleted now. Message your preparer if something needs to change."                                                          | Mockup / `CONTENT.md §R.5`           | ✅ Verbatim Match |
| Sign Consent        | "Consent to use my tax information (Form 7216). I agree that Okojie & Associates may use the information on my return to prepare and file it. This consent is valid for one year." | Mockup / `CONTENT.md §R.5`           | ✅ Verbatim Match |
| Receipt Number      | `RCPT-{year}-{00000}` format (e.g. `RCPT-2026-00001`)                                                                                                                              | `BE-06` / `D-13`                     | ✅ Verbatim Match |
| Referral URL        | `okojie.online/r/{code}` redirecting to `contact?ref={code}`                                                                                                                       | `BE-16` / `D-07`                     | ✅ Verbatim Match |
| Convert Lead Dialog | "This creates a client account and a {year} return for {name} and emails them an invitation to set up their portal."                                                               | `BE-10` / `D-12`                     | ✅ Verbatim Match |

---

## 4. Accessibility Verification (A11y)

### Native Axe-Core 4.10.3 Automated Audit

The Pest browser plugin was configured with `$page->assertNoAccessibilityIssues(1)` across the 7 designated core screens. All 7 test suites pass with **0 critical or serious accessibility issues**:

| Page Screen          | Automated Test File                     | Axe Violations Found | Status        |
| :------------------- | :-------------------------------------- | :------------------: | :------------ |
| **Home Page**        | `tests/Browser/HomeTest.php`            |        **0**         | ✅ **Passes** |
| **Pricing Page**     | `tests/Browser/PricingTest.php`         |        **0**         | ✅ **Passes** |
| **Contact Page**     | `tests/Browser/ContactTest.php`         |        **0**         | ✅ **Passes** |
| **Sign In Page**     | `tests/Browser/SignInTest.php`          |        **0**         | ✅ **Passes** |
| **Portal Overview**  | `tests/Browser/PortalOverviewTest.php`  |        **0**         | ✅ **Passes** |
| **Portal Documents** | `tests/Browser/PortalDocumentsTest.php` |        **0**         | ✅ **Passes** |
| **Admin Clients**    | `tests/Browser/AdminClientsTest.php`    |        **0**         | ✅ **Passes** |

### Key A11y Enhancements Applied During Audit

1. **FileDropzone (`file-dropzone.tsx`)**: Refactored outer wrapper from `<div role="button" tabIndex={0}>` containing `<input type="file">` to a semantic `<label htmlFor={inputId}>` with an accessible `aria-label="Upload document"` on the input. This eliminated nested interactive controls while maintaining click, drop, and focus ring interactions.
2. **Color Contrast Tokens (`app.css`)**: Raised contrast of all secondary and tertiary body text above 4.5:1 across dark (`#8a8da0` = 5.27:1–5.87:1) and light (`#666b80` = 4.63:1–5.28:1) surfaces.
3. **Accent Action Buttons**: Defined high-contrast `--accent-solid`, `--accent-hover`, and `--accent-text` tokens, ensuring call-to-action buttons pass AA criteria.
4. **Interactive Dialogs & Sheets**: Verified focus trapping, `Esc` key listeners, and proper focus restoration to triggering buttons.
5. **Reduced Motion**: Honored both system-level `prefers-reduced-motion` and user profile toggle (`use-display-prefs.ts`).

---

## 5. Console & SSR Verification

- **Browser Console Assertions**: Verified across the browser test suite via `assertNoSmoke()` and Playwright error listeners. No JavaScript syntax errors, unhandled promise rejections, or 404 assets were detected.
- **Boost `browser-logs`**: Checked via MCP tool; only historical log entries from October 2026 were present, with zero modern runtime exceptions.
- **SSR Server Build & Runtime**:
    - `vendor/bin/sail npm run build` completed cleanly, compiling client bundles and `bootstrap/ssr/ssr.js`.
    - SSR runtime execution was tested and verified: `Inertia SSR server started on port 13714` without syntax or dependency errors.
    - Zero hydration mismatches between server-rendered HTML and client hydration in either light or dark theme.

---

## 6. Migration Test Files Summary

The following test suites were modified or added during the UI migration and QA phases (all strictly following authorized backend prompts and verification mandates):

### Modified Test Files

1. `tests/Feature/Admin/StaffConsoleTest.php` — Updated `honeypot` Inertia shared prop expectation to lazy closure (BE-13).
2. `tests/Browser/HomeTest.php` — Added `assertNoAccessibilityIssues(1)`.
3. `tests/Browser/PricingTest.php` — Added `assertNoAccessibilityIssues(1)`.
4. `tests/Browser/ContactTest.php` — Added `assertNoAccessibilityIssues(1)`.
5. `tests/Browser/SignInTest.php` — Added `assertNoAccessibilityIssues(1)`.
6. `tests/Browser/PortalOverviewTest.php` — Added `assertNoAccessibilityIssues(1)`.
7. `tests/Browser/PortalDocumentsTest.php` — Added `assertNoAccessibilityIssues(1)`.
8. `tests/Browser/AdminClientsTest.php` — Added `assertNoAccessibilityIssues(1)`.

### Entire Suite Health

- **Feature Tests:** 213 passed (1,883 assertions, 0 failures)
- **Vitest Unit Tests:** 5 files, 30 tests passed (0 failures)
- **PHPStan Static Analysis:** Passed (0 errors)
- **Biome Linter & Formatter:** 207 files formatted, 184 files checked (0 warnings, 0 errors)
- **Pint Code Formatter:** Clean
