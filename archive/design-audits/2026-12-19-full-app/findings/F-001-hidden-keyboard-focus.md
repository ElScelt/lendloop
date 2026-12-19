---
id: F-001
title: Hidden keyboard focus
category: accessibility
severity: S1
kind: observed
confidence: medium
surfaces: [S005, S021]
horizon: quick
effort: S
status: fixed
evidence: [evidence/before-focus-phone.png, evidence/after-focus-phone.png]
source: coordinator
first_seen: 2026-12-19-full-app
supersedes:
---

**Observation.** The second Borrow control occupies y802–839 behind the fixed tabs at 390×844.

**Why it matters.** Keyboard users lose their place.

**Recommendation.** Reserve scrolling space for both navigation bars.
