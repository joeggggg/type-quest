# Legal, Compliance & Privacy — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review
**Audience:** Product, Engineering, Legal/Privacy reviewer · **Scope:** v1 (frontend-only) + Phase-2 flags

> ⚠️ This is a BA-authored compliance design, **not legal advice**. Before any public launch, have a
> qualified privacy lawyer review against your launch jurisdictions. Children's privacy is high-risk and
> heavily enforced.

---

## 1. Compliance Posture (the headline)

📌 **TypeQuest v1 is "privacy-by-design / data-minimal".** The main application operates offline-first with all gameplay data staying on the child's device (`localStorage`). There is **no backend, no user accounts, no login, no third-party advertisements, and no chat interface**. Standard anonymous performance metrics are tracked via Google Analytics, but this tracking is strictly gated by a **parental cookie consent banner** and does not collect any personally identifiable information (PII).

| Trigger that *raises* compliance burden | In v1? | If added (Phase 2) |
|---|---|---|
| Personal data leaves the device | ❌ No | Full COPPA/GDPR/PDPD obligations apply |
| Accounts / authentication | ❌ No | Verifiable parental consent + auth security |
| Behavioural analytics / tracking | ⚠️ Restricted | Gated by parent cookie consent; GA4 only |
| Third-party SDKs / ads | ❌ No | Vendor due diligence + consent |
| User-to-user communication | ❌ No | Moderation + safety obligations |
| Server storage of child data | ❌ No | Encryption, retention, breach notification |

**Design rule for v1:** *do not collect anything that identifies a real child.* A "hero name" is a
nickname, not a legal name. No email, birthdate, photo, location, or contact info — ever.

---

## 2. Regulatory Landscape (target markets: APAC-first)

| Jurisdiction | Instrument | Child threshold | Core obligation relevant to us |
|---|---|---|---|
| 🇻🇳 Vietnam | **PDPD — Decree 13/2023/ND-CP**; Law on Children 2016; Decree 147/2024 | **Under 16** | Consent of child ≥7 *and* parent for processing; data minimization; local processing rules |
| 🇦🇺 Australia | **Privacy Act 1988 + APPs**; **Children's Online Privacy Code** (OAIC, in force from 2026); Online Safety Act | Under 18 (Code) | "Best interests of the child"; no nudge/dark patterns; APP transparency |
| 🇪🇺 / 🇬🇧 EU/UK | **GDPR Art.8**; **UK Age Appropriate Design Code** | 13–16 (GDPR, state-set); under 18 (AADC) | Data minimization, default high privacy, no profiling of children |
| 🇺🇸 US | **COPPA** (FTC) | Under 13 | Verifiable parental consent *if* operator collects personal info online |
| 🌏 App stores | **Apple Kids Category**, **Google Play Families Policy** | Under 13 / mixed-audience | No third-party ads/analytics without compliance; privacy practices disclosure |

**Key takeaway:** every TypeQuest user (6–12) is a "child" in **all** of these. Because v1 doesn't transmit
or let the operator *collect* personal data, the heavy consent machinery (verifiable parental consent,
DPIA, breach notification) is **not triggered in v1** — but transparency, child-safety, and "best
interests of the child" design duties still apply.

---

## 3. Data Inventory & Classification

| Data element | Source | Classification | Stored where | Leaves device? | Notes |
|---|---|---|---|---|---|
| Hero name (nickname) | Child input | Low — *potentially* personal if real name used | localStorage | **No** | UI nudges toward nickname; max 16 chars |
| Avatar choice | Child input | Non-personal | localStorage | No | Pick-list only |
| Difficulty preference | Child input | Non-personal | localStorage | No | — |
| XP, level, score, stars, badges | Generated | Non-personal (gameplay) | localStorage | No | — |
| Round history (metrics, timestamps) | Generated | Non-personal | localStorage | No | Device-local performance only |
| Profile id (uuid) | Generated | Pseudonymous, device-local | localStorage | No | Not linked to identity |
| Technical logs (errors) | Runtime | Non-personal, dev-only | Console / memory | No | No PII; see §8 |
| GA Client ID (`typequest_ga_client_id`) | Generated | Technical Pseudonymous ID | localStorage | Yes (to GA) | Used to aggregate anonymous stats; only sent if consent granted |
| Gameplay Events (starts, ends, level unlocks) | Generated | Anonymous usage metrics | RAM / Network | Yes (to GA) | Sent via gtag.js & Measurement Protocol (no PII) |

