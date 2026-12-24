import test from "node:test";
import assert from "node:assert/strict";
import {
  blockKey,
  breadcrumbs,
  displayRange,
  editRange,
  escapeHtml,
  expandedView,
  extractBacklinkBlocks,
  isCaseMiss,
  isDuplicateMatch,
  listContext,
  matchForms,
  offsetToLine,
  plainBreadcrumbText,
  reindent,
  snippetText,
  subtreeEnd,
} from "../src/core/block-range.js";

test("listContext, subtreeEnd, displayRange, expandedView, and breadcrumbs handle nested lists & headings", () => {
  const content = [
    "# Top Heading",
    "- parent item",
    "\t- child item with [[DeepMind]]",
    "\t\t- grandchild",
    "- sibling item",
  ].join("\n");
  const posOf = (lineIdx, col = 0) => {
    const lines = content.split("\n");
    let off = col;
    for (let i = 0; i < lineIdx; i++) off += lines[i].length + 1;
    return off;
  };
  const cache = {
    headings: [
      { level: 1, heading: "Top Heading", position: { start: { line: 0, col: 0, offset: posOf(0) }, end: { line: 0, col: 13, offset: posOf(0, 13) } } },
    ],
    listItems: [
      { parent: -1, position: { start: { line: 1, col: 0, offset: posOf(1) }, end: { line: 1, col: 13, offset: posOf(1, 13) } } },
      { parent: 1, position: { start: { line: 2, col: 1, offset: posOf(2, 1) }, end: { line: 2, col: 30, offset: posOf(2, 30) } } },
      { parent: 2, position: { start: { line: 3, col: 2, offset: posOf(3, 2) }, end: { line: 3, col: 14, offset: posOf(3, 14) } } },
      { parent: -1, position: { start: { line: 4, col: 0, offset: posOf(4) }, end: { line: 4, col: 14, offset: posOf(4, 14) } } },
    ],
  };

  const childStart = posOf(2, 0);
  const ctx = listContext(content, cache, childStart);
  assert.ok(ctx);
  assert.equal(ctx.item.position.start.line, 2);
  assert.equal(ctx.chain.length, 1);
  assert.equal(ctx.chain[0].position.start.line, 1);

  assert.equal(subtreeEnd(cache.listItems, cache.listItems[0]), posOf(3, 14));

  const range = displayRange(content, cache, childStart, posOf(2, 30), ctx, { headingSection: true });
  assert.equal(range.start, childStart);
  assert.equal(range.end, posOf(2, 30));

  const crumbs = breadcrumbs(content, cache, ctx, range, { crumbHeadings: true });
  assert.deepEqual(crumbs, [
    { line: 0, text: "Top Heading" },
    { line: 1, text: "parent item" },
  ]);

  const exp = expandedView(content, cache, childStart, 1, ctx);
  assert.ok(exp);
  assert.equal(exp.range.start, posOf(1));
  assert.equal(exp.range.end, posOf(3, 14));
  assert.equal(exp.ctx.chain.length, 0);

  const edit = editRange(content, childStart, posOf(2, 30), ctx);
  assert.equal(edit.indent, "\t");
  assert.equal(edit.text, "\t- child item with [[DeepMind]]");
});

test("blockKey, isDuplicateMatch, isCaseMiss, matchForms, reindent, snippetText, and CRLF offsetToLine", () => {
  assert.equal(offsetToLine("a\r\nb\r\nc", 6), 2);
  assert.equal(offsetToLine("a\nb\nc", 4), 2);
  assert.equal(offsetToLine("abc", null), -1);

  const ctx = { item: { position: { start: { line: 3 } } } };
  assert.equal(blockKey(10, ctx), "li:3");
  assert.equal(blockKey(10, null), "p:10");

  assert.equal(isDuplicateMatch(15, "li:3", { __bdBlockKey: "li:3", __bdRange: { start: 10, end: 20 } }, true), true);
  assert.equal(isDuplicateMatch(15, "li:4", { __bdBlockKey: "li:3", __bdRange: { start: 10, end: 20 } }, true), false);
  assert.equal(isDuplicateMatch(15, "li:4", { __bdBlockKey: "li:3", __bdRange: { start: 10, end: 20 } }, false), true);
  assert.equal(isDuplicateMatch(25, "li:4", { __bdBlockKey: "li:3", __bdRange: { start: 10, end: 20 } }, false), false);

  assert.equal(isCaseMiss("deepmind", [[0, 8]], new Set(["DeepMind"]), true), true);
  assert.equal(isCaseMiss("DeepMind", [[0, 8]], new Set(["DeepMind"]), true), false);
  assert.equal(isCaseMiss("deepmind", [[0, 8]], new Set(["DeepMind"]), false), false);

  const forms = matchForms("See [[DeepMind|DM]] and deepmind", [[4, 19], [24, 32]], ["DeepMind", "DM"]);
  assert.deepEqual([...forms].sort(), ["DM", "DeepMind"]);

  assert.equal(reindent("\t- a\r\n\t\t- b", "\t", 0), "- a\n\t- b");
  assert.equal(snippetText("- **Hello** [[World|W]] ^abc", { start: 0, end: 28 }), "Hello W");
  assert.equal(plainBreadcrumbText("**[[Note|Alias]]** ^id"), "Alias");
  assert.equal(escapeHtml("<a & b>"), "&lt;a &amp; b&gt;");
});

test("extractBacklinkBlocks groups list subtrees and attaches heading breadcrumbs", () => {
  const content = "# Sec\n- root [[X]]\n  - child [[X]]\n";
  const cache = {
    headings: [{ level: 1, heading: "Sec", position: { start: { line: 0, offset: 0 }, end: { line: 0, offset: 5 } } }],
    listItems: [
      { parent: -1, position: { start: { line: 1, col: 0, offset: 6 }, end: { line: 1, col: 12, offset: 18 } } },
      { parent: 1, position: { start: { line: 2, col: 2, offset: 21 }, end: { line: 2, col: 15, offset: 34 } } },
    ],
  };
  const blocks = extractBacklinkBlocks(content, cache, [13, 29], { crumbHeadings: true });
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].start, 6);
  assert.equal(blocks[0].end, 34);
  assert.deepEqual(blocks[0].crumbs, ["Sec"]);
});
