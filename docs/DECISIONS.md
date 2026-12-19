# Decisions

One entry per non-obvious choice: date, decision, why, other options considered.

## 2026-12-19 - Styling with CSS Modules, no Tailwind

- **Why:** gives LendLoop its own look instead of the common Tailwind default, and keeps
  styles in plain CSS that is easy to read and explain. Built into Next.js, no extra setup.
- **How:** design tokens as CSS custom properties in `app/globals.css`; one
  `Component.module.css` per component.
- **Other options:** Tailwind CSS (fast, but most take-homes look the same with it).

## 2026-12-19 - Base UI for interactive widgets

- **Decision:** `@base-ui/react` for Dialog, Alert Dialog, Toast, Select, Menu, Tooltip.
- **Why:** dialogs, menus and toasts need correct focus handling, keyboard support and
  screen-reader labels, which are easy to get wrong by hand. Base UI is unstyled, so it fits
  CSS Modules and our own design. It reached v1 in early 2026 (v1.6.0 in June 2026) and is
  maintained full-time by MUI with people from the Radix and Floating UI teams.
- **Other options:** Radix UI primitives (similar API, but its future became less certain
  after its acquisition); a full styled kit like MUI or shadcn/ui (heavier, or tied to Tailwind,
  and the app would look like many others); building everything by hand (more code, more
  accessibility bugs).

## 2026-12-19 - Icons with lucide-react

- **Why:** one consistent, well-known icon set, imported per icon so only used icons are shipped.

## 2026-12-19 - Webhook signing scheme

- **Decision:** HMAC-SHA256 over `${timestamp}.${rawBody}`, headers `x-lendloop-timestamp`,
  `x-lendloop-event-id`, `x-lendloop-signature`; 5-minute window; one secret per direction.
- **Why:** follows the OWASP Webhook Security Cheat Sheet: signs the exact bytes, blocks replays,
  and a leaked secret only affects one direction.
