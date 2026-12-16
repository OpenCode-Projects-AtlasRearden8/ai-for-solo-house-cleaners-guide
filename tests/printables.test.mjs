import { test, describe } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE_DIR = path.join(ROOT, "site");

const PRINTABS = [
  "printables/room-checklist.html",
  "printables/quote-worksheet.html",
  "printables/scope-guide.html",
  "printables/payment-tracker.html",
  "printables/week-planner.html",
];

async function readFile(file) {
  const { readFile } = await import("node:fs/promises");
  return readFile(file, "utf8");
}

describe("Printable sheets", () => {
  test("each printable sheet has a print control button", async () => {
    for (const filename of PRINTABS) {
      const content = await readFile(path.join(SITE_DIR, filename));
      assert.ok(content.includes('data-print'), `${filename}: missing print control button`);
    }
  });

  test("the stylesheet defines page-breaking rules for print", async () => {
    const css = await readFile(path.join(SITE_DIR, "assets", "style.css"), "utf8");
    assert.ok(css.includes(".page-break"), "style.css missing .page-break rule");
    assert.ok(css.includes("break-before: page"), "style.css missing page-break-before rule");
    assert.ok(css.includes("@media print"), "style.css missing print media query");
  });

  test("each printable sheet has input fields (required fields)", async () => {
    for (const filename of PRINTABS) {
      const content = await readFile(path.join(SITE_DIR, filename));
      assert.ok(/<input /.test(content), `${filename}: missing input fields`);
    }
  });

  test("each printable sheet has checkboxes", async () => {
    for (const filename of PRINTABS) {
      const content = await readFile(path.join(SITE_DIR, filename));
      assert.ok(content.includes('type="checkbox"'), `${filename}: missing checkboxes`);
    }
  });

  test("quote worksheet has calculator hooks", async () => {
    const sheet = await readFile(path.join(SITE_DIR, "printables", "quote-worksheet.html"));
    assert.ok(sheet.includes('data-quote-form'), "quote worksheet missing data-quote-form");
    assert.ok(sheet.includes('src="../assets/quote.js"'), "quote worksheet missing quote.js script");
    assert.ok(sheet.includes('src="../assets/site.js"'), "quote worksheet missing site.js script");

    const siteJs = await readFile(path.join(SITE_DIR, "assets", "site.js"));
    assert.ok(siteJs.includes("setupQuoteCalculator"), "site.js missing setupQuoteCalculator function");

    const forEachOf = ["resultHours", "resultLabor", "resultDirect", "resultSubtotal", "resultBuffer", "resultQuote", "resultEffective"];
    for (const id of forEachOf) {
      assert.ok(sheet.includes(`id="${id}"`), `quote worksheet missing result element #${id}`);
    }
  });
});