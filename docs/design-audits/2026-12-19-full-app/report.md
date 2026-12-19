# LendLoop design audit

19 December 2026 · [Before and after gallery](gallery.md) · [Refcat screen IDs](notes/references.md) · [Coverage data](coverage.csv)

## Verdict

The original board already felt like a tool catalogue. Its strongest graphics showed category colors, while the actual tools appeared below two introductory sections. The redesign gives the first screen to a drill, a clear borrowing action and real availability. The most consequential change is less visible. Keyboard users can now move between tools without losing the focused button behind the phone tabs.

### Five priorities

1. **F-001** Keep focused controls clear of fixed navigation. [Before](evidence/before-focus-phone.png) · [After](evidence/after-focus-phone.png)
2. **F-002** Show which collection is empty and give borrowers a direct way back to all tools.
3. **F-003** Put a moderator’s action and its listing in the same viewport.
4. **F-005** Show the lender’s full note before someone requests a tool.
5. **F-004** Let a first-time visitor see available tools before reading instructions.

**Keep** the yellow loop mark, local fonts, shareable filter URLs, written status labels, urgency sorting, date summary and explicit confirmation before removal. They connect the flows and help neighbors check a decision before committing to it.

### Baseline scorecard

Scores are design judgments. Three is ordinary shipped quality. The linked observations below explain each score.

| Dimension           | /5  | Evidence                                                                               |
| ------------------- | --- | -------------------------------------------------------------------------------------- |
| Identity            | 4   | Distinctive mark and broad lettering, though the color grid overwhelms it (F-004, R5). |
| Hierarchy           | 2   | Instructions precede available tools (F-004).                                          |
| Typography          | 3   | Wide caps spread one listing over five lines (F-005).                                  |
| Color and contrast  | 3   | Solid text passed the scan but eight competing panels dominate home (F-004).           |
| Spacing and density | 2   | A decision can span the whole screen width (F-006).                                    |
| Consistency         | 3   | Reusable controls, inconsistent sizes (F-007).                                         |
| Media               | 2   | Small symbols carry the visual load on large color panels (F-004).                     |
| Interaction         | 2   | Focus disappears behind navigation (F-001).                                            |
| Flow clarity        | 2   | A direct link loses the active collection (F-002).                                     |
| State coverage      | 3   | Skeletons, explicit decisions and toasts, weak recovery (F-008).                       |
| Accessibility       | 2   | Hidden focus and skipped heading levels (F-001, F-007).                                |
| Mobile              | 2   | Key controls extend outside their container (F-003).                                   |
| Copy                | 3   | Plain borrowing terms, developer jargon on failure (F-008).                            |
| Overall craft       | 3   | Strong identity, uneven execution across tasks (F-004, F-006).                         |

### Baseline findings

<!-- BEGIN:summary-table -->

| Severity   | Visual | System | Usability | Accessibility | Total |
| ---------- | ------ | ------ | --------- | ------------- | ----- |
| S0 Blocker | 0      | 0      | 0         | 0             | 0     |
| S1 Major   | 0      | 0      | 1         | 1             | 2     |
| S2 Minor   | 3      | 0      | 3         | 1             | 7     |
| S3 Polish  | 0      | 0      | 0         | 0             | 0     |
| Total      | 3      | 0      | 4         | 2             | 9     |

Observed fact: 7 · Aesthetic opinion: 2 · Hypothesis: 0
<!-- END:summary-table -->

## Method

The baseline is commit 1d5efff. The final UI is 0fde8e0. An isolated Next.js copy ran on the loopback interface with simulated Clerk and Convex responses. Neither version used live accounts, payments, messages or production data. The same fixture set covered eight tools, all loan statuses, a late return, trusted lenders and notification outcomes. Long and unusual combinations deliberately stress layout. Separate fixtures represent each view, without a shared persistent ledger.

Chromium ran at 1280 × 900 and 390 × 844. Additional checks at 320 and 768 pixels covered all default pages, selected forms and long records. The review used design-audit style inventories, keyboard traversal, Escape, filter and reset interactions, Impeccable’s accessibility and responsive checks, Taste’s split composition and information density guidance, and UI UX Pro Max’s touch and error recovery guidance. Independent [visual](agent-output/visual.md), [interaction](agent-output/ux.md), [accessibility](agent-output/access.md) and [benchmark](agent-output/research.md) passes informed the findings.

## Visual findings

The home illustration uses the same green ink and yellow as the wordmark. The tools stay recognizable without relying on photos the app does not collect. The first four public names now fit on the desktop screen. Repeated names use sentence case, leaving the strongest type for the page title.

<!-- BEGIN:findings-visual -->

#### F-004 · Inventory comes too late

**Severity** S2 Minor · **Type** Aesthetic opinion (medium confidence) · **Surfaces** S001 · **Horizon** Medium-term · **Effort** M · **Status** fixed

![F-004 evidence](evidence/before-home-default-desktop.png)

![F-004 evidence](evidence/after-home-default-desktop.png)

**Observation.** Eight large colored panels lead the page and instructions precede every example.

**Why it matters.** People must scroll past instructions to discover what is available.

**Recommendation.** Lead with a recognizable object and bring available items forward.

#### F-005 · Dense capitals hide details

**Severity** S2 Minor · **Type** Observed fact (medium confidence) · **Surfaces** S008 · **Horizon** Medium-term · **Effort** M · **Status** fixed

![F-005 evidence](evidence/before-tools-long-desktop.png)

