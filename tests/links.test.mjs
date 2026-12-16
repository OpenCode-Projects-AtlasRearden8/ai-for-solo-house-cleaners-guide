import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = path.join(ROOT, "site");

function extractMarkdownLinks(content) {
  const links = [];
  const regex = /\[([^\]]+)\]\(([^)]+)\)/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    links.push({ text: match[1], href: match[2] });
  }
  return links;
}

function extractHtmlLinks(content) {
  const links = [];
  const regex = /href=["']([^"']+)["']/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    links.push(match[1]);
  }
  return links;
}

function extractHtmlAnchors(content) {
  const anchors = [];
  const regex = /id=["']([^"']+)["']/g;
  let match;
  while ((match = regex.exec(content)) !== null) {
    anchors.push(match[1]);
  }
  return anchors;
}

function resolvePath(baseDir, href) {
  // baseDir is a FILE path; resolve relative to its directory
  const baseDirFile = baseDir;
  const baseDirDir = path.dirname(baseDirFile);
  // Handle external links
  if (/^(https?:|mailto:|#)/i.test(href)) {
    return null;
  }
  // Handle hash-only links
  if (href.startsWith("#")) {
    return { type: "anchor", anchor: href.slice(1) };
  }
  // Handle relative paths
  const hashIndex = href.indexOf("#");
  const filePart = hashIndex === -1 ? href : href.slice(0, hashIndex);
  const anchor = hashIndex === -1 ? null : href.slice(hashIndex + 1);

  // Resolve relative to baseDir's directory
  const resolved = path.resolve(path.join(baseDirDir, filePart));
  // Check if it's under ROOT
  if (!resolved.startsWith(ROOT + path.sep) && resolved !== ROOT) {
    return null;
  }
  return { type: "file", path: resolved, anchor };
}

async function fileExists(p) {
  try {
    await readFile(p);
    return true;
  } catch {
    return false;
  }
}

describe("Link resolution", () => {
  test("all local Markdown links in docs/ resolve to real files", async () => {
    const docsDir = path.join(ROOT, "docs");
    const markdownFiles = [
      "README.md",
      "01-quotes-and-scope.md",
      "02-reminders-and-payments.md",
      "03-supplies-and-routes.md",
      "04-privacy-and-client-data.md",
      "05-printable-tools.md",
    ];

    for (const file of markdownFiles) {
      const content = await readFile(path.join(docsDir, file), "utf8");
      const links = extractMarkdownLinks(content);
      for (const link of links) {
        const resolved = resolvePath(path.join(docsDir, file), link.href);
        if (!resolved) continue; // external or hash-only
        if (resolved.type === "file") {
          const exists = await fileExists(resolved.path);
          assert.ok(exists, `${file}: link "${link.href}" -> ${resolved.path} does not exist`);
        }
      }
    }
  });

  test("all local HTML links in site/ resolve to real files", async () => {
    const htmlFiles = [
      "index.html",
      "printables.html",
      "license.html",
      "printables/room-checklist.html",
      "printables/quote-worksheet.html",
      "printables/scope-guide.html",
      "printables/payment-tracker.html",
      "printables/week-planner.html",
      "guide/quotes-and-scope.html",
      "guide/reminders-and-payments.html",
      "guide/supplies-and-routes.html",
      "guide/privacy-and-client-data.html",
      "guide/printable-tools.html",
    ];

    for (const file of htmlFiles) {
      const content = await readFile(path.join(SITE_DIR, file), "utf8");
      const links = extractHtmlLinks(content);
      for (const href of links) {
        const resolved = resolvePath(path.join(SITE_DIR, file), href);
        if (!resolved) continue; // external or hash-only
        if (resolved.type === "file") {
          const exists = await fileExists(resolved.path);
          assert.ok(exists, `${file}: link "${href}" -> ${resolved.path} does not exist`);
        }
      }
    }
  });

  test("all page anchors in HTML files exist", async () => {
    const htmlFiles = [
      "index.html",
      "printables.html",
      "license.html",
      "printables/room-checklist.html",
      "printables/quote-worksheet.html",
      "printables/scope-guide.html",
      "printables/payment-tracker.html",
      "printables/week-planner.html",
      "guide/quotes-and-scope.html",
      "guide/reminders-and-payments.html",
      "guide/supplies-and-routes.html",
      "guide/privacy-and-client-data.html",
      "guide/printable-tools.html",
    ];

    const anchorCache = new Map();
    for (const file of htmlFiles) {
      const content = await readFile(path.join(SITE_DIR, file), "utf8");
      const anchors = extractHtmlAnchors(content);
      anchorCache.set(file, new Set(anchors));
    }

    for (const file of htmlFiles) {
      const content = await readFile(path.join(SITE_DIR, file), "utf8");
      const links = extractHtmlLinks(content);
      for (const href of links) {
        if (href.startsWith("#")) {
          const anchor = href.slice(1);
          const targetFile = file;
          const anchors = anchorCache.get(targetFile) || new Set();
          assert.ok(anchors.has(anchor), `${file}: anchor "#${anchor}" not found in ${targetFile}`);
        } else {
          const hashIndex = href.indexOf("#");
          if (hashIndex !== -1) {
            const filePart = href.slice(0, hashIndex);
            const anchor = href.slice(hashIndex + 1);
            const resolved = resolvePath(path.join(SITE_DIR, file), filePart);
            if (resolved && resolved.type === "file") {
              const targetFile = path.relative(SITE_DIR, resolved.path);
              const anchors = anchorCache.get(targetFile);
              if (anchors) {
                assert.ok(anchors.has(anchor), `${file}: anchor "#${anchor}" not found in ${targetFile}`);
              }
            }
          }
        }
      }
    }
  });
});