# CONTENT — All Copy, Data, and Microcopy

> **Redesign 2026 — Implementation Complete.** All copy defined in **§R** is live across production React components. **The mockups in `frontend/mockups/*.html` and the live components in `resources/js/` are the authoritative source for headings, ledes, labels, toasts, and empty states.** This file records data values (tiers, add-ons, offices, FAQs, testimonials) and all copy changes in **§R**. Where §R conflicts with the older sections below, **§R wins**. Older sections are retained for reference data.

Tags: **[OBSERVED]** verbatim from screenshots · **[DRAFTED]** written by me because the original was hidden/collapsed. Replace brand-specific values (name, phones, addresses, testimonials, stats) with your own if you are not the original firm.

---

## 1. Global

**Page title:** Okojie & Associates, Inc. — Okojie Online Tax Preparation [OBSERVED]
**Meta description:** The convenience of online filing, with a real tax professional who knows Philadelphia and Baltimore. Secure portal, e-sign, and e-file with Okojie & Associates. [OBSERVED]

**Header**

- Wordmark: Okojie & Associates, Inc. / sub-label: Okojie Online
- Links: Home · Services · Pricing · About · Contact
- Guest: Client Login · [Start My Return Online]
- Authed: My Portal · [Sign out]

**Footer**

- Blurb: The convenience of online filing, with a real tax professional who knows Philadelphia and Baltimore. Serving individuals, families, and small businesses for 26+ years.
- Newsletter placeholder: Email for tax tips & deadlines · Button: Subscribe
- Column titles: Explore · Offices
- Explore links: Home, Services, Pricing, About, Contact, Client Login
- Offices list: 5601 Germantown Ave, Philadelphia, PA / 2301 N. Broad St, Philadelphia, PA / 6300 W. Chelten Ave, Philadelphia, PA / 4100 Liberty Heights Ave, Baltimore, MD
- Legal left: © {year} Okojie & Associates, Inc. All rights reserved. _(original has a double period — fix)_
- Legal right: IRS Publication 4557 & FTC Safeguards compliant · Written Information Security Plan (WISP)

**Newsletter states [DRAFTED]:** success "Thanks — you're subscribed. Watch for tax tips and deadline reminders." · error "Please enter a valid email."

---

## 2. Home

**Badge:** 26+ years · Philadelphia & Baltimore
**H1:** The convenience of online filing, with a real tax professional.
**Sub:** Okojie Online brings 26+ years of Philadelphia and Baltimore tax expertise to a secure, fully remote experience — upload, review, e-sign, and file without leaving home.
**CTAs:** Start My Return Online · Book a Free Consultation
**Trust row:** Secure client portal · Credentialed preparers · Local PA & MD knowledge

**Stats:** 26+ Years in business · 40,000+ Returns filed · 12 Credentialed preparers · 4 Offices in PA & MD

**Section: Three ways to file**
Sub: Pick the level of support that fits — every tier includes a real, credentialed preparer.
Link: See full pricing and what's included →

**Section: How it works** — Sub: Five steps from start to filed — no office visit required.

| Step | Title           | Body                                                                                  |
| ---- | --------------- | ------------------------------------------------------------------------------------- |
| 1    | Book            | Choose a service tier and book online in minutes. [OBSERVED]                          |
| 2    | Upload          | Securely upload your documents to your private portal. [OBSERVED]                     |
| 3    | Prepare         | A credentialed preparer builds your federal and state return. [DRAFTED]               |
| 4    | Review & e-sign | Review your return by video or phone, then sign electronically (Form 8879). [DRAFTED] |
| 5    | E-file          | We e-file your return and you pay online. Track every step in your portal. [DRAFTED]  |

**Section: What clients say** — Sub: Real families and business owners across Philadelphia and Baltimore.

