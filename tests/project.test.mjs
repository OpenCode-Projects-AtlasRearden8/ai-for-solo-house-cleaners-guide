import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

describe("Project metadata and guides", () => {
  test("idea.md has required problem, audience, alternative, and verdict lines", async () => {
    const content = await readFile(path.join(ROOT, "idea.md"), "utf8");
    const lines = content.trim().split("\n");
    assert.ok(lines.some(l => l.startsWith("Problem:")), "Missing Problem line");
    assert.ok(lines.some(l => l.startsWith("Who:")), "Missing Who line");
    assert.ok(lines.some(l => l.startsWith("Today:") || l.startsWith("Alternatives:")), "Missing Today/Alternatives line");
    assert.ok(lines.some(l => l.startsWith("Alternatives:") || l.startsWith("Why this wins:")), "Missing Alternatives/Why this wins line");
    assert.ok(lines.some(l => l.startsWith("Why this wins:") || l.startsWith("VERDICT:")), "Missing Why this wins/VERDICT line");
    assert.ok(lines.some(l => l.startsWith("VERDICT:")), "Missing VERDICT line");
    assert.match(lines.find(l => l.startsWith("VERDICT:")), /BUILD/i, "VERDICT should say BUILD");
  });

  test("LICENSE is MIT with exact copyright line", async () => {
    const content = await readFile(path.join(ROOT, "LICENSE"), "utf8");
    assert.match(content, /^MIT License/m, "Should start with MIT License");
    assert.match(content, /^Copyright \(c\) 2026 Asdale Dynamics, LLC$/m, "Missing exact copyright line");
    assert.match(content, /Permission is hereby granted/, "Missing permission grant");
    assert.match(content, /THE SOFTWARE IS PROVIDED "AS IS"/, "Missing warranty disclaimer");
  });

  test("README credits Asdale Dynamics, LLC", async () => {
    const content = await readFile(path.join(ROOT, "README.md"), "utf8");
    assert.match(content, /Asdale Dynamics, LLC/, "README should credit Asdale Dynamics, LLC");
  });

  test("five guides total more than 3000 prose words", async () => {
    const guides = [
      "docs/01-quotes-and-scope.md",
      "docs/02-reminders-and-payments.md",
      "docs/03-supplies-and-routes.md",
      "docs/04-privacy-and-client-data.md",
      "docs/05-printable-tools.md",
    ];
    let totalWords = 0;
    for (const guide of guides) {
      const content = await readFile(path.join(ROOT, guide), "utf8");
      const prose = content
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[#>*`|_-]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      const words = prose.split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
      totalWords += words;
    }
    assert.ok(totalWords > 3000, `Total prose words: ${totalWords}, expected > 3000`);
  });

  test("guides contain no filler markers", async () => {
    const guides = [
      "docs/01-quotes-and-scope.md",
      "docs/02-reminders-and-payments.md",
      "docs/03-supplies-and-routes.md",
      "docs/04-privacy-and-client-data.md",
      "docs/05-printable-tools.md",
    ];
    const fillerMarkers = ["TODO", "FIXME", "XXX", "TBD", "placeholder", "lorem ipsum"];
    for (const guide of guides) {
      const content = await readFile(path.join(ROOT, guide), "utf8");
      for (const marker of fillerMarkers) {
        assert.ok(!new RegExp(marker, "i").test(content), `${guide} contains filler marker: ${marker}`);
      }
    }
  });
});