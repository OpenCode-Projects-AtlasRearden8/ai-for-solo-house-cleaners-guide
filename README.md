# The Calm Clean Quote Kit

**A plain-English AI manual and printable toolkit for solo house cleaners and small residential crews.** Quote the job, get paid without the awkwardness, pack the van, plan the week, and protect client privacy. No subscription, no account, and no coding required.

Built and published by **Asdale Dynamics, LLC** in the same friendly style as *The Massive AI Manual*: plain English, step by step, never condescending.

## The problem this solves

A cleaner texts “$150 for a deep clean” after a quick walkthrough, then spends seven hours on an oven, a fridge, and four loads of laundry. Later, the invoice sits unpaid while they draft a follow-up text that sounds either too soft or too angry. Meanwhile, a free AI chatbot could help write the quote and reminder, but pasting in a client's name, address, and gate code is a privacy accident waiting to happen.

This kit fixes that with a small, complete system:

- **Room-by-room quotes** that cover real hours, supplies, travel, and a cushion.
- **A calm reminder rhythm** with word-for-word scripts for day 3, day 7, and day 14.
- **A simple supply and route routine** built around zones and job codes instead of street addresses.
- **A privacy habit for AI** that takes about thirty seconds per prompt.
- **Five printable sheets** for the clipboard, the van, and low-energy days.

## What's inside

| Part | What it does |
| --- | --- |
| [Quotes and Scope](docs/01-quotes-and-scope.md) | Walk through a home, define “deep clean,” price the work, and use AI to draft a quote without sharing private details. |
| [Reminders and Payments](docs/02-reminders-and-payments.md) | Set terms, use a five-message reminder rhythm, and send firm-but-kind follow-ups. |
| [Supplies and Routes](docs/03-supplies-and-routes.md) | Build a core kit and restock line, pack from the quote, and plan realistic days by zone. |
| [Privacy and Client Data](docs/04-privacy-and-client-data.md) | Learn what never to paste into AI, a four-step redaction habit, and how to check AI output. |
| [Printable Tools in Action](docs/05-printable-tools.md) | See how every sheet works, including a filled-in quote example and a paper-first workflow. |
| [Printable room checklist](site/printables/room-checklist.html) | Room-by-room task list with add-ons and notes. |
| [Printable quote worksheet](site/printables/quote-worksheet.html) | Offline calculator plus a hand-math backup page. |
| [Printable no-overpromise scope guide](site/printables/scope-guide.html) | Phrases to use, phrases to avoid, and a fill-in written scope. |
| [Printable payment tracker](site/printables/payment-tracker.html) | Invoice rows, balances, due dates, reminders, and a paid check box. |
| [Printable weekly planner](site/printables/week-planner.html) | Route blocks by zone, a billable-hours check, and a restock sheet. |

The full manual is also a self-contained static website. Start at [site/index.html](site/index.html) or browse the [printables index](site/printables.html).

## Who it's for

- Solo house cleaners who handle their own quotes, scheduling, and invoicing.
- Two- to five-person residential cleaning crews without an office manager.
- New cleaners who want a real pricing method before they book their first deep clean.
- Experienced cleaners who are tired of rebuilding checklists from memory.
- Anyone who wants to try AI for business paperwork without feeding it client data.

The examples use US dollars and US Letter paper. The habits adapt easily to other currencies, and every sheet prints on A4 with “fit to page” selected.

## Usage