| Stars                                                                                          | Quote                                                                                                                                                    | Name      | Location                 |
| ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ------------------------ |
| 5                                                                                              | "I have been coming to Okojie for years. This year I did everything online from my phone and still talked to my preparer. Same people, way less hassle." | Denise R. | Germantown, Philadelphia |
| 5                                                                                              | "They caught a credit my old preparer missed and handled an IRS letter for me. Worth every penny."                                                       | Marcus T. | Baltimore, MD            |
| 5                                                                                              | "I am self-employed with income in three states. The Premium Remote tier made it painless and I finally understand my quarterly estimates."              | Priya S.  | Cherry Hill, NJ          |
| _(The carousel has prev/next arrows, implying more than 3 items; add a few more of your own.)_ |

**Section: Watch & Learn** — Sub: Short videos on getting started, using your portal, and hearing from clients.

| Group                                                       | Title                           | Description                                                                                                        |
| ----------------------------------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Getting Started                                             | How Okojie Online Works         | A two-minute walkthrough of the online service line — from booking to e-file. Sample video; replace with your own. |
| Getting Started                                             | Choosing the Right Service Tier | Upload & Go, Hybrid, or Premium Remote? Here is how to pick. Sample video; replace with your own.                  |
| How-To / Portal Guides                                      | How to Upload Your Documents    | A step-by-step guide to uploading W-2s, 1099s, and IDs to your secure portal. Sample video; replace with your own. |
| How-To / Portal Guides                                      | How to E-Sign Form 8879         | What the e-file authorization means and how to sign it in your portal. Sample video; replace with your own.        |
| Client Stories                                              | Denise's Story                  | A long-time Germantown client on filing online without losing her preparer. Sample video; replace with your own.   |
| Client Stories                                              | Marcus on IRS Notices           | How a Baltimore client got an IRS letter resolved without the stress. Sample video; replace with your own.         |
| _(Descriptions partially legible; completed where blurry.)_ |

**Section: Find us in person** — Sub: Three Philadelphia offices and one in Baltimore — or work with us entirely online.

**Referral banner**

- Badge: Refer a Friend
- H2: Earn $25–$50 for every friend you refer
- Body: Know someone who dreads tax season? Send them our way. When they file with Okojie Online, you earn a reward — and they get a real tax professional who knows Philadelphia and Baltimore.
- Buttons: Get my referral link · Refer someone now
- Mini-card 1: **Share your link** — Every client gets a unique referral code and link in their portal.
- Mini-card 2: **They file, you earn** — When your friend becomes a client, you earn $25–$50.

---

## 3. Service tiers (shared by Home, Services, Pricing)

### Upload & Go

- Slug: `upload_and_go`
- Tagline: Fully remote, start to finish
- Price: starting at **$150–$225**
- Description: Book online, upload your documents to the secure portal, and a credentialed preparer handles the rest. Review by video or phone, e-sign, and e-file — no office visit required.
- Features: Secure portal document upload · Preparer-prepared federal + state return · Review by video or phone · IRS-compliant e-signature (Form 8879) · E-file and online payment
- Best for: W-2 households, students, gig workers, and out-of-area clients
- CTA: Choose Upload & Go

### Hybrid

- Slug: `hybrid`
- Tagline: Drop off or upload — review in office or by video
- Price: starting at **$225–$350**
- Description: The best of both worlds. Bring your documents to a Philadelphia or Baltimore office, or upload them online. Sit down with your preparer in person or meet by video.
- Features: In-office drop-off or secure upload · In-person or video review · EITC and Child Tax Credit maximization · Prior-year comparison · IRS-compliant e-signature and e-file
- Best for: Families, EITC/CTC filers, and first-time clients
- CTA: Choose Hybrid

### Premium Remote

- Slug: `premium_remote`
- Tagline: A dedicated preparer, year-round
- Price: starting at **$400–$900**
- Description: For complex returns and ongoing strategy. A dedicated preparer handles Schedule C/E, multi-state filings, and year-round planning so there are no surprises.
- Features: Dedicated preparer · Schedule C and Schedule E support · Multi-state (PA / MD / NJ / DE) · Quarterly estimates and year-round planning · Priority support
- Best for: Self-employed, landlords, and small business owners
- CTA: Choose Premium Remote

