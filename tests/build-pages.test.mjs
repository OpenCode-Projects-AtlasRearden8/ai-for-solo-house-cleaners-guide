import { test, describe } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readFile } from "node:fs/promises";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = path.join(ROOT, "site");

const GUIDE_SLUGS = [
  "quotes-and-scope",
  "reminders-and-payments",
  "supplies-and-routes",
  "privacy-and-client-data",
  "printable-tools",
];

function extractHtmlH2Ids(html) {
  const ids = [];
  const re = /<h2 id="([^"]+)"/g;
  let m;
  while ((m = re.exec(html)) !== null) ids.push(m[1]);
  return ids;
}

describe("Generated guide pages", () => {
  test("five guide pages exist in site/guide/", async () => {
    for (const slug of GUIDE_SLUGS) {
      const file = path.join(SITE_DIR, "guide", `${slug}.html`);
      assert.ok(file, `missing guide page for ${slug}`);
      const content = await readFile(file, "utf8");
      assert.match(content, /<!doctype html>/, `${slug}: not HTML`);
    }
  });

  test("each guide page has a table of contents", async () => {
    for (const slug of GUIDE_SLUGS) {
      const content = await readFile(path.join(SITE_DIR, "guide", `${slug}.html`), "utf8");
      assert.ok(content.includes("In this guide"), `${slug}: missing TOC heading`);
      assert.ok(content.includes('class="toc-list"'), `${slug}: missing toc-list`);
    }
  });

  test("each guide page TOC lists its h2 sections", async () => {
    for (const slug of GUIDE_SLUGS) {
      const content = await readFile(path.join(SITE_DIR, "guide", `${slug}.html`), "utf8");
      const ids = extractHtmlH2Ids(content);
      assert.ok(ids.length > 0, `${slug}: no h2 ids`);
      for (const id of ids) {
        assert.ok(content.includes(`href="#${id}"`), `${slug}: TOC link missing for #${id}`);
      }
    }
  });

  test("guide pages load only local assets", async () => {
    for (const slug of GUIDE_SLUGS) {
      const content = await readFile(path.join(SITE_DIR, "guide", `${slug}.html`), "utf8");
      const srcs = [...content.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
      const hrefs = [...content.matchAll(/href="([^"]+)"/g)].map(m => m[1]);
      for (const s of srcs) {
        assert.ok(!/^(https?:|mailto:)/i.test(s), `${slug}: non-local src ${s}`);
      }
      for (const h of hrefs) {
        if (/^(https?:|mailto:)/i.test(h)) continue;
        assert.ok(!/^(https?:|mailto:)/i.test(h), `${slug}: non-local href ${h}`);
      }
    }
  });

  test("license page is generated and contains MIT text", async () => {
    const content = await readFile(path.join(SITE_DIR, "license.html"), "utf8");
    assert.match(content, /MIT License/);
    assert.match(content, /Copyright \(c\) 2026 Asdale Dynamics, LLC/);
  });
});