You need [Node.js](https://nodejs.org/) 20 or newer for the build and test commands. The website and printables themselves need only a browser. There are no packages to install.

Open a terminal in this folder and run:

```bash
npm test
```

That rebuilds the HTML guides from the Markdown source and runs the offline test suite. Next, start the local preview server:

```bash
npm run serve
```

Open **http://127.0.0.1:4173** in your browser. Stop the server with `Ctrl+C`.

To print a sheet, open **http://127.0.0.1:4173/printables.html**, choose a sheet, and select **Print** in the browser. You can also rebuild the site without starting a server:

```bash
npm run build
```

If port 4173 is busy, choose another port:

```bash
PORT=8080 npm run serve
```

You can skip the server entirely. Open the static site straight from disk:

```bash
xdg-open site/index.html
```

On macOS use `open site/index.html`. On Windows use `start site\index.html`. The pages work over `file://`; the quote calculator still runs locally, and every link is relative.

To change the guide text, edit the Markdown files in `docs/`, then run:

```bash
npm run build
npm test
```

## Verify it works

`npm test` runs entirely offline with Node's built-in test runner. It checks:

- `idea.md` has the required problem, audience, alternative, and verdict lines.
- `LICENSE` is MIT with the exact copyright line, and the README credits Asdale Dynamics, LLC.
- The five guides total more than 3,000 prose words (they are well above that) and contain no filler markers.
- Every local Markdown and HTML link resolves to a real file, and every page anchor exists.
- The five generated guide pages exist, include a table of contents, and load only local assets.
- All five printable sheets have print controls, page-breaking rules, and their required fields, checkboxes, and calculator hooks.
- The quote calculator returns correct labor, cushion, rounded quote, and effective hourly figures, including edge cases.
- The Markdown renderer handles headings, tables, lists, code fences, inline formatting, and unsafe link schemes.

Useful commands at a glance:

```bash
npm run build     # regenerate site/guide/*.html and site/license.html
npm test          # build, then run all offline tests
npm run serve     # preview site/ at http://127.0.0.1:4173
```

## Project layout

```text
.
├── idea.md                  # problem statement and build verdict
├── LICENSE                  # MIT license
├── README.md
├── STATUS.md                # what was built, verification, known gaps
├── package.json
├── docs/                    # Markdown source of the five-part manual
│   ├── README.md            # guide index
│   ├── 01-quotes-and-scope.md
│   ├── 02-reminders-and-payments.md
│   ├── 03-supplies-and-routes.md
│   ├── 04-privacy-and-client-data.md
│   └── 05-printable-tools.md
├── scripts/
│   ├── build.mjs            # Markdown → static HTML generator
│   ├── serve.mjs            # zero-dependency local preview server
│   └── lib/markdown.mjs     # small Markdown renderer used by the build
├── site/                    # static website, safe to open from disk
│   ├── index.html
│   ├── printables.html
│   ├── license.html         # generated from LICENSE
│   ├── guide/               # generated guide pages
│   ├── printables/          # five print-ready sheets
│   └── assets/              # CSS, UI script, quote calculator
└── tests/                   # offline tests (node --test)
```

## Privacy and safety

- **No accounts, no analytics, no external requests.** The site loads only local CSS and JavaScript. The quote calculator runs in the browser and sends nothing anywhere.
- **Fictional examples only.** Job codes such as J-104 and sample dollar amounts are invented for teaching. No real client names, addresses, or personal data are included in this repository.
- **No AI service is connected.** The prompts in the guides are copy-paste templates for a tool you choose. Never paste names, addresses, access codes, payment details, or private family information into a general AI chat. The guides show a safer habit.
- **Practical education, not legal, tax, or medical advice.** Payment laws, privacy rules, and recordkeeping requirements vary by location. Product labels and local rules come first. For a real dispute or data question, talk with a qualified local professional.

## Customizing the kit

- Edit the Markdown in `docs/` for your own wording, currency, and service area, then run `npm run build`.
- Edit the printable HTML in `site/printables/` directly to add rooms, tasks, or fields. Each sheet is plain HTML and CSS.
- Change colors, spacing, and print styles in `site/assets/style.css`.
- Change the quote calculator math in `site/assets/quote.js`; update the tests in `tests/quote.test.mjs` at the same time.

The MIT License lets you use, adapt, and share this kit commercially. Keep the copyright notice with the project.

## License and credit

MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Asdale Dynamics, LLC

Written and published by **Asdale Dynamics, LLC** (Indiana), part of its beginner-friendly AI education work: plain-English guides, books, and practical tools that people can actually use. Learn more about the publisher's approach at [dylanasdale.github.io](https://dylanasdale.github.io).