---

## 4. Add-ons

| Name                  | Description                                                                | Price     |
| --------------------- | -------------------------------------------------------------------------- | --------- |
| Prior-year amendments | Amend a previously filed return to claim missed credits or correct errors. | $150–$500 |
| IRS notice response   | We read the notice, respond on your behalf, and keep you informed.         | $125–$400 |
| ITIN applications     | New or renewed ITIN applications with certified documentation review.      | $150–$300 |
| Bookkeeping           | Monthly bookkeeping for small businesses and self-employed clients.        | $100–$500 |
| Quarterly estimates   | Estimated tax calculations and payment reminders each quarter.             | $75–$250  |

Services page heading: **Add-ons** · Sub: Available with any tier. Priced as ranges depending on complexity. · Table headers: Service · What it covers · Starting at
Pricing page heading: **Add-ons** · Sub: Add any of these to your tier.

---

## 5. Services page

- H1: Services
- Sub: From a simple W-2 return to multi-state small-business filings — choose the tier that matches your situation, and add specialized help when you need it.
- Quote panel H2: Not sure which tier fits?
- Quote panel body: Send us your situation and a preparer will recommend the right service — no obligation.
- FAQ H2: Frequently asked questions

## 6. Pricing page

- H1: Transparent pricing
- Sub: Fees are shown as starting ranges. You will always know your exact price before we file — no surprises.
- FAQ H2: Pricing questions

## 7. About page

- H1: A neighborhood firm, now online
- Body: Okojie & Associates, Inc. has prepared tax returns for Philadelphia and Baltimore families and small businesses for over 26 years. Okojie Online is the same firm — the same credentialed preparers — with a secure, fully remote way to work with us.
- Stats: 26+ Years serving PA & MD taxpayers · 40,000+ Returns prepared and filed · 4 Offices across Philadelphia & Baltimore
- H2: Your data is protected · Sub: Security is not an afterthought — it is built into every step of how we work.
- Cards: IRS Publication 4557 / We follow the IRS's data-security guidance for tax professionals. · FTC Safeguards Rule / A written information security plan (WISP) governs how we protect client data. · Multi-factor authentication / Every client account is protected with MFA. · IRS-compliant e-signature / Form 8879 e-file authorization with Form 7216 consent.

## 8. Contact page

- H1: Get in touch
- Sub: Start your return online, book a free consultation, or reach us at any of our four offices.
- Info cards: **Call us** (215) 555-0142 · **Email** hello@okojieonline.com · **Hours** Mon–Fri 9am–6pm
- Quote panel: H2 Start My Return Online · Body: Tell us about your situation and a preparer will follow up within one business day. · Bullets: No obligation, no pressure / A real preparer reviews your situation / Your information stays private and secure
- Quote fields: Full name · Phone · Email · Service tier interest (Select a tier) · Brief situation (placeholder: W-2 employee, self-employed, back taxes, etc.) · Button: Request my free quote
- Consult card: Book a free consultation · Full name · Phone · Email · Preferred date (dd/mm/yyyy native) · Time window (Any) · Format (Video call) · Notes · Button: Request consultation
- Select options [DRAFTED]: Tier — Upload & Go, Hybrid, Premium Remote, Not sure · Time window — Any, Morning, Afternoon, Evening · Format — Video call, Phone call, In person

**Form states [DRAFTED]**

- Quote success: "Thanks, {firstName}! A preparer will follow up within one business day."
- Consult success: "Request received. We'll confirm your consultation by email shortly."
- Generic error: "Something went wrong. Please try again or call (215) 555-0142."
- Validation: "Please enter your name." / "Enter a valid email address." / "Choose a date today or later."

## 9. Offices