📌 No special-category data, no biometrics, no location, no contacts, no device identifiers transmitted.

---

## 4. Privacy-by-Design Mapping (architecture → principle)

| Principle (GDPR/PDPD/AADC) | How TypeQuest v1 satisfies it |
|---|---|
| **Data minimization** | Only nickname + gameplay stats; no email/DOB/photo/location |
| **Purpose limitation** | Data used solely to run the game & show progress on-device |
| **Storage limitation** | History capped (last 200 rounds); user can clear all data anytime |
| **Privacy by default** | Highest privacy is the *only* setting — nothing shared, no tracking on |
| **No profiling of children** | No behavioural ad profiling; no third parties |
| **Best interests of the child** | Encouraging, non-shaming UX; no dark patterns/nudges (AADC/AU Code) |
| **Transparency** | Plain-language, age-appropriate notices (§7) |
| **Security** | HTTPS delivery; no sensitive data to protect server-side (see §9) |

---

## 5. Consent Model

### 5.1 v1 Cookie Consent Banner (Parental Consent Gating)
Since Google Analytics v4 has been integrated to compile baseline anonymous usage analytics, we enforce an explicit parental cookie consent banner upon profile generation and within app settings:

| Surface | Purpose | Type |
|---|---|---|
| **First-run "For Grown-ups" notice** | Tell parents what the app does & stores (on-device only) | Informational (no PII) |
| **Parental Cookie Consent Banner** | Explicitly requests permission to load Google Analytics tracking cookies/scripts | Opt-In (Defaulting to 'undecided' / blocked) |

- **Strict Gating:** By default, GA script loading is entirely blocked. The `initializeGA()` call reads `analyticsConsent` from `localStorage`.
- **Option 'granted':** GTag script is loaded dynamically in the browser head. Client-side event tracking and GA4 Measurement Protocol post requests are authorized.
- **Option 'denied' or 'undecided':** No third-party scripts are downloaded, no telemetry is pushed. The application remains completely isolated.

### 5.2 Parental Gate (app-store best practice)
For any "grown-up only" action (view full privacy policy, cookie consent toggle, external developer links, clearing all local profiles), we gate behind a **non-trivial parental challenge** (e.g. "Type the year 2026 in numbers" or solving a simple arithmetic quiz) — per Apple Kids / Google Families guidance.

### 5.3 Consent Mechanics Flow (Analytics Integration)
- The consent settings reside within the immutable `UserProfile` structure under `soundSettings` and key-value slices.
- The player can alter their consent status at any time in the Profile Settings panel. Switching from `'granted'` to `'denied'` immediately halts telemetry tracking without requiring page restarts.

---

## 6. Required In-App Legal Surfaces & Placement

| Surface | Where | Audience | Mandatory v1? |
|---|---|---|---|
| **Privacy Notice (kid-friendly)** | Footer link + Profile/settings | Child | Yes |
| **Privacy Policy (full, parent)** | Behind parental gate; footer | Parent | Yes |
| **Terms & Conditions / Terms of Use** | Footer | Parent | Yes |
| **"For Grown-ups" info panel** | First run + Home menu | Parent | Yes |
| **Storage / data notice** | Within privacy notice | Both | Yes |
| **"Clear my data" control** | Profile/settings | Both | Yes (right to erasure, on-device) |
| Accessibility statement | Footer | All | Recommended |
| Contact / report a concern | Footer | Parent | Recommended |

These surfaces add requirements to fold back into the PRD — see §11.

---

## 7. Ready-to-Use Copy Text

> Drafts — finalize wording with legal counsel. Reading level kept low for child-facing copy.

### 7.1 Child-friendly Privacy Notice (in-app, plain words)
```
🛡️ Your Privacy at TypeQuest

TypeQuest is a game just for you. Here's the deal:
• We save your hero name, avatar, and how you're doing — only on THIS device.
• Nothing you do is sent to the internet. We can't see it. No one else can either.
• There are no ads, no chat, and no links that take you away.
• Ask a grown-up if you want to clear your progress — there's a button for that.

Have fun and type bravely! 🚀
```

