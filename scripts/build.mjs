import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  escapeHtml,
  extractTitle,
  renderMarkdown,
  stripLeadingTitle,
} from "./lib/markdown.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export const GUIDES = [
  {
    file: "01-quotes-and-scope.md",
    slug: "quotes-and-scope",
    label: "Quotes and scope",
    summary:
      "Price a home room by room, cover your real costs, define “deep clean,” and draft a quote with AI without sharing client details.",
  },
  {
    file: "02-reminders-and-payments.md",
    slug: "reminders-and-payments",
    label: "Reminders and payments",
    summary:
      "Set clear terms, use a calm reminder rhythm, handle awkward follow-ups, and keep a payment log that fits on a clipboard.",
  },
  {
    file: "03-supplies-and-routes.md",
    slug: "supplies-and-routes",
    label: "Supplies and routes",
    summary:
      "Build a core kit and restock line, pack from the quote, plan by zone instead of address, and protect realistic billable hours.",
  },
  {
    file: "04-privacy-and-client-data.md",
    slug: "privacy-and-client-data",
    label: "Privacy and client data",
    summary:
      "Learn what never to paste into AI, a four-step redaction habit, the settings worth checking, and how to catch AI mistakes.",
  },
  {
    file: "05-printable-tools.md",
    slug: "printable-tools",
    label: "Printable tools",
    summary:
      "Put the room checklist, quote worksheet, scope guide, payment tracker, and weekly planner to work, even on low-energy days.",
  },
];