![F-005 evidence](evidence/after-tools-long-desktop.png)

**Observation.** The long tool name fills five lines and its note ends with an ellipsis.

**Why it matters.** The last instructions are inaccessible before requesting.

**Recommendation.** Use sentence case and expose the complete description.

#### F-006 · Requests consume the screen

**Severity** S2 Minor · **Type** Aesthetic opinion (medium confidence) · **Surfaces** S017 · **Horizon** Medium-term · **Effort** M · **Status** fixed

![F-006 evidence](evidence/before-incoming-default-desktop.png)

![F-006 evidence](evidence/after-incoming-default-desktop.png)

**Observation.** Two active requests take over 460 pixels vertically.

**Why it matters.** Actions are far from their dates.

**Recommendation.** Arrange the decision alongside the details on wide screens.

<!-- END:findings-visual -->

## Usability findings

Borrowers choose a category, compare availability, check dates and submit. The date range and pending state remain visible. A rejected request leaves the form open for correction. Lenders can list, edit and review a removal confirmation. Incoming places approval and return beside dates on wide screens. My requests shows the same stages with borrower actions. Admin keeps trust controls separate from removal.

<!-- BEGIN:findings-usability -->

#### F-002 · Missing category context

**Severity** S1 Major · **Type** Observed fact (medium confidence) · **Surfaces** S031, S032 · **Horizon** Quick win · **Effort** S · **Status** fixed

![F-002 evidence](evidence/before-tools-none-phone.png)

![F-002 evidence](evidence/after-tools-none-phone.png)

**Observation.** Other is outside the visible filter strip and the empty state omits its name.

**Why it matters.** Visitors cannot tell which category is empty.

**Recommendation.** Show the selection and a way back to all tools.

#### F-003 · Clipped moderation action

**Severity** S2 Minor · **Type** Observed fact (medium confidence) · **Surfaces** S021 · **Horizon** Quick win · **Effort** S · **Status** fixed

![F-003 evidence](evidence/before-admin-default-phone.png)

![F-003 evidence](evidence/after-admin-default-phone.png)

**Observation.** The listing table spans 446 pixels in 358 pixels of space.

**Why it matters.** Reviewers must pan to read Remove.

**Recommendation.** Group lender and requests with each tool on phones.

#### F-008 · Account failure gives developer advice

**Severity** S2 Minor · **Type** Observed fact (medium confidence) · **Surfaces** S028 · **Horizon** Quick win · **Effort** S · **Status** fixed

![F-008 evidence](evidence/before-tools-offline-phone.png)

![F-008 evidence](evidence/after-tools-offline-phone.png)

**Observation.** The message sends neighbors to a README.

**Why it matters.** Neighbors have no access to the configuration.

**Recommendation.** Offer a plain explanation and a reload action.

#### F-009 · Save error covers retry

**Severity** S2 Minor · **Type** Observed fact (medium confidence) · **Surfaces** S046, S048 · **Horizon** Quick win · **Effort** S · **Status** fixed

![F-009 evidence](evidence/before-tools-add-retry-phone.png)

![F-009 evidence](evidence/after-tools-add-retry-phone.png)

**Observation.** At 390 pixels the error notification covers the submit button.

**Why it matters.** A neighbor cannot immediately retry.

**Recommendation.** Keep form errors inside the dialog and leave the button accessible.

<!-- END:findings-usability -->

## Accessibility and responsive findings

At 390 pixels the second Borrow button originally ended at y839. It now ends at y780 when focused, above the tabs at y787. The listings table went from 446 to 358 pixels inside 358 pixels. On Browse the number of measured targets smaller than 44 pixels on either axis fell from 18 to zero. The number of visible filter choices also changed because the phone now uses a select.

The scanner counts hidden Base UI focus guards when a dialog or menu opens. Inspection confirmed the six tiny elements around an open select are hidden spans that keep keyboard focus inside the overlay. The controls themselves have names in the browser accessibility tree. No automated scan establishes WCAG conformance.

<!-- BEGIN:findings-accessibility -->

#### F-001 · Hidden keyboard focus

**Severity** S1 Major · **Type** Observed fact (medium confidence) · **Surfaces** S005, S021 · **Horizon** Quick win · **Effort** S · **Status** fixed

![F-001 evidence](evidence/before-focus-phone.png)

![F-001 evidence](evidence/after-focus-phone.png)

**Observation.** The second Borrow control occupies y802–839 behind the fixed tabs at 390×844.

**Why it matters.** Keyboard users lose their place.

**Recommendation.** Reserve scrolling space for both navigation bars.

#### F-007 · Small controls and skipped headings

**Severity** S2 Minor · **Type** Observed fact (medium confidence) · **Surfaces** S005 · **Horizon** Quick win · **Effort** S · **Status** fixed

![F-007 evidence](evidence/before-tools-default-phone.png)

![F-007 evidence](evidence/after-tools-default-phone.png)

**Observation.** 18 controls measure below 44 in one dimension. Tool headings skip from H1 to H3.

**Why it matters.** Small buttons complicate touch and skipped levels obscure the outline.

**Recommendation.** Enlarge actions and use headings that respect their section.

<!-- END:findings-accessibility -->

## Direction and references

A smaller change would have kept the large color grid and reduced its height. That would have left the icon scale and competing colors unresolved. The chosen direction uses a single original workshop drawing, short labels and a compact inventory. The tradeoff is that a phone user opens the category select to compare options. A long lender note can also make a card taller. Showing the whole note protects information that has no separate detail screen.