### 7.2 "For Grown-ups" panel (parent-facing)
```
For Grown-ups 👋

TypeQuest helps kids (6–12) learn typing through story missions.

What we store: a nickname ("hero name"), chosen avatar, and gameplay progress
(scores, stars, badges, practice history).

Where it's stored: only in this browser, on this device (local storage).
It is never uploaded, never shared, and never used for advertising.

What we DON'T do: no accounts, no sign-in, no email, no birthdate, no location,
no photos, no third-party tracking, no ads, no chat, no external links.

Your controls: you can clear all saved progress anytime via Profile → "Clear my data."

Questions? Read our full Privacy Policy or contact us at [privacy@yourdomain].
```

### 7.3 Storage / data acknowledgement (first run, neutral & brief)
```
TypeQuest saves your progress on this device so you can keep playing later.
Nothing leaves your device. [Got it]
```

### 7.4 Parental gate (before grown-up-only actions)
```
Grown-ups only 🔒
To continue, please enter the year: 2 0 2 6
[ _ _ _ _ ]   [Enter]
(This keeps kids in the safe zone.)
```

### 7.5 "Clear my data" confirmation
```
Clear all progress?
This will remove your heroes, scores, and badges from this device. This can't be undone.
[Keep my progress]   [Clear everything]
```

### 7.6 Terms & Conditions — summary block (full T&C separate, parent-facing)
```
Terms of Use — Summary

• TypeQuest is provided free for personal, non-commercial learning use.
• It's a single-player, offline-friendly game. No accounts, no purchases (v1).
• We don't collect personal data on our servers (see Privacy Policy).
• The app is provided "as is"; progress is stored locally and may be lost if the
  browser data is cleared.
• Content is designed to be safe and age-appropriate for children 6–12.
• By letting your child use TypeQuest, you agree to these terms.

Full Terms: [link]   Privacy Policy: [link]   Last updated: 13-Jun-2026
```

### 7.7 Phase-2 analytics opt-in (only if added — parent-facing, OFF by default)
```
Help us improve TypeQuest? (optional)
With your permission, we'd collect anonymous, non-identifying gameplay stats to make
the game better. No names, no tracking, no ads — ever. You can turn this off anytime.
[No thanks]   [Allow anonymous stats]
```

---

## 8. Logging & Telemetry Policy

| Rule | Detail |
|---|---|
| **No PII in logs** | Never log hero name, or any free-text input. Log codes/ids only (e.g., `VAL-01`, level id). |
| **Local-only in v1** | Logs go to dev console / in-memory; nothing is shipped off-device. |
| **Error logging** | Catch + log error *type* and stack for dev builds; suppress in production UI (no scary errors to kids). |
| **No keystroke logging** | Never persist or transmit raw keystrokes — only aggregate tallies (correct/incorrect counts). |
| **Phase-2 remote logging** | If ever added: scrub PII, parental consent, short retention, region-appropriate hosting (VN data localization under PDPD). |

---

## 9. Storage / "Database" Compliance

| Concern | v1 handling |
|---|---|
| **Lawful basis / minimization** | Only functional gameplay data; nickname encouraged over real name |
| **Retention** | History capped (last 200 rounds, Data Dictionary §3 VAL-12); no indefinite growth |
| **Right to erasure** | "Clear my data" wipes the `typequest:v1` key entirely (per-profile delete also supported) |
| **Right to access/portability** | All data is the user's own on-device JSON; optional "export my progress" (JSON download) — nice-to-have |
| **Data integrity** | Corrupt state resets safely (VAL-11), never exposing partial data |
| **No cross-site leakage** | localStorage is origin-scoped; no sharing across domains |

---

## 10. Authentication & Encryption

### 10.1 Authentication
- **v1: none.** No login, no password, no email → no auth attack surface, no credential storage, no
  account-takeover risk for children. Profiles are device-local selections, not authenticated identities.
