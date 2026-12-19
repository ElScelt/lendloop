---
id: F-009
title: Save error covers retry
category: usability
severity: S2
kind: observed
confidence: medium
surfaces: [S046, S048]
horizon: quick
effort: S
status: fixed
evidence: [evidence/before-tools-add-retry-phone.png, evidence/after-tools-add-retry-phone.png]
source: coordinator
first_seen: 2026-12-19-full-app
supersedes:
---

**Observation.** At 390 pixels the error notification covers the submit button.

**Why it matters.** A neighbor cannot immediately retry.

**Recommendation.** Keep form errors inside the dialog and leave the button accessible.
