# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A static, Hebrew (RTL) marketing site for בר שירה דהן, an emotional therapist ("מטפלת רגשית"; never write "מאמנת" or "שיטת המגדלור") for teenage girls and women. There is no build step, package manager, linter or test suite. Two pages: `index.html` (teens/parents, the home page) and `women.html` (women, completely separate; each page's nav has a `.nav-switch` link to the other). They share `css/site.css` and `js/site.js`; images live in `images/`, plus `sitemap.xml` (both pages) and `robots.txt`. The only external dependency is Google Fonts (Heebo). Icons, the section waves (`#wave`, gold back layer set inline in the symbol because document CSS can't style `<use>` content) and the squiggle/lines are an inline SVG sprite at the top of each page's `<body>`, duplicated in both pages: change both. There is no logo any more: her photo (`images/avatar-*.jpg`, `.avatar`) is used everywhere; the hero photo sits in a `.gold-frame`. The old root images (`bar.jpg`, `shira.jpg`, `logo.*`, `rev*.jpeg`) are no longer referenced.

> Note: some details below predate the two-page split (inline CSS/JS, `#women` section on the home page, `.duo` logo+photo). The current palette is the softer first design with stronger accents and gold; sections end in a `.wave` SVG coloured with the next section's background (`.to-*` classes).

## Deployment: commit/push only on explicit request

Every push to `main` on `RELS12/Bar-shira` goes straight to the live production site. Never `git commit` or `git push` unless the user explicitly asks for that specific action in their current message; commit and push are separate approvals. Many past commits were made through the GitHub web editor ("Update index.html"), so pull before starting work in case `origin/main` moved.

`googlee9cbea2845d01751.html` is the Google Search Console ownership-verification file: do not rename, edit or delete it.

## Running locally

Any static file server from the repo root works; open `index.html` at `/`. On this machine `python` is only the Microsoft Store stub and Node is not installed, so a plain PowerShell `HttpListener` script is the fallback. Port 8000 is usually already taken; use 8080.

## Page architecture (index.html)

- **Copy is written in feminine Hebrew** (addressing mothers / women: "צרי קשר", "בואי"). Keep new text and `aria-label`s in feminine form, not masculine or plural. Do not invent credentials, prices, locations or methods: only use facts the user supplied.
- **Sections, in order**: hero `#top`, "אולי זה מוכר לך" (`.feel`), about `#about`, teens `#teens`, how to start `#process`, women `#women` (linked from the header as "טיפול רגשי לנשים"), reviews `#reviews`, FAQ `#faq`, contact `#contact`, footer. One `<h1>` (hero); each section has an `<h2>`.
- **Theme** lives in `:root` CSS variables (lead: `--rose`/`--terra`, secondary: `--sage`, accents: `--peach`/`--rose-smoke`; the `-deep` variants are for text and buttons so contrast stays AA; section backgrounds `--bg-pink`, `--bg-smoke`, `--bg-peach`, `--bg-sage`). WhatsApp buttons are `.btn-wa` (green), contact/primary buttons `.btn-primary` (terracotta to deep rose). Sections overlap with rounded tops (`--section-curve`). Use them instead of hard-coded colors.
- **Text zoom**: `html { font-size: calc(100% * var(--zoom-level)) }`, and every font size is in `rem`, so `increaseText()`/`decreaseText()` (0.85 to 1.4) scale all text. Keep new font sizes in `rem`/`clamp(rem…)`, never `px`.
- **Accessibility widget** (`#accessMenu`, `toggleAccessMenu`): text zoom, high contrast (`body.contrast-aa`, a generic rule that recolors every element), grayscale (`body.grayscale`), reset.
- **Header brand** shows her photo (`images/avatar-*.jpg`) next to the logo (`.duo`), as do the about card and footer. The hamburger `#menuToggle` is the first child, so it sits on the right.
- **Smart header** `#siteHeader` is always fixed; JS (passive scroll listener + `requestAnimationFrame`, 10px threshold) adds `.is-hidden` (translateY -100%) when scrolling down and removes it when scrolling up, near the top, while the mobile menu is open or when focus is inside it. Below 1100px the nav becomes a hamburger panel (`#menuToggle`, `aria-expanded`).
- **Scroll-in animation**: elements with `.reveal` get `.appear` from an IntersectionObserver; hidden only when `<html>` has class `js`; disabled under `prefers-reduced-motion`.
- **Reviews** are WhatsApp-style bubbles inside a CSS iPhone mockup (`.phone`, `#chat`). JS copies `#chatGroup` into `#chatGroupClone` (aria-hidden, inert) and slowly auto-scrolls `#chat` in a seamless loop; it pauses on hover/touch/focus, when off-screen, via `#chatPause`, and under `prefers-reduced-motion`. Clicking a bubble opens it in `#reviewModal`.
- **Modals** (`#accessibilityModal`, `#privacyModal`, `#reviewModal`) use `openModal(id, opener)` / `closeModal(id)` (class `is-open`); overlay click and Escape close them. The accessibility statement and privacy policy are legal content: edit their wording only when asked.
- **Contact**: no form. Every WhatsApp link is `https://wa.me/972523916024` with `data-wa="general|teen|women"`; JS appends the matching prefilled message. Phone links use `tel:+972523916024` and the display text `052-3916024`. If the number changes, update every occurrence (including the JSON-LD and the JS `phone` variable).
- **SEO**: title, description, canonical, Open Graph (`images/og-image.jpg`), Person JSON-LD. Update `<lastmod>` in `sitemap.xml` when content changes.
- Inline `onclick=` handlers are used for the modals and accessibility menu; those functions must stay global.