- **Phase-2 (if accounts added):** parent-held credentials only (children don't manage auth);
  passwordless/parent-email login; MFA for parent; never store child credentials.

### 10.2 Encryption
| Layer | v1 posture | Notes |
|---|---|---|
| **In transit** | **HTTPS/TLS mandatory** for app delivery (static assets over TLS) | Enforced by host (Cloudflare/Vercel); HSTS header |
| **At rest (device)** | localStorage is **not encrypted** by the browser | Acceptable in v1 because data is **non-sensitive, non-identifying, device-local**. Do not store anything requiring encryption. |
| **At rest (server)** | N/A in v1 (no server) | Phase-2: encrypt child data at rest (AES-256), encrypted backups, key management |
| **Secrets** | None in v1 (no API keys/backend) | Never ship secrets in the frontend bundle |

📌 **Rule:** because device storage is unencrypted, the compliance control is *not* "encrypt it" — it's
**"don't store anything sensitive there."** This is the cheaper, safer control for v1.

---

## 11. New Requirements to Fold Into the PRD/Backlog

| ID | Requirement | Priority | Source |
|---|---|---|---|
| FR-CMP1 | Provide kid-friendly Privacy Notice + parent "For Grown-ups" panel | Must | §6, §7 |
| FR-CMP2 | Provide Terms of Use + full Privacy Policy links (footer) | Must | §6 |
| FR-CMP3 | "Clear my data" + per-profile delete controls | Must | §9 |
| FR-CMP4 | Parental gate for grown-up-only actions | Must | §5.2 |
| FR-CMP5 | Parental Cookie Consent Banner gating Google Analytics (v4) script loading | Must | §5.1 |
| FR-CMP6 | Nickname nudge: discourage real names in hero-name field | Must | §1, §3 |
| FR-CMP7 | Provide localized error messages and help notices in English & Vietnamese | Must | §7 |
| NFR-CMP1 | No third-party tracking SDKs or ads, except privacy-preserving Google Analytics gated by parental consent | Must | §1, §5.1 |
| NFR-CMP2 | All traffic over HTTPS/TLS + HSTS | Must | §10.2 |
| NFR-CMP3 | No PII in any log; no raw keystroke persistence | Must | §8 |
| NFR-CMP4 | Age-appropriate, no dark patterns (best-interests-of-child) | Must | §4 |

---

## 12. Pre-Launch Compliance Checklist
- [ ] Privacy Notice (child) + Privacy Policy (parent) published & linked
- [ ] Terms of Use published & linked
- [ ] "For Grown-ups" panel on first run + menu
- [ ] "Clear my data" + per-profile delete working (erasure)
- [ ] Parental gate on grown-up actions
- [ ] Hero-name field nudges nicknames; max length + sanitization (VAL-01..03)
- [ ] No third-party SDKs/ads/trackers in bundle (audit `package.json` + network tab = 0 external calls)
- [ ] HTTPS + HSTS verified on production host
- [ ] No PII in logs; no raw keystrokes stored/sent
- [ ] Accessibility statement + WCAG 2.1 AA pass (a11y = part of "best interests")
- [ ] Content safety review of all prompt text (VAL-14)
- [ ] Legal counsel sign-off for launch jurisdictions (esp. VN PDPD, AU Children's Code)
- [ ] App-store privacy disclosures completed (if distributed via Apple Kids / Google Families)

---

## 13. RAID Additions (compliance)

| ID | Type | Item | Impact | Mitigation |
|---|---|---|---|---|
| R-C1 | Risk | Hero-name field used for a real child name | Becomes personal data | Nudge nicknames (FR-CMP6); never transmit |
| R-C2 | Risk | Future analytics added without consent flow | Regulatory breach | Gate behind §5.3 consent; DPIA before build |
| R-C3 | Risk | VN data-localization rules if backend added | Non-compliance | Host child data in-country / per PDPD if Phase-2 |
| A-C1 | Assumption | v1 ships with no backend & no third-party SDKs | If false, full consent regime triggers | Enforce via NFR-CMP1 + bundle audit |
| I-C1 | Issue | Launch jurisdictions not yet confirmed | Determines exact obligations | Confirm target markets before public launch |
| D-C1 | Dependency | Legal counsel review | Blocks public launch | Schedule before go-live |
```