[Six Refcat screens and their exact identifiers](notes/references.md) support these choices. Shop and Selfridges (R4–R5) place the product beside the main task. Groupon and Crate & Barrel (R1–R2) pair an object with a consistent category label. Klarna (R3) keeps the active filter legible. Mercury (R6) pairs each request with a written status. These are visual references, not evidence of improved task times.

## Implementation and verification

- fb70737 fixed phone navigation and moderation (F-001, F-003). Tab through the signed-in pages and check the whole Remove label at 320 pixels.
- 4e685c1 introduced the workshop and earlier inventory (F-004). Compare the first 900 pixels.
- dc66f4c simplified the catalogue (F-002, F-005). Open Other, reset to all tools and read the last line of a long note.
- f202bb4 aligned decisions and added account recovery (F-006, F-008). Compare the same pending request at both widths.
- b06c216 completed the heading and target changes (F-007). Check standalone errors and the Browse outline.
- 0fde8e0 keeps errors above the submit button (F-009). The retry hit test failed at 390 pixels before this fix and passed afterward at 320, 390 and 1280 pixels.

### Remaining design work by effort

<!-- BEGIN:roadmap -->

##### Quick win

_None._

##### Medium-term

_None._

##### Major / architectural

_None._

<!-- END:roadmap -->

## Limits

<!-- BEGIN:not-inspected -->

| ID   | Surface / state                                          | Desktop | Mobile  | Why                                      |
| ---- | -------------------------------------------------------- | ------- | ------- | ---------------------------------------- |
| S059 | Clerk / Sign in and account menu                         | blocked | blocked | Provider unavailable in isolated preview |
| S060 | Convex / Persisted results and live rollback             | blocked | blocked | Only simulated local responses           |
| S061 | Admin / Removal after confirmation                       | skipped | skipped | Stopped at destructive confirmation      |
| S062 | n8n / Actual message delivery                            | skipped | skipped | No messages sent                         |
| S063 | Device / Native calendar, touch and assistive technology | partial | partial | Emulated phone in Chromium               |

<!-- END:not-inspected -->

The preview checks presentation and local interaction. Simulated rejections test pending and recovery UI without reproducing Convex optimistic cache changes or real server timing. The avatar is a placeholder. The capture set is finite and cannot cover every date, language, device, network failure or concurrent change. The full-page phone screenshots retain the fixed navigation at the first viewport boundary. Use the gallery’s viewport images to judge the visible screen.

## Measurement notes

The home scan found six font sizes, three weights and one radius in both versions. Distinct CSS backgrounds fell from eleven to three. SVG colors are outside that count. Compare [desktop before](notes/beforedesktop.json), [desktop after](notes/afterdesktop.json), [phone before](notes/beforephone.json) and [phone after](notes/afterphone.json). The gallery includes direct links to every paired capture.

## Coverage

<!-- BEGIN:coverage -->