| City             | Address                  | Phone          | Hours                          |
| ---------------- | ------------------------ | -------------- | ------------------------------ |
| Philadelphia, PA | 5601 Germantown Ave      | (215) 555-0142 | Mon–Fri 9am–6pm · Sat 10am–2pm |
| Philadelphia, PA | 2301 N. Broad St         | (215) 555-0178 | Mon–Fri 9am–6pm                |
| Philadelphia, PA | 6300 W. Chelten Ave      | (215) 555-0193 | Mon–Fri 9am–5pm · Sat 10am–1pm |
| Baltimore, MD    | 4100 Liberty Heights Ave | (410) 555-0166 | Mon–Fri 9am–6pm                |

## 10. FAQ (8 questions; same on Home, Services, Pricing)

Questions are **[OBSERVED]**. Answers are **[DRAFTED]** — have the firm/counsel review before publishing.

1. **Do I have to come into an office?**
   No. Upload & Go and Premium Remote are fully remote: you upload documents to your secure portal, review by video or phone, and e-sign. Hybrid lets you drop off documents or meet in person at one of our Philadelphia or Baltimore offices if you prefer.
2. **How do I send my documents securely?**
   Through your private client portal. Files are encrypted in transit and at rest and are visible only to you and your preparer. Please don't send W-2s, IDs, or Social Security numbers by regular email or text.
3. **Is the e-signature legally valid?**
   Yes. We use IRS Form 8879 (IRS e-file Signature Authorization), which the IRS permits for electronically filed returns. You'll review your return and sign electronically in your portal before we file.
4. **How much will my return cost?**
   Fees start in these ranges by tier — Upload & Go $150–$225, Hybrid $225–$350, Premium Remote $400–$900 — and depend on the complexity of your return. You'll always know your exact price before we file.
5. **Can you help with back taxes or an IRS notice?**
   Yes. Our IRS notice response add-on covers reading the notice, responding on your behalf, and keeping you informed. We can also prepare prior-year returns and amendments.
6. **Do you serve clients outside Philadelphia and Baltimore?**
   Yes. Our remote tiers work anywhere in the U.S., and Premium Remote supports multi-state filings including PA, MD, NJ, and DE.
7. **How is my personal information protected?**
   We follow IRS Publication 4557 and the FTC Safeguards Rule under a written information security plan (WISP). Every client account is protected with multi-factor authentication, and access to your files is limited and logged.
8. **When will I get my refund?**
   After we e-file, the IRS issues most refunds within about 21 days if there are no issues; direct deposit is fastest. Timing can vary with state processing, credits claimed (such as EITC/ACTC), and any IRS review.

## 11. Auth screens

- Badge: Secure client portal
- H1: Sign in to Okojie Online
- Sub: Upload documents, review your return status, e-sign, and pay — all in one place.
- Placeholders: you@example.com · Password
- Sign-in: [Sign in] · Need an account? Sign up
- Sign-up: [Create account] · Have an account? Sign in
- Footer helper: New here? **Start your return online** or create an account above.
- Errors [DRAFTED]: "Incorrect email or password." / "Password must be at least 12 characters." / "An account may already exist for this email. Try signing in." / "Too many attempts. Please wait a few minutes."

## 12. Portal

- Header: Welcome back / {email or name} / badge: No tier selected (or tier name)
- Sidebar nav: Your return → Overview · Documents · Appointments · Messages · Account → Referrals · Security & 2FA (see §R)

**Overview**

- Card: Your return status → Intake received · In preparation · Ready for review · E-signed · E-filed
- NEXT STEP: We're moving to: In preparation. We'll keep you posted here.
- Invoice: Your fee for your return. · $225 (observed amount) · [Pay Now]
- Tiles: 0 Documents · 0 Referrals

**Documents**

- Upload a document · Only you and your preparer can see these files.
- Document type: W-2 (default) — options [DRAFTED]: W-2, 1099, ID, Prior return, Other
- Drop zone: Drag & drop or click to upload · W-2, 1099, ID, prior return — PDF, image, or spreadsheet
- Your documents · Empty: No documents yet. Upload your first one to get started.

**Appointments**

