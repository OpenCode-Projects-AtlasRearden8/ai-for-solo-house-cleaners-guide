# Status: Calm Clean Quote Kit v1.0

## What was built

This project is a complete, static-site-based manual and toolkit for solo house cleaners and small cleaning crews. It comprises:

- **Five illustrated Markdown guide parts** covering quotes and scope, client reminders and payments, supplies and routes, privacy and client data, and printable tools in action.
- **A fully static HTML site** (site/) that can be opened from any modern browser without a server, hosting the five guide pages and five printable sheets (room checklist, quote worksheet, no-overpromise scope guide, payment tracker, weekly planner).
- **A Markdown renderer** (`scripts/lib/markdown.mjs`) that converts the five-part manual into styled HTML guide pages with tables of contents, page navigation, and print controls.
- **A quote calculator** (`site/assets/quote.js`) embedded in the quote-worksheet printable, computing labor, direct costs, contingency cushion, rounded quote, and effective hourly rate.
- **A privacy-safe prompt habit** documented in `docs/04-privacy-and-client-data.md` with a four-step redaction routine and safe prompt wrapper.
- **A no-overpromise scope guide** (`site/printables/scope-guide.html`) with phrases to use and avoid, and a fill-in written scope builder.
- **Build and test infrastructure**: `npm run build` regenerates all HTML from Markdown; `npm test` runs all 46 offline verification tests.
- **MIT License** (`LICENSE`) with exact copyright: `Copyright (c) 2026 Asdale Dynamics, LLC`.

## How to run it

```bash
# Build the static site from Markdown source
npm run build

# Run the full offline test suite (build + tests)
npm test

# Start a local preview server (default port 4173)
npm run serve

# Open http://127.0.0.1:4173 in a browser. Stop with Ctrl+C.
# On macOS: open site/index.html
# On Windows: start site\index.html
# Works over file://; the quote calculator runs locally.

# To print a sheet, open http://127.0.0.1:4173/printables.html,
# choose a sheet, and select Print in the browser.
```

## Verification results

All 46 tests pass:

- **Project metadata**: `idea.md` has required problem/audience/alternative/verdict lines; `LICENSE` is MIT with exact copyright line; `README.md` credits Asdale Dynamics, LLC.
- **Word count**: five guides total 9,881 prose words (well above the 3,000 minimum), no filler markers.
- **Link resolution**: every local Markdown and HTML link resolves to a real file; every page anchor exists in its target page.
- **Generated guide pages**: all five `site/guide/*.html` pages exist, include a table of contents with h2 anchors, and load only local assets (no external URLs).
- **Printable sheets**: all five printables have print controls (`data-print` buttons), page-breaking CSS rules, required input fields, and checkboxes. The quote worksheet additionally has calculator hooks (data-quote-form, result element IDs, quote.js and site.js scripts).
- **Quote calculator**: correctly computes labor, direct costs, contingency cushion, rounded quote, and effective hourly rate. Handles edge cases: zero hours, negative inputs, various rounding steps ($5, $10, exact cents), and add-on inclusion.
- **Markdown renderer**: handles headings (H1-H4 with unique IDs and TOC entries for H2), tables, unordered/ordered lists, code fences with language classes, inline code, bold/italic, links with href rewriting, blockquotes, horizontal rules, unsafe scheme blocking (javascript:, etc.).

## Known gaps

- The reminder rhythm and payment tracker use paper-first workflows; no automated webhook or integration with payment platforms is provided.
- The quote calculator rounds conservatively (cushion applies to labor + direct costs only, not add-ons); users should verify math against their own business needs.
- No account, analytics, or external requests are made — the site works entirely offline and from disk.
- The printable sheets are designed for US Letter paper; A4 printing requires "fit to page" in the browser.
- The five guides are currently fixed in order; a future enhancement could make the guide sequence configurable per user.
- No CLI or database backend; all data entry is manual (job codes, supplies, routes, payment tracking).

## Who this is for

Dylan Asdale is a registered nurse turned AI author and founder of **ASDALE DYNAMICS, LLC** (Indiana, formed October 2026). His book *The Massive AI Manual* and hub site [dylanasdale.github.io](https://dylanasdale.github.io) explain AI "like a friend would": plain English, step by step, never condescending.

LLC focus: beginner-friendly AI education, books and guides, and practical tools that the LLC can publish or sell.

He wants:
- Substantive beginner manuals: AI tools, agents/MCP, local AI, free AI coding, GitHub, automation, privacy
- Open-source apps and templates: prompt tools, local-LLM utilities, MCP servers, agent skills
- Small-business and author tools: KDP/book publishing, marketing, reselling (eBay/Amazon), bookkeeping
- Accessible life-admin helpers: paperwork organizers, budgeting, low-energy productivity (ADHD-friendly)
- Healthcare-worker AI aids (education only, never medical advice)
- Fun extras: gaming (FFXIV) and chess tools

Style: clear, warm, polished, tested, local-first, no secrets or personal data.

Use `"Copyright (c) 2026 Asdale Dynamics, LLC"` in LICENSE files and credit Asdale Dynamics, LLC in READMEs.

## Status summary

| Category | Status |
| --- | --- |
| Build | `npm run build` regenerates all HTML; passes |
| Tests | `npm test` runs 46/46 assertions passing |
| Site preview | `npm run serve` starts successfully; all pages return 200 |
| Static site | `site/index.html` opens correctly from disk |
| License | MIT with correct copyright line |
| Printables | All five sheets render and include print controls |
| Quote calculator | All unit tests pass (12 test cases) |
| Markdown renderer | All 33 unit tests passing |
| Git | Not yet initialized |

**Next steps (optional)**: init git repo, add .gitignore for node_modules, publish initial commit.