| ID   | Pri | Area        | Surface     | State                                           | Desktop | Mobile  | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Notes                                    |
| ---- | --- | ----------- | ----------- | ----------------------------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| S001 | P0  | home        | home        | default                                         | done    | done    | [evidence/before-home-default-desktop.png](evidence/before-home-default-desktop.png); [evidence/after-home-default-desktop.png](evidence/after-home-default-desktop.png); [evidence/before-home-default-phone.png](evidence/before-home-default-phone.png); [evidence/after-home-default-phone.png](evidence/after-home-default-phone.png)                                                                                                                 | Synthetic data                           |
| S002 | P1  | home        | home        | empty                                           | done    | done    | [evidence/before-home-empty-desktop.png](evidence/before-home-empty-desktop.png); [evidence/after-home-empty-desktop.png](evidence/after-home-empty-desktop.png); [evidence/before-home-empty-phone.png](evidence/before-home-empty-phone.png); [evidence/after-home-empty-phone.png](evidence/after-home-empty-phone.png)                                                                                                                                 | Synthetic data                           |
| S003 | P1  | home        | home        | loading                                         | done    | done    | [evidence/before-home-loading-desktop.png](evidence/before-home-loading-desktop.png); [evidence/after-home-loading-desktop.png](evidence/after-home-loading-desktop.png); [evidence/before-home-loading-phone.png](evidence/before-home-loading-phone.png); [evidence/after-home-loading-phone.png](evidence/after-home-loading-phone.png)                                                                                                                 | Synthetic data                           |
| S004 | P1  | home        | home        | long                                            | done    | done    | [evidence/before-home-long-desktop.png](evidence/before-home-long-desktop.png); [evidence/after-home-long-desktop.png](evidence/after-home-long-desktop.png); [evidence/before-home-long-phone.png](evidence/before-home-long-phone.png); [evidence/after-home-long-phone.png](evidence/after-home-long-phone.png)                                                                                                                                         | Synthetic data                           |
| S005 | P0  | tools       | tools       | default                                         | done    | done    | [evidence/before-tools-default-desktop.png](evidence/before-tools-default-desktop.png); [evidence/after-tools-default-desktop.png](evidence/after-tools-default-desktop.png); [evidence/before-tools-default-phone.png](evidence/before-tools-default-phone.png); [evidence/after-tools-default-phone.png](evidence/after-tools-default-phone.png)                                                                                                         | Synthetic data                           |
| S006 | P1  | tools       | tools       | empty                                           | done    | done    | [evidence/before-tools-empty-desktop.png](evidence/before-tools-empty-desktop.png); [evidence/after-tools-empty-desktop.png](evidence/after-tools-empty-desktop.png); [evidence/before-tools-empty-phone.png](evidence/before-tools-empty-phone.png); [evidence/after-tools-empty-phone.png](evidence/after-tools-empty-phone.png)                                                                                                                         | Synthetic data                           |
| S007 | P1  | tools       | tools       | loading                                         | done    | done    | [evidence/before-tools-loading-desktop.png](evidence/before-tools-loading-desktop.png); [evidence/after-tools-loading-desktop.png](evidence/after-tools-loading-desktop.png); [evidence/before-tools-loading-phone.png](evidence/before-tools-loading-phone.png); [evidence/after-tools-loading-phone.png](evidence/after-tools-loading-phone.png)                                                                                                         | Synthetic data                           |
| S008 | P1  | tools       | tools       | long                                            | done    | done    | [evidence/before-tools-long-desktop.png](evidence/before-tools-long-desktop.png); [evidence/after-tools-long-desktop.png](evidence/after-tools-long-desktop.png); [evidence/before-tools-long-phone.png](evidence/before-tools-long-phone.png); [evidence/after-tools-long-phone.png](evidence/after-tools-long-phone.png)                                                                                                                                 | Synthetic data                           |
| S009 | P0  | my-listings | my-listings | default                                         | done    | done    | [evidence/before-my-listings-default-desktop.png](evidence/before-my-listings-default-desktop.png); [evidence/after-my-listings-default-desktop.png](evidence/after-my-listings-default-desktop.png); [evidence/before-my-listings-default-phone.png](evidence/before-my-listings-default-phone.png); [evidence/after-my-listings-default-phone.png](evidence/after-my-listings-default-phone.png)                                                         | Synthetic data                           |
| S010 | P1  | my-listings | my-listings | empty                                           | done    | done    | [evidence/before-my-listings-empty-desktop.png](evidence/before-my-listings-empty-desktop.png); [evidence/after-my-listings-empty-desktop.png](evidence/after-my-listings-empty-desktop.png); [evidence/before-my-listings-empty-phone.png](evidence/before-my-listings-empty-phone.png); [evidence/after-my-listings-empty-phone.png](evidence/after-my-listings-empty-phone.png)                                                                         | Synthetic data                           |
| S011 | P1  | my-listings | my-listings | loading                                         | done    | done    | [evidence/before-my-listings-loading-desktop.png](evidence/before-my-listings-loading-desktop.png); [evidence/after-my-listings-loading-desktop.png](evidence/after-my-listings-loading-desktop.png); [evidence/before-my-listings-loading-phone.png](evidence/before-my-listings-loading-phone.png); [evidence/after-my-listings-loading-phone.png](evidence/after-my-listings-loading-phone.png)                                                         | Synthetic data                           |
| S012 | P1  | my-listings | my-listings | long                                            | done    | done    | [evidence/before-my-listings-long-desktop.png](evidence/before-my-listings-long-desktop.png); [evidence/after-my-listings-long-desktop.png](evidence/after-my-listings-long-desktop.png); [evidence/before-my-listings-long-phone.png](evidence/before-my-listings-long-phone.png); [evidence/after-my-listings-long-phone.png](evidence/after-my-listings-long-phone.png)                                                                                 | Synthetic data                           |
| S013 | P0  | my-requests | my-requests | default                                         | done    | done    | [evidence/before-my-requests-default-desktop.png](evidence/before-my-requests-default-desktop.png); [evidence/after-my-requests-default-desktop.png](evidence/after-my-requests-default-desktop.png); [evidence/before-my-requests-default-phone.png](evidence/before-my-requests-default-phone.png); [evidence/after-my-requests-default-phone.png](evidence/after-my-requests-default-phone.png)                                                         | Synthetic data                           |
| S014 | P1  | my-requests | my-requests | empty                                           | done    | done    | [evidence/before-my-requests-empty-desktop.png](evidence/before-my-requests-empty-desktop.png); [evidence/after-my-requests-empty-desktop.png](evidence/after-my-requests-empty-desktop.png); [evidence/before-my-requests-empty-phone.png](evidence/before-my-requests-empty-phone.png); [evidence/after-my-requests-empty-phone.png](evidence/after-my-requests-empty-phone.png)                                                                         | Synthetic data                           |
| S015 | P1  | my-requests | my-requests | loading                                         | done    | done    | [evidence/before-my-requests-loading-desktop.png](evidence/before-my-requests-loading-desktop.png); [evidence/after-my-requests-loading-desktop.png](evidence/after-my-requests-loading-desktop.png); [evidence/before-my-requests-loading-phone.png](evidence/before-my-requests-loading-phone.png); [evidence/after-my-requests-loading-phone.png](evidence/after-my-requests-loading-phone.png)                                                         | Synthetic data                           |
| S016 | P1  | my-requests | my-requests | long                                            | done    | done    | [evidence/before-my-requests-long-desktop.png](evidence/before-my-requests-long-desktop.png); [evidence/after-my-requests-long-desktop.png](evidence/after-my-requests-long-desktop.png); [evidence/before-my-requests-long-phone.png](evidence/before-my-requests-long-phone.png); [evidence/after-my-requests-long-phone.png](evidence/after-my-requests-long-phone.png)                                                                                 | Synthetic data                           |
| S017 | P0  | incoming    | incoming    | default                                         | done    | done    | [evidence/before-incoming-default-desktop.png](evidence/before-incoming-default-desktop.png); [evidence/after-incoming-default-desktop.png](evidence/after-incoming-default-desktop.png); [evidence/before-incoming-default-phone.png](evidence/before-incoming-default-phone.png); [evidence/after-incoming-default-phone.png](evidence/after-incoming-default-phone.png)                                                                                 | Synthetic data                           |
| S018 | P1  | incoming    | incoming    | empty                                           | done    | done    | [evidence/before-incoming-empty-desktop.png](evidence/before-incoming-empty-desktop.png); [evidence/after-incoming-empty-desktop.png](evidence/after-incoming-empty-desktop.png); [evidence/before-incoming-empty-phone.png](evidence/before-incoming-empty-phone.png); [evidence/after-incoming-empty-phone.png](evidence/after-incoming-empty-phone.png)                                                                                                 | Synthetic data                           |
| S019 | P1  | incoming    | incoming    | loading                                         | done    | done    | [evidence/before-incoming-loading-desktop.png](evidence/before-incoming-loading-desktop.png); [evidence/after-incoming-loading-desktop.png](evidence/after-incoming-loading-desktop.png); [evidence/before-incoming-loading-phone.png](evidence/before-incoming-loading-phone.png); [evidence/after-incoming-loading-phone.png](evidence/after-incoming-loading-phone.png)                                                                                 | Synthetic data                           |
| S020 | P1  | incoming    | incoming    | long                                            | done    | done    | [evidence/before-incoming-long-desktop.png](evidence/before-incoming-long-desktop.png); [evidence/after-incoming-long-desktop.png](evidence/after-incoming-long-desktop.png); [evidence/before-incoming-long-phone.png](evidence/before-incoming-long-phone.png); [evidence/after-incoming-long-phone.png](evidence/after-incoming-long-phone.png)                                                                                                         | Synthetic data                           |
| S021 | P0  | admin       | admin       | default                                         | done    | done    | [evidence/before-admin-default-desktop.png](evidence/before-admin-default-desktop.png); [evidence/after-admin-default-desktop.png](evidence/after-admin-default-desktop.png); [evidence/before-admin-default-phone.png](evidence/before-admin-default-phone.png); [evidence/after-admin-default-phone.png](evidence/after-admin-default-phone.png)                                                                                                         | Synthetic data                           |
| S022 | P1  | admin       | admin       | empty                                           | done    | done    | [evidence/before-admin-empty-desktop.png](evidence/before-admin-empty-desktop.png); [evidence/after-admin-empty-desktop.png](evidence/after-admin-empty-desktop.png); [evidence/before-admin-empty-phone.png](evidence/before-admin-empty-phone.png); [evidence/after-admin-empty-phone.png](evidence/after-admin-empty-phone.png)                                                                                                                         | Synthetic data                           |
| S023 | P1  | admin       | admin       | loading                                         | done    | done    | [evidence/before-admin-loading-desktop.png](evidence/before-admin-loading-desktop.png); [evidence/after-admin-loading-desktop.png](evidence/after-admin-loading-desktop.png); [evidence/before-admin-loading-phone.png](evidence/before-admin-loading-phone.png); [evidence/after-admin-loading-phone.png](evidence/after-admin-loading-phone.png)                                                                                                         | Synthetic data                           |
| S024 | P1  | admin       | admin       | long                                            | done    | done    | [evidence/before-admin-long-desktop.png](evidence/before-admin-long-desktop.png); [evidence/after-admin-long-desktop.png](evidence/after-admin-long-desktop.png); [evidence/before-admin-long-phone.png](evidence/before-admin-long-phone.png); [evidence/after-admin-long-phone.png](evidence/after-admin-long-phone.png)                                                                                                                                 | Synthetic data                           |
| S025 | P1  | home        | home        | signed                                          | done    | done    | [evidence/before-home-signed-desktop.png](evidence/before-home-signed-desktop.png); [evidence/after-home-signed-desktop.png](evidence/after-home-signed-desktop.png); [evidence/before-home-signed-phone.png](evidence/before-home-signed-phone.png); [evidence/after-home-signed-phone.png](evidence/after-home-signed-phone.png)                                                                                                                         | Synthetic data                           |
| S026 | P1  | admin       | admin       | member                                          | done    | done    | [evidence/before-admin-member-desktop.png](evidence/before-admin-member-desktop.png); [evidence/after-admin-member-desktop.png](evidence/after-admin-member-desktop.png); [evidence/before-admin-member-phone.png](evidence/before-admin-member-phone.png); [evidence/after-admin-member-phone.png](evidence/after-admin-member-phone.png)                                                                                                                 | Synthetic data                           |
| S027 | P1  | admin       | admin       | remove                                          | done    | done    | [evidence/before-admin-remove-desktop.png](evidence/before-admin-remove-desktop.png); [evidence/after-admin-remove-desktop.png](evidence/after-admin-remove-desktop.png); [evidence/before-admin-remove-phone.png](evidence/before-admin-remove-phone.png); [evidence/after-admin-remove-phone.png](evidence/after-admin-remove-phone.png)                                                                                                                 | Synthetic data                           |
| S028 | P1  | tools       | tools       | offline                                         | done    | done    | [evidence/before-tools-offline-desktop.png](evidence/before-tools-offline-desktop.png); [evidence/after-tools-offline-desktop.png](evidence/after-tools-offline-desktop.png); [evidence/before-tools-offline-phone.png](evidence/before-tools-offline-phone.png); [evidence/after-tools-offline-phone.png](evidence/after-tools-offline-phone.png)                                                                                                         | Synthetic data                           |
| S029 | P1  | tools       | tools       | account                                         | done    | done    | [evidence/before-tools-account-desktop.png](evidence/before-tools-account-desktop.png); [evidence/after-tools-account-desktop.png](evidence/after-tools-account-desktop.png); [evidence/before-tools-account-phone.png](evidence/before-tools-account-phone.png); [evidence/after-tools-account-phone.png](evidence/after-tools-account-phone.png)                                                                                                         | Synthetic data                           |
| S030 | P1  | tools       | tools       | failed                                          | done    | done    | [evidence/before-tools-failed-desktop.png](evidence/before-tools-failed-desktop.png); [evidence/after-tools-failed-desktop.png](evidence/after-tools-failed-desktop.png); [evidence/before-tools-failed-phone.png](evidence/before-tools-failed-phone.png); [evidence/after-tools-failed-phone.png](evidence/after-tools-failed-phone.png)                                                                                                                 | Synthetic data                           |
| S031 | P1  | tools       | tools       | filter                                          | done    | done    | [evidence/before-tools-filter-desktop.png](evidence/before-tools-filter-desktop.png); [evidence/after-tools-filter-desktop.png](evidence/after-tools-filter-desktop.png); [evidence/before-tools-filter-phone.png](evidence/before-tools-filter-phone.png); [evidence/after-tools-filter-phone.png](evidence/after-tools-filter-phone.png)                                                                                                                 | Synthetic data                           |
| S032 | P1  | tools       | tools       | none                                            | done    | done    | [evidence/before-tools-none-desktop.png](evidence/before-tools-none-desktop.png); [evidence/after-tools-none-desktop.png](evidence/after-tools-none-desktop.png); [evidence/before-tools-none-phone.png](evidence/before-tools-none-phone.png); [evidence/after-tools-none-phone.png](evidence/after-tools-none-phone.png)                                                                                                                                 | Synthetic data                           |
| S033 | P1  | tools       | tools       | borrow                                          | done    | done    | [evidence/before-tools-borrow-desktop.png](evidence/before-tools-borrow-desktop.png); [evidence/after-tools-borrow-desktop.png](evidence/after-tools-borrow-desktop.png); [evidence/before-tools-borrow-phone.png](evidence/before-tools-borrow-phone.png); [evidence/after-tools-borrow-phone.png](evidence/after-tools-borrow-phone.png)                                                                                                                 | Synthetic data                           |
| S034 | P1  | tools       | tools       | future                                          | done    | done    | [evidence/before-tools-future-desktop.png](evidence/before-tools-future-desktop.png); [evidence/after-tools-future-desktop.png](evidence/after-tools-future-desktop.png); [evidence/before-tools-future-phone.png](evidence/before-tools-future-phone.png); [evidence/after-tools-future-phone.png](evidence/after-tools-future-phone.png)                                                                                                                 | Synthetic data                           |
| S035 | P1  | tools       | tools       | invalid                                         | done    | done    | [evidence/before-tools-invalid-desktop.png](evidence/before-tools-invalid-desktop.png); [evidence/after-tools-invalid-desktop.png](evidence/after-tools-invalid-desktop.png); [evidence/before-tools-invalid-phone.png](evidence/before-tools-invalid-phone.png); [evidence/after-tools-invalid-phone.png](evidence/after-tools-invalid-phone.png)                                                                                                         | Synthetic data                           |
| S036 | P1  | tools       | tools       | success                                         | done    | done    | [evidence/before-tools-success-desktop.png](evidence/before-tools-success-desktop.png); [evidence/after-tools-success-desktop.png](evidence/after-tools-success-desktop.png); [evidence/before-tools-success-phone.png](evidence/before-tools-success-phone.png); [evidence/after-tools-success-phone.png](evidence/after-tools-success-phone.png)                                                                                                         | Synthetic data                           |
| S037 | P1  | tools       | tools       | reject                                          | done    | done    | [evidence/before-tools-reject-desktop.png](evidence/before-tools-reject-desktop.png); [evidence/after-tools-reject-desktop.png](evidence/after-tools-reject-desktop.png); [evidence/before-tools-reject-phone.png](evidence/before-tools-reject-phone.png); [evidence/after-tools-reject-phone.png](evidence/after-tools-reject-phone.png)                                                                                                                 | Synthetic data                           |
| S038 | P1  | tools       | tools       | new                                             | done    | done    | [evidence/before-tools-new-desktop.png](evidence/before-tools-new-desktop.png); [evidence/after-tools-new-desktop.png](evidence/after-tools-new-desktop.png); [evidence/before-tools-new-phone.png](evidence/before-tools-new-phone.png); [evidence/after-tools-new-phone.png](evidence/after-tools-new-phone.png)                                                                                                                                         | Synthetic data                           |
| S039 | P1  | tools       | tools       | required                                        | done    | done    | [evidence/before-tools-required-desktop.png](evidence/before-tools-required-desktop.png); [evidence/after-tools-required-desktop.png](evidence/after-tools-required-desktop.png); [evidence/before-tools-required-phone.png](evidence/before-tools-required-phone.png); [evidence/after-tools-required-phone.png](evidence/after-tools-required-phone.png)                                                                                                 | Synthetic data                           |
| S040 | P1  | tools       | tools       | select                                          | done    | done    | [evidence/before-tools-select-desktop.png](evidence/before-tools-select-desktop.png); [evidence/after-tools-select-desktop.png](evidence/after-tools-select-desktop.png); [evidence/before-tools-select-phone.png](evidence/before-tools-select-phone.png); [evidence/after-tools-select-phone.png](evidence/after-tools-select-phone.png)                                                                                                                 | Synthetic data                           |
| S041 | P1  | tools       | tools       | member                                          | done    | done    | [evidence/before-tools-member-desktop.png](evidence/before-tools-member-desktop.png); [evidence/after-tools-member-desktop.png](evidence/after-tools-member-desktop.png); [evidence/before-tools-member-phone.png](evidence/before-tools-member-phone.png); [evidence/after-tools-member-phone.png](evidence/after-tools-member-phone.png)                                                                                                                 | Synthetic data                           |
| S042 | P1  | my-listings | my-listings | edit                                            | done    | done    | [evidence/before-my-listings-edit-desktop.png](evidence/before-my-listings-edit-desktop.png); [evidence/after-my-listings-edit-desktop.png](evidence/after-my-listings-edit-desktop.png); [evidence/before-my-listings-edit-phone.png](evidence/before-my-listings-edit-phone.png); [evidence/after-my-listings-edit-phone.png](evidence/after-my-listings-edit-phone.png)                                                                                 | Synthetic data                           |
| S043 | P1  | my-listings | my-listings | remove                                          | done    | done    | [evidence/before-my-listings-remove-desktop.png](evidence/before-my-listings-remove-desktop.png); [evidence/after-my-listings-remove-desktop.png](evidence/after-my-listings-remove-desktop.png); [evidence/before-my-listings-remove-phone.png](evidence/before-my-listings-remove-phone.png); [evidence/after-my-listings-remove-phone.png](evidence/after-my-listings-remove-phone.png)                                                                 | Synthetic data                           |
| S044 | P1  | tools       | tools       | pending                                         | done    | done    | [evidence/before-tools-pending-desktop.png](evidence/before-tools-pending-desktop.png); [evidence/after-tools-pending-desktop.png](evidence/after-tools-pending-desktop.png); [evidence/before-tools-pending-phone.png](evidence/before-tools-pending-phone.png); [evidence/after-tools-pending-phone.png](evidence/after-tools-pending-phone.png)                                                                                                         | Synthetic data                           |
| S045 | P1  | tools       | tools       | add-pending                                     | done    | done    | [evidence/before-tools-add-pending-desktop.png](evidence/before-tools-add-pending-desktop.png); [evidence/after-tools-add-pending-desktop.png](evidence/after-tools-add-pending-desktop.png); [evidence/before-tools-add-pending-phone.png](evidence/before-tools-add-pending-phone.png); [evidence/after-tools-add-pending-phone.png](evidence/after-tools-add-pending-phone.png)                                                                         | Simulated request                        |
| S046 | P1  | tools       | tools       | add-retry                                       | done    | done    | [evidence/before-tools-add-retry-desktop.png](evidence/before-tools-add-retry-desktop.png); [evidence/after-tools-add-retry-desktop.png](evidence/after-tools-add-retry-desktop.png); [evidence/before-tools-add-retry-phone.png](evidence/before-tools-add-retry-phone.png); [evidence/after-tools-add-retry-phone.png](evidence/after-tools-add-retry-phone.png)                                                                                         | Simulated request                        |
| S047 | P1  | my-listings | my-listings | update-pending                                  | done    | done    | [evidence/before-my-listings-update-pending-desktop.png](evidence/before-my-listings-update-pending-desktop.png); [evidence/after-my-listings-update-pending-desktop.png](evidence/after-my-listings-update-pending-desktop.png); [evidence/before-my-listings-update-pending-phone.png](evidence/before-my-listings-update-pending-phone.png); [evidence/after-my-listings-update-pending-phone.png](evidence/after-my-listings-update-pending-phone.png) | Simulated request                        |
| S048 | P1  | my-listings | my-listings | update-retry                                    | done    | done    | [evidence/before-my-listings-update-retry-desktop.png](evidence/before-my-listings-update-retry-desktop.png); [evidence/after-my-listings-update-retry-desktop.png](evidence/after-my-listings-update-retry-desktop.png); [evidence/before-my-listings-update-retry-phone.png](evidence/before-my-listings-update-retry-phone.png); [evidence/after-my-listings-update-retry-phone.png](evidence/after-my-listings-update-retry-phone.png)                 | Simulated request                        |
| S049 | P1  | admin       | admin       | trust-pending                                   | done    | done    | [evidence/before-admin-trust-pending-desktop.png](evidence/before-admin-trust-pending-desktop.png); [evidence/after-admin-trust-pending-desktop.png](evidence/after-admin-trust-pending-desktop.png); [evidence/before-admin-trust-pending-phone.png](evidence/before-admin-trust-pending-phone.png); [evidence/after-admin-trust-pending-phone.png](evidence/after-admin-trust-pending-phone.png)                                                         | Simulated request                        |
| S050 | P1  | admin       | admin       | trust-retry                                     | done    | done    | [evidence/before-admin-trust-retry-desktop.png](evidence/before-admin-trust-retry-desktop.png); [evidence/after-admin-trust-retry-desktop.png](evidence/after-admin-trust-retry-desktop.png); [evidence/before-admin-trust-retry-phone.png](evidence/before-admin-trust-retry-phone.png); [evidence/after-admin-trust-retry-phone.png](evidence/after-admin-trust-retry-phone.png)                                                                         | Simulated request                        |
| S051 | P1  | my-requests | my-requests | cancel-pending                                  | done    | done    | [evidence/before-my-requests-cancel-pending-desktop.png](evidence/before-my-requests-cancel-pending-desktop.png); [evidence/after-my-requests-cancel-pending-desktop.png](evidence/after-my-requests-cancel-pending-desktop.png); [evidence/before-my-requests-cancel-pending-phone.png](evidence/before-my-requests-cancel-pending-phone.png); [evidence/after-my-requests-cancel-pending-phone.png](evidence/after-my-requests-cancel-pending-phone.png) | Simulated request                        |
| S052 | P1  | my-requests | my-requests | cancel-retry                                    | done    | done    | [evidence/before-my-requests-cancel-retry-desktop.png](evidence/before-my-requests-cancel-retry-desktop.png); [evidence/after-my-requests-cancel-retry-desktop.png](evidence/after-my-requests-cancel-retry-desktop.png); [evidence/before-my-requests-cancel-retry-phone.png](evidence/before-my-requests-cancel-retry-phone.png); [evidence/after-my-requests-cancel-retry-phone.png](evidence/after-my-requests-cancel-retry-phone.png)                 | Simulated request                        |
| S053 | P1  | incoming    | incoming    | approve-pending                                 | done    | done    | [evidence/before-incoming-approve-pending-desktop.png](evidence/before-incoming-approve-pending-desktop.png); [evidence/after-incoming-approve-pending-desktop.png](evidence/after-incoming-approve-pending-desktop.png); [evidence/before-incoming-approve-pending-phone.png](evidence/before-incoming-approve-pending-phone.png); [evidence/after-incoming-approve-pending-phone.png](evidence/after-incoming-approve-pending-phone.png)                 | Simulated request                        |
| S054 | P1  | incoming    | incoming    | approve-retry                                   | done    | done    | [evidence/before-incoming-approve-retry-desktop.png](evidence/before-incoming-approve-retry-desktop.png); [evidence/after-incoming-approve-retry-desktop.png](evidence/after-incoming-approve-retry-desktop.png); [evidence/before-incoming-approve-retry-phone.png](evidence/before-incoming-approve-retry-phone.png); [evidence/after-incoming-approve-retry-phone.png](evidence/after-incoming-approve-retry-phone.png)                                 | Simulated request                        |
| S055 | P1  | incoming    | incoming    | decline-pending                                 | done    | done    | [evidence/before-incoming-decline-pending-desktop.png](evidence/before-incoming-decline-pending-desktop.png); [evidence/after-incoming-decline-pending-desktop.png](evidence/after-incoming-decline-pending-desktop.png); [evidence/before-incoming-decline-pending-phone.png](evidence/before-incoming-decline-pending-phone.png); [evidence/after-incoming-decline-pending-phone.png](evidence/after-incoming-decline-pending-phone.png)                 | Simulated request                        |
| S056 | P1  | incoming    | incoming    | decline-retry                                   | done    | done    | [evidence/before-incoming-decline-retry-desktop.png](evidence/before-incoming-decline-retry-desktop.png); [evidence/after-incoming-decline-retry-desktop.png](evidence/after-incoming-decline-retry-desktop.png); [evidence/before-incoming-decline-retry-phone.png](evidence/before-incoming-decline-retry-phone.png); [evidence/after-incoming-decline-retry-phone.png](evidence/after-incoming-decline-retry-phone.png)                                 | Simulated request                        |
| S057 | P1  | incoming    | incoming    | return-pending                                  | done    | done    | [evidence/before-incoming-return-pending-desktop.png](evidence/before-incoming-return-pending-desktop.png); [evidence/after-incoming-return-pending-desktop.png](evidence/after-incoming-return-pending-desktop.png); [evidence/before-incoming-return-pending-phone.png](evidence/before-incoming-return-pending-phone.png); [evidence/after-incoming-return-pending-phone.png](evidence/after-incoming-return-pending-phone.png)                         | Simulated request                        |
| S058 | P1  | incoming    | incoming    | return-retry                                    | done    | done    | [evidence/before-incoming-return-retry-desktop.png](evidence/before-incoming-return-retry-desktop.png); [evidence/after-incoming-return-retry-desktop.png](evidence/after-incoming-return-retry-desktop.png); [evidence/before-incoming-return-retry-phone.png](evidence/before-incoming-return-retry-phone.png); [evidence/after-incoming-return-retry-phone.png](evidence/after-incoming-return-retry-phone.png)                                         | Simulated request                        |
| S059 | P1  | Clerk       | Clerk       | Sign in and account menu                        | blocked | blocked |                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Provider unavailable in isolated preview |
| S060 | P1  | Convex      | Convex      | Persisted results and live rollback             | blocked | blocked |                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Only simulated local responses           |
| S061 | P1  | Admin       | Admin       | Removal after confirmation                      | skipped | skipped |                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Stopped at destructive confirmation      |
| S062 | P1  | n8n         | n8n         | Actual message delivery                         | skipped | skipped |                                                                                                                                                                                                                                                                                                                                                                                                                                                            | No messages sent                         |
| S063 | P1  | Device      | Device      | Native calendar, touch and assistive technology | partial | partial |                                                                                                                                                                                                                                                                                                                                                                                                                                                            | Emulated phone in Chromium               |

Status key: done = inspected; partial = inspected with limits (see notes); blocked = could not reach; skipped = deliberately not inspected; na = does not apply; carry = inherited from the baseline audit, not re-inspected.
<!-- END:coverage -->

<!-- BEGIN:delta -->

_Not a follow-up audit._
<!-- END:delta -->