- Request an appointment · Preferred date · Time window (Morning) · Format (Video) · Topic (placeholder: Return review, planning, IRS notice...) · Notes · [Request appointment]
- Your appointments · Empty: No appointments yet.
- Options [DRAFTED]: Time window — Morning, Afternoon, Evening · Format — Video, Phone, In person

**Referrals**

- Refer a friend · Share your link — you earn $25–$50 when they file.
- Link example: `https://{domain}/contact?ref=OKJ-674SU5` · [Copy]
- Friend's name · Friend's email · [Send referral]
- Your referrals · Empty: No referrals yet. Share your link to get started.

**Messages**

- Messages from your preparer · Empty: No messages yet. Your preparer will post updates here as your return progresses.

---

## 13. Sample email copy [DRAFTED]

**Referral invite (to friend)**
Subject: {Referrer} thinks you'd like Okojie Online
Body: {Referrer} referred you to Okojie Online — real, credentialed tax preparers who know Philadelphia and Baltimore, with a secure online portal. Start your return here: {link}. No obligation.

**Status changed**
Subject: Your return update: {Status}
Body: Your return is now **{Status}**. {NextStepText} Sign in to your portal for details: {portalLink}.

---

## R. Redesign 2026 — copy deltas and new strings

### R.1 Rules

- Take presentational copy (H1/H2, ledes, button labels, toasts, empty states, hints) from the mockup HTML. Take **data** (prices, features, offices, FAQ answers, stats) from props/config.
- Never ship mockup sample data: names (Denise Robinson, Marcus Thompson…), `$275`, `RCPT-2027-00418`, `okojie.online/r/DENISE-R`, dates in 2027, team members (D-05), refund amounts.

### R.2 Public pages (changed headings and ledes)

| Page      | Eyebrow / chip                         | H1                                                                  | Lead                                                                                                                                                         |
| --------- | -------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Home hero | "26+ years · Philadelphia & Baltimore" | The convenience of online filing, with a **real tax professional.** | Upload your documents, review with your preparer by video, e-sign and file — all from home, backed by a team that knows Pennsylvania and Maryland.           |
| Services  | Services                               | Tax help that fits **your situation.**                              | From a simple W-2 return to multi-state small-business filings. Choose the tier that matches how you want to work, and add specialist help when you need it. |
| Pricing   | Pricing                                | Clear prices. No surprises.                                         | Fees are shown as starting ranges. You'll always see your exact price in your portal before we file.                                                         |
| About     | About us                               | A neighborhood firm, now online.                                    | For more than 26 years, Okojie & Associates has prepared returns for Philadelphia and Baltimore families and small businesses.                               |
| Contact   | Contact                                | Talk to a real person.                                              | Start your return online, book a free consultation, or reach us at any of our four offices.                                                                  |
| Privacy   | Privacy & compliance                   | Privacy policy                                                      | —                                                                                                                                                            |
| Terms     | Engagement terms                       | Terms of service                                                    | —                                                                                                                                                            |
| Security  | Security (WISP)                        | Security and data safeguards                                        | —                                                                                                                                                            |

Home section headings: "Three ways to file" · "From start to filed, without an office visit" · "What clients say" · "See how it works before you start" · "Find us in person" (+ "Prefer to stay home?") · "Earn $25–$50 for every friend you refer" · "Start your return online" · "Questions, answered" · "Same trusted preparers. No waiting room."
Services: "Three ways to file" (chip "Service tiers") · "Extra help, when you need it" · "Find your tier in three questions" · FAQ "Choosing a service".
Pricing: "What each tier includes" · "Add to any tier" · "You see the price before you pay" (01 We review your documents · 02 You approve and pay online · 03 Your receipt is saved) · FAQ "Pricing questions" (includes new "When do I pay?": "After your preparer sets your fee and before we e-file. You can pay by card in your portal or in person at any office.").
About: "The same people, a lot less hassle" · "Meet your preparers" · "Your data is protected" · "Find us in person".
Contact: "Tell us what you need" · "A preparer will follow up within one business day. No obligation, no pressure." · checklist (A real preparer reviews your situation / Your information stays private / You see your price before anything is filed) · segmented "Get a free quote | Book a consultation" · "Never share your SSN here." · buttons "Request my free quote" / "Request a consultation" · toast "Thanks! A preparer will be in touch within one business day."

