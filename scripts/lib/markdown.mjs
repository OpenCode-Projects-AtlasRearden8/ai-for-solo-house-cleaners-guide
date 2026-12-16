export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&[a-z0-9#]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function extractTitle(markdown) {
  const match = markdown.match(/^#\s+(.+?)\s*$/m);
  if (!match) return "Untitled guide";
  return match[1].replace(/[*`]/g, "").trim();
}

export function stripLeadingTitle(markdown) {
  return markdown.replace(/^#\s+.*(?:\r?\n)+/, "");
}

function plainText(html) {
  return html.replace(/<[^>]+>/g, "").trim();
}

function safeHref(href) {
  const scheme = href.match(/^[a-z][a-z0-9+.-]*:/i);
  if (scheme && !/^(https?|mailto):$/i.test(scheme[0])) return "#";
  return href;
}

function renderInline(text, rewriteHref) {
  const codeSpans = [];
  let value = escapeHtml(text);

  value = value.replace(/`([^`]+)`/g, (_, code) => {
    const index = codeSpans.push(`<code>${code}</code>`) - 1;
    return `\u0000C${index}\u0000`;
  });

  value = value.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const rewritten = safeHref(rewriteHref(href));
    return `<a href="${rewritten}">${label}</a>`;
  });

  value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  value = value.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  value = value.replace(/\u0000C(\d+)\u0000/g, (_, index) => codeSpans[Number(index)]);

  return value;
}

function isTableStart(lines, index) {
  if (!lines[index].trim().startsWith("|")) return false;
  const next = (lines[index + 1] || "").trim();
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(next);
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isBlockStart(lines, index) {
  const line = lines[index];
  const trimmed = line.trim();
  if (!trimmed) return true;
  if (/^#{1,4}\s+/.test(trimmed)) return true;
  if (trimmed.startsWith("```")) return true;
  if (trimmed.startsWith(">")) return true;
  if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) return true;
  if (/^\s*[-*]\s+/.test(line)) return true;
  if (/^\s*\d+\.\s+/.test(line)) return true;
  if (isTableStart(lines, index)) return true;
  return false;
}

export function renderMarkdown(markdown, options = {}) {
  const rewriteHref = options.rewriteHref || ((href) => href);
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const html = [];
  const toc = [];
  const usedIds = new Map();

  const uniqueId = (text) => {
    const base = slugify(text) || "section";
    const seen = usedIds.get(base) || 0;
    usedIds.set(base, seen + 1);
    return seen === 0 ? base : `${base}-${seen + 1}`;
  };

  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim().replace(/[^a-z0-9-]/gi, "");
      i += 1;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const className = lang ? ` class="language-${lang}"` : "";
      html.push(`<pre${className}><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = line.match(/^(#{1,4})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      const rawText = heading[2].trim();
      const id = uniqueId(rawText.replace(/[`*]/g, ""));
      const textHtml = renderInline(rawText, rewriteHref);
      html.push(`<h${level} id="${id}">${textHtml}</h${level}>`);
      if (level === 2) toc.push({ id, text: plainText(textHtml) });
      i += 1;
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      html.push("<hr>");
      i += 1;
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      html.push(`<blockquote><p>${renderInline(quoteLines.join(" "), rewriteHref)}</p></blockquote>`);
      continue;
    }

    if (isTableStart(lines, i)) {
      const headers = splitTableRow(lines[i]);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const headHtml = headers
        .map((cell) => `<th scope="col">${renderInline(cell, rewriteHref)}</th>`)
        .join("");
      const bodyHtml = rows
        .map((row) => {
          const cells = headers
            .map((_, index) => `<td>${renderInline(row[index] || "", rewriteHref)}</td>`)
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
      html.push(
        `<div class="table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`
      );
      continue;
    }

    const unordered = line.match(/^\s*[-*]\s+(.*)$/);
    const ordered = line.match(/^\s*\d+\.\s+(.*)$/);
    if (unordered || ordered) {
      const items = [];
      const matcher = unordered ? /^\s*[-*]\s+(.*)$/ : /^\s*\d+\.\s+(.*)$/;
      while (i < lines.length) {
        const itemMatch = lines[i].match(matcher);
        if (!itemMatch) break;
        let content = itemMatch[1];
        i += 1;
        while (
          i < lines.length &&
          lines[i].trim() &&
          /^\s{2,}\S/.test(lines[i]) &&
          !/^\s*([-*]|\d+\.)\s+/.test(lines[i])
        ) {
          content += ` ${lines[i].trim()}`;
          i += 1;
        }
        items.push(`<li>${renderInline(content, rewriteHref)}</li>`);
      }
      const tag = unordered ? "ul" : "ol";
      html.push(`<${tag}>${items.join("")}</${tag}>`);
      continue;
    }

    const paragraphLines = [];
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines, i)) {
      paragraphLines.push(lines[i].trim());
      i += 1;
    }
    if (paragraphLines.length > 0) {
      html.push(`<p>${renderInline(paragraphLines.join(" "), rewriteHref)}</p>`);
    } else {
      i += 1;
    }
  }

  return { html: html.join("\n"), toc };
}
