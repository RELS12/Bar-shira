# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A single-page, static, Hebrew (RTL) marketing site for בר שירה דהן, an emotional coach for women and teenage girls. There is no build step, package manager, linter or test suite: the whole site is `index.html` (inline CSS in `<style>`, inline JS in one `<script>` at the end of `<body>`) plus image files in the repo root. External dependencies load from CDNs: Google Fonts (Heebo) and Font Awesome 6.4.0 (icons such as `fab fa-whatsapp`).

## Deployment: commit/push only on explicit request

Every push to `main` on `RELS12/Bar-shira` goes straight to the live production site. Never `git commit` or `git push` unless the user explicitly asks for that specific action in their current message; commit and push are separate approvals. Many past commits were made through the GitHub web editor ("Update index.html"), so pull before starting work in case `origin/main` moved.

`googlee9cbea2845d01751.html` is the Google Search Console ownership-verification file: do not rename, edit or delete it.

## Running locally

Any static file server from the repo root works; open `index.html` at `/`. On this machine `python` is only the Microsoft Store stub and Node is not installed, so a plain PowerShell `HttpListener` script is the fallback. Port 8000 is usually already taken; use 8080.

## Page architecture (index.html)

- **Copy is written in feminine Hebrew** (addressing mothers / women: "צרי קשר", "בואי"). Keep new text and `aria-label`s in feminine form, not masculine or plural.
- **Theme** lives in `:root` CSS variables (`--primary` #6e3e4d burgundy, `--secondary` #b89728 gold, `--accent`, `--light`, `--dark`). Use them instead of hard-coded colors.
- **Text zoom**: font sizes are `calc(<size> * var(--zoom-level))`; headings use `!important` overrides. `increaseText()`/`decreaseText()` change `--zoom-level` between 0.85 and 1.4. New text styles must follow this pattern, or the accessibility zoom won't affect them.
- **Accessibility widget** (`#accessMenu`, toggled by `toggleAccessMenu`): text zoom, high contrast (`body.contrast-aa`), grayscale (`body.grayscale`), reset. Any new section with its own background or text color needs matching `body.contrast-aa` rules.
- **Header** `#mainHeader` is hidden off-screen (`top: -180px`) and gets `.visible` once `scrollY > 150`.
- **Scroll-in animation**: elements with `.fade-in` get `.appear` from an IntersectionObserver.
- **Reviews slider** `#reviewsSlider` shows screenshot images `rev1.jpeg`–`rev5.jpeg`; `scrollSlider(dir)` scrolls 310px per step, so keep that in step with the card width if cards change.
- **Modals** (accessibility statement `#accessibilityModal`, privacy policy `#privacyModal`) open from footer links via `openModal(id)` / `closeModal(id)`; a click on the overlay closes them. Both are legal-content pages, so edit their wording only when asked.
- **Contact**: there is no form. The WhatsApp link `https://wa.me/972523916024` repeats in the header CTA, the contact section, the final CTA and the floating button; the phone number also appears as plain text, `052-3916024` (`.phone-display` and the accessibility statement). If the number changes, update every occurrence.
- Inline JS handlers (`onclick=`, `onkeypress=`) are used throughout; functions must stay global.
- One responsive breakpoint: `@media (max-width: 768px)`.