### R.3 Tier finder (Services)

Questions: _What income did you have?_ (W-2 job only · Self-employed or 1099 · Rental property · A mix of these) · _How do you want to meet?_ (Fully online · In an office) · _Did you live or work in more than one state?_ (Just one · More than one). Result block: eyebrow "We'd suggest", name, reason, "From {price}", button "Start with this tier". Reasons: Upload & Go "A straightforward return you can finish from home." · Hybrid "You'd like to sit down with a preparer, in person or by video." · Premium "Self-employment, rentals or several states need a dedicated preparer."

### R.4 Auth

| Screen       | Eyebrow              | H1                       | Lead / key strings                                                                                                                                                                                                                                                      |
| ------------ | -------------------- | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sign in      | Secure client portal | Sign in to Okojie Online | Upload documents, check your return, e-sign and pay, all in one place. · Error: "That email and password don't match. Check them and try again." · "Keep me signed in on this device" · "New to Okojie Online? Start your return"                                       |
| Register     | Start your return    | Create your account      | It takes a minute. You'll set up two-factor authentication next to keep your documents safe. · Name placeholder "As it appears on your tax return" · hint "At least 12 characters. A short phrase is easiest to remember." · "I agree to the Terms and Privacy Policy." |
| Verify email | One more step        | Verify your email        | "We sent a link to {email}. Click it to finish creating your account." · "Send the link again" · "Log out" · resent: "A new link is on its way. Check your spam folder if it's not there in a few minutes."                                                             |
| Two-factor   | —                    | Enter your 6-digit code  | Open your authenticator app and type the code for Okojie Online. · "Lost your phone? Use a recovery code" · Recovery: "Use a recovery code" — Enter one of the recovery codes you saved when you set up two-factor authentication. Each code works once.                |
| Forgot       | Account recovery     | Forgot your password?    | Enter your email and we'll send you a link to choose a new one. · Sent: "Check your email" — If an account exists for {email}, a reset link is on its way. It expires in 60 minutes.                                                                                    |
| Reset        | Account recovery     | Choose a new password    | Use at least 12 characters, and don't reuse a password from another site.                                                                                                                                                                                               |
| Confirm      | Secure area          | Confirm it's you         | You're about to change a security setting. Enter your password to continue.                                                                                                                                                                                             |

### R.5 Portal

Page heads: Overview — "Welcome back, {first name}" (actions Book a call / Upload documents) · Documents — "Only you and your preparer can see these files." · Appointments — "Talk to your preparer by video, phone or in person." · Messages — chip "Encrypted and private" + "Updates from your preparer about your return." · Referrals — "Earn a reward for every friend who files with us." · Security & 2FA — "Keep your tax documents safe." · Sign — "Step 3 of 5 · Ready for review" / "Review and e-sign your return".

Overview — stepper labels: Intake received · In preparation · Ready for review · E-signed · E-filed. Next-step cards:

1. **We have your intake** — A preparer will look over your details within one business day. Upload anything that's missing so we can start sooner. [Upload documents]
2. **Your preparer is working on your return** — Nothing for you to do right now. We'll message you here as soon as it's ready to review. [Open messages]
3. _Action needed_ **Your return is ready to review** — Look it over, ask anything you're unsure about, then sign Form 8879 so we can e-file. [Review and e-sign]
4. **Signed. We're e-filing your return** — We'll confirm here as soon as it's filed. You don't need to do anything else.
5. _All done_ **Your return has been e-filed** — Thank you for filing with Okojie. Most IRS refunds arrive within about 21 days of e-filing. [View documents]
   Fee: "Your fee" · Awaiting quote: "Not set yet" / "Your preparer sets your fee after reviewing your documents. {Tier} returns usually cost {range}." / "You'll always see the exact price before we file." · Due: "Pay ${amount}", "Secure checkout" · Paid: "Paid in full", "View receipt".
   Empty states: "No documents yet" (Upload your W-2s, 1099s and ID, and your preparer can start on your return.) · "No calls booked" (Talk through your return by video, phone or in person.) · "No appointments yet" (Request a video, phone or in-person call with your preparer using the form.) · "No messages yet" (Your preparer will post updates here as your return moves along.) · "No referrals yet" (Share your link or send an invite, and your friends will show up here.)
   Toasts: "Document uploaded. We're scanning it now." · "Document deleted" · "Request sent. We'll confirm a time within one business day." · "Referral link copied" · "Invite sent to your friend" · "Recovery codes copied" · "Two-factor authentication is on" · "Password updated" · "Profile saved" · "Message posted to the client's portal" · "Fee updated. The client can now pay online." · "Marked as contacted".
   Documents: locked note "Your return is ready for review, so documents can't be deleted now. Message your preparer if something needs to change." · foot "Every file is virus-scanned. Blocked files are never shared with anyone." · statuses Clean / Scanning… (Pending scan) / Blocked · checklist: W-2 from each job · 1099s (interest, freelance) · Photo ID · Last year's return · 1098-T or 1098 (if you have one) — Optional.
   Messages: reply note "Need to reply? Call {phone} or book a call. Never share your SSN by email or text." · "Staying safe" — We'll never ask for your password or full SSN in a message. If something looks off, call the office before you reply.
   Security: gate "Turn on two-factor authentication to continue. IRS guidance requires it on every client account that holds tax documents. It takes about two minutes." · apps: Google Authenticator, Microsoft Authenticator, 1Password, Apple Passwords · "Two-factor authentication is on" · "Turn off two-factor authentication" — hint "Client accounts need 2FA to use the portal, so you'll be asked to set it up again."
   Sign: Form 8879 consent label "Consent to use my tax information (Form 7216). I agree that Okojie & Associates may use the information on my return to prepare and file it. This consent is valid for one year." · "Type your full legal name to sign" · audit "We record the time, IP address and browser with your signature." · button "Sign and authorize e-file" · done "Signed. We're e-filing your return." · timeline: You sign Form 8879 (Takes about a minute) / We e-file (Usually the same business day) / IRS accepts (We confirm it in your portal) / Refund arrives (Most within about 21 days) · "Something look wrong?" — Don't sign yet. Tell your preparer what you noticed and they'll fix it first.

### R.6 Admin & settings

Clients: "{year} filing season · {n} clients" · "Season at a glance" · empty "No clients yet" (Convert a lead or invite a client, and their return will show up here.) · Leads: "Quote requests and consultation bookings from the website." · empty "No new leads" · dialog "Convert to a client?" · Referrals: "Every client referral and its reward." · dialog "Mark as rewarded?" ("…Send the reward before you confirm.") · Client detail dialogs: "Mark as e-signed?" ("Only do this if {name} signed Form 8879 outside the portal. The client will be notified.") · "Move back to In preparation?" (reason required, kept in history) · "Mark this invoice as paid?" · Settings: "Manage your profile, sign-in and display preferences." · Appearance: Theme — "Choose how Okojie looks on this device." (Light · Dark · Match my system); Display — Compact tables ("Fit more clients and leads on screen."), Reduce motion ("Turn off sliding and fading animations.").

### R.6b Passkeys and convert-lead copy

Passkey strings (Sign in, Confirm password, Settings): use the existing passkey components' labels; mockup wording: "Sign in with a passkey", "Confirm with a passkey", "Add passkey". Convert-lead dialog (D-12, approved with backend change BE-10): "This creates a client account and a {year} return for {name} and emails them an invitation to set up their portal." Receipt shows the real receipt number (`RCPT-{year}-{00000}`, D-13).

### R.7 Error pages

See `UI-STATE-MATRIX.md` §1 (403, 404, 419, 500, 503 copy; 403 added per D-11).