function countWords(markdown) {
  const prose = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[#>*`|_-]/g, " ");
  return prose.split(/\s+/).filter((word) => /[A-Za-z0-9]/.test(word)).length;
}

function readingTime(markdown) {
  return Math.max(1, Math.round(countWords(markdown) / 200));
}

function rewriteGuideHref(href) {
  if (/^(https?:|mailto:|#)/i.test(href)) return href;
  const hashIndex = href.indexOf("#");
  const target = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : href.slice(hashIndex);

  if (target.startsWith("../site/")) return `../${target.slice("../site/".length)}${hash}`;
  if (target.startsWith("site/")) return `../${target.slice("site/".length)}${hash}`;
  if (target === "../README.md" || target === "README.md") return `../index.html${hash}`;

  if (target.endsWith(".md")) {
    const base = path.posix.basename(target);
    const guide = GUIDES.find((item) => item.file === base);
    if (guide) return `${guide.slug}.html${hash}`;
  }

  return href;
}

function header(prefix, privacyHref) {
  return `    <a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" href="${prefix}index.html" aria-label="Calm Clean Quote Kit home">
          <span class="brand-mark" aria-hidden="true">CQ</span>
          <span class="brand-text">
            <span class="brand-name">Calm Clean Quote Kit</span>
            <span class="brand-sub">An Asdale Dynamics field guide</span>
          </span>
        </a>
        <nav class="site-nav" aria-label="Main navigation">
          <a href="${prefix}index.html">Home</a>
          <a href="${prefix}index.html#guides">Guides</a>
          <a href="${prefix}printables.html">Printables</a>
          <a href="${privacyHref}">Privacy</a>
        </nav>
      </div>
    </header>`;
}

function footer(prefix) {
  return `    <footer class="site-footer">
      <div class="footer-inner">
        <div>
          <p class="footer-brand">The Calm Clean Quote Kit</p>
          <p>A plain-English field manual for solo house cleaners and small residential crews.</p>
        </div>
        <p class="footer-meta">Built and published by <strong>Asdale Dynamics, LLC</strong> · <a href="${prefix}license.html">MIT License</a> · <a href="${prefix}printables.html">Printables</a></p>
        <p class="footer-note">Practical business education, not legal, tax, or medical advice. Product labels and local rules come first.</p>
      </div>
    </footer>`;
}

const PRINTABLE_LINKS = [
  ["Room checklist", "../printables/room-checklist.html"],
  ["Quote worksheet", "../printables/quote-worksheet.html"],
  ["No-overpromise scope guide", "../printables/scope-guide.html"],
  ["Payment tracker", "../printables/payment-tracker.html"],
  ["Weekly planner and restock sheet", "../printables/week-planner.html"],
];

function guidePage({ guide, index, title, summary, minutes, html, toc }) {
  const number = String(index + 1).padStart(2, "0");
  const total = String(GUIDES.length).padStart(2, "0");
  const previous = GUIDES[index - 1];
  const next = GUIDES[index + 1];

  const tocHtml = toc
    .map((item) => `<li><a href="#${item.id}">${item.text}</a></li>`)
    .join("\n            ");

  const printableHtml = PRINTABLE_LINKS.map(
    ([label, href]) => `<li><a href="${href}">${label}</a></li>`
  ).join("\n            ");

  const prevHtml = previous
    ? `<a class="pager-link pager-prev" href="${previous.slug}.html"><span>Previous guide</span><strong>${escapeHtml(previous.label)}</strong></a>`
    : `<a class="pager-link pager-prev" href="../index.html"><span>Back to</span><strong>All guides</strong></a>`;
  const nextHtml = next
    ? `<a class="pager-link pager-next" href="${next.slug}.html"><span>Next guide</span><strong>${escapeHtml(next.label)}</strong></a>`
    : `<a class="pager-link pager-next" href="../printables.html"><span>Next step</span><strong>Print the sheets</strong></a>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Calm Clean Quote Kit</title>
  <meta name="description" content="${escapeHtml(summary)}">
  <link rel="stylesheet" href="../assets/style.css">
</head>
<body class="guide-page">
${header("../", "privacy-and-client-data.html")}
  <main id="main" class="guide-layout">
    <article class="prose guide-article">
      <p class="eyebrow">Guide ${number} of ${total} · about ${minutes} min read</p>
      <h1>${escapeHtml(title)}</h1>
      <p class="lede">${escapeHtml(summary)}</p>
${html}
      <nav class="pager" aria-label="Guide navigation">
        ${prevHtml}
        ${nextHtml}
      </nav>
    </article>
    <aside class="guide-aside" aria-label="Guide tools">
      <div class="aside-card">
        <p class="eyebrow">On this page</p>
        <h2>In this guide</h2>
        <ul class="toc-list">
            ${tocHtml}
        </ul>
      </div>
      <div class="aside-card aside-print">
        <p class="eyebrow">Use it on paper</p>
        <h2>Printables</h2>
        <ul class="aside-links">
            ${printableHtml}
        </ul>
        <button type="button" class="button button-small" data-print>Print this guide</button>
      </div>
    </aside>
  </main>
${footer("../")}
  <script src="../assets/site.js" defer></script>
</body>
</html>
`;
}

function licensePage(licenseText) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>MIT License | Calm Clean Quote Kit</title>
  <meta name="description" content="MIT License for the Calm Clean Quote Kit, copyright 2026 Asdale Dynamics, LLC.">
  <link rel="stylesheet" href="assets/style.css">
</head>
<body>
${header("", "guide/privacy-and-client-data.html")}
  <main id="main" class="page-shell narrow">
    <p class="eyebrow">License</p>
    <h1>MIT License</h1>
    <p class="lede">This project is open source. You may use, copy, adapt, and share it, including commercially, as long as the copyright notice and permission notice stay with the project.</p>
    <pre class="license-text"><code>${escapeHtml(licenseText.trimEnd())}</code></pre>
    <p><a class="button button-secondary" href="index.html">Back to the guide</a></p>
  </main>
${footer("")}
</body>
</html>
`;
}

async function build() {
  const guideDir = path.join(ROOT, "site", "guide");
  await mkdir(guideDir, { recursive: true });

  for (const [index, guide] of GUIDES.entries()) {
    const markdown = await readFile(path.join(ROOT, "docs", guide.file), "utf8");
    const title = extractTitle(markdown);
    const body = stripLeadingTitle(markdown);
    const { html, toc } = renderMarkdown(body, { rewriteHref: rewriteGuideHref });
    const page = guidePage({
      guide,
      index,
      title,
      summary: guide.summary,
      minutes: readingTime(markdown),
      html,
      toc,
    });
    await writeFile(path.join(guideDir, `${guide.slug}.html`), page, "utf8");
  }

  const licenseText = await readFile(path.join(ROOT, "LICENSE"), "utf8");
  await writeFile(path.join(ROOT, "site", "license.html"), licensePage(licenseText), "utf8");

  const counts = [];
  for (const guide of GUIDES) {
    const markdown = await readFile(path.join(ROOT, "docs", guide.file), "utf8");
    counts.push([guide.file, countWords(markdown)]);
  }

  console.log(`Built ${GUIDES.length} guide pages and license page into site/.`);
  for (const [file, count] of counts) {
    console.log(`  ${file}: ${count} words`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  build().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
