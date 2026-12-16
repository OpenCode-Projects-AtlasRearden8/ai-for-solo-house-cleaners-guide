import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { renderMarkdown, escapeHtml, slugify, extractTitle, stripLeadingTitle } from "../scripts/lib/markdown.mjs";

describe("Markdown renderer", () => {
  test("escapeHtml escapes special characters", () => {
    assert.equal(escapeHtml("<script>"), "&lt;script&gt;");
    assert.equal(escapeHtml('a"b'), "a&quot;b");
    assert.equal(escapeHtml("a&b"), "a&amp;b");
    assert.equal(escapeHtml("a>b"), "a&gt;b");
  });

  test("slugify normalizes text to kebab-case", () => {
    assert.equal(slugify("Hello World"), "hello-world");
    assert.equal(slugify("Quotes & Scope"), "quotes-scope");
    assert.equal(slugify("  Multiple   Spaces  "), "multiple-spaces");
    assert.equal(slugify("UPPERCASE"), "uppercase");
  });

  test("extractTitle pulls first H1", () => {
    const md = "# Main Title\n\nSome text\n## Subtitle";
    assert.equal(extractTitle(md), "Main Title");
    assert.equal(extractTitle("No title here"), "Untitled guide");
  });

  test("stripLeadingTitle removes first H1", () => {
    const md = "# Main Title\n\nSome text\n## Subtitle";
    const stripped = stripLeadingTitle(md);
    assert.ok(!stripped.startsWith("# Main Title"));
    assert.ok(stripped.includes("Some text"));
    assert.ok(stripped.includes("## Subtitle"));
  });

  test("renders headings H1-H4 with IDs and TOC entries for H2", () => {
    const { html, toc } = renderMarkdown("# H1\n## H2\n### H3\n#### H4");
    assert.match(html, /<h1 id="h1">H1<\/h1>/);
    assert.match(html, /<h2 id="h2">H2<\/h2>/);
    assert.match(html, /<h3 id="h3">H3<\/h3>/);
    assert.match(html, /<h4 id="h4">H4<\/h4>/);
    assert.deepEqual(toc, [{ id: "h2", text: "H2" }]);
  });

  test("renders code fences with language class", () => {
    const md = "```js\nconsole.log('hi');\n```";
    const { html } = renderMarkdown(md);
    assert.match(html, /<pre class="language-js">/);
    assert.match(html, /console\.log\('hi'\);/);
  });

  test("renders inline code", () => {
    const { html } = renderMarkdown("Use `code` here.");
    assert.match(html, /<code>code<\/code>/);
  });

  test("renders bold and italic", () => {
    const { html } = renderMarkdown("**bold** and *italic*");
    assert.match(html, /<strong>bold<\/strong>/);
    assert.match(html, /<em>italic<\/em>/);
  });

  test("renders links and rewrites hrefs", () => {
    const { html } = renderMarkdown("[link](http://example.com)");
    assert.match(html, /<a href="http:\/\/example\.com">link<\/a>/);
  });

  test("unsafe link schemes are blocked", () => {
    const rewrite = (href) => href;
    const { html } = renderMarkdown("[link](javascript:alert(1))", { rewriteHref: rewrite });
    assert.match(html, /href="#"/);
  });

  test("renders blockquotes", () => {
    const md = "> quoted text\n> second line";
    const { html } = renderMarkdown(md);
    assert.match(html, /<blockquote><p>quoted text second line<\/p><\/blockquote>/);
  });

  test("renders horizontal rules", () => {
    const { html } = renderMarkdown("---\n***\n___");
    assert.equal(html.split("<hr>").length - 1, 3);
  });

  test("renders tables with headers and body", () => {
    const md = "| A | B |\n|---|---|\n| 1 | 2 |";
    const { html } = renderMarkdown(md);
    assert.match(html, /<table>/);
    assert.match(html, /<th scope="col">A<\/th>/);
    assert.match(html, /<th scope="col">B<\/th>/);
    assert.match(html, /<td>1<\/td>/);
    assert.match(html, /<td>2<\/td>/);
  });

  test("renders unordered lists", () => {
    const { html } = renderMarkdown("- item 1\n- item 2");
    assert.match(html, /<ul>/);
    assert.match(html, /<li>item 1<\/li>/);
    assert.match(html, /<li>item 2<\/li>/);
  });

  test("renders ordered lists", () => {
    const { html } = renderMarkdown("1. first\n2. second");
    assert.match(html, /<ol>/);
    assert.match(html, /<li>first<\/li>/);
    assert.match(html, /<li>second<\/li>/);
  });

  test("renders paragraphs", () => {
    const { html } = renderMarkdown("First paragraph.\n\nSecond paragraph.");
    assert.equal(html, "<p>First paragraph.</p>\n<p>Second paragraph.</p>");
  });

  test("handles duplicate heading IDs uniquely", () => {
    const { html, toc } = renderMarkdown("## Same\n## Same");
    assert.match(html, /id="same"/);
    assert.match(html, /id="same-2"/);
    assert.equal(toc.length, 2);
    assert.equal(toc[1].id, "same-2");
  });

  test("multi-line list items are joined", () => {
    const md = "- item one\n  continued\n- item two";
    const { html } = renderMarkdown(md);
    assert.match(html, /item one continued/);
    assert.match(html, /<li>item two<\/li>/);
  });
});