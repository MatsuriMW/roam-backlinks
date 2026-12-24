import test from "node:test";
import assert from "node:assert/strict";
import { computePairWrap } from "../src/core/pairs.js";
import { rankWords, setWordDict, wordPairs, wordsOf } from "../src/core/word-stats.js";
import {
  buildClusters,
  computeSectionPlan,
  cooccurStrength,
  extractJournalDateInput,
  isClusterActive,
  keyLabel,
  relationScore,
} from "../src/core/cooccur.js";
import { initI18n } from "../src/i18n/i18n.js";

test("computePairWrap wraps selections and upgrades [x]/[【x】] to [[x]]", () => {
  const snap1 = { value: "hello world", s: 6, e: 11, back: false };
  const r1 = computePairWrap(snap1, "hello [");
  assert.deepEqual(r1, { from: 6, to: 7, insert: "[world]", selStart: 7, selEnd: 12, backward: false });

  const snap2 = { value: "hello [world]", s: 7, e: 12, back: false };
  const r2 = computePairWrap(snap2, "hello [[]");
  assert.deepEqual(r2, { from: 6, to: 9, insert: "[[world]]", selStart: 8, selEnd: 13, backward: false });

  const snapZh = { value: "看【术语】啊", s: 2, e: 4, back: true };
  const rZh = computePairWrap(snapZh, "看【【】啊");
  assert.deepEqual(rZh, { from: 1, to: 4, insert: "[[术语]]", selStart: 3, selEnd: 5, backward: true });

  assert.equal(computePairWrap({ value: "abc", s: 1, e: 1, back: false }, "a[bc"), null);
  assert.equal(computePairWrap(snap1, "hello x"), null);
});

test("wordsOf, wordPairs, and rankWords tokenize CJK/EN with custom dictionary and strip noise", () => {
  setWordDict(["强化学习", "思维链"]);
  const tokens = wordsOf("[[DeepMind]] #tag https://example.com 强化学习 与 思维链 scaling laws `code` key:: val");
  assert.ok(tokens.includes("强化学习"));
  assert.ok(tokens.includes("思维链"));
  assert.ok(tokens.includes("scaling"));
  assert.ok(!tokens.includes("deepmind"));
  assert.ok(!tokens.includes("code"));
  assert.ok(!tokens.includes("tag"));

  const docs = [
    new Set(["强化学习", "思维链", "arxiv"]),
    new Set(["强化学习", "思维链", "训练"]),
    new Set(["强化学习", "推理"]),
    new Set(["缩放定律", "训练"]),
    new Set(["缩放定律", "训练"]),
  ];
  const ranked = rankWords(docs, null);
  assert.equal(ranked[0].w, "强化学习");
  const pairs = wordPairs(docs, ranked.map((r) => r.w), 5);
  assert.ok(pairs.some((p) => (p.a === "强化学习" && p.b === "思维链") || (p.a === "思维链" && p.b === "强化学习")));
});

test("computeSectionPlan, relationScore, cooccurStrength, and buildClusters behave accurately", () => {
  initI18n({ lang: "zh", isMacOS: true });
  const rel = relationScore({ mentionCount: 2, mutual: true, fmKeys: ["sons"] });
  assert.equal(rel.score, 1502);
  assert.deepEqual(rel.why, ["互链", "属性·sons", "提到 2 次"]);

  assert.equal(extractJournalDateInput("日记/2026_08_09.md", "2026_08_09", { folder: "日记", format: "YYYY_MM_DD" }), "2026_08_09");
  assert.equal(extractJournalDateInput("其他/2026_08_09.md", "2026_08_09", { folder: "日记", format: "YYYY_MM_DD" }), null);
  assert.equal(extractJournalDateInput("日记/2026/08/09.md", "09", { folder: "日记", format: "YYYY/MM/DD" }), "2026/08/09");

  const entries = [
    { fd: "p1", date: null, why: ["互链"] },
    { fd: "j_recent", date: { y: 2026, mo: 12, key: 20261201 } },
    { fd: "j_old1", date: { y: 2024, mo: 5, key: 20240501 } },
    { fd: "j_old2", date: { y: 2024, mo: 5, key: 20240502 } },
  ];
  const closed = computeSectionPlan(entries, { recentMonths: 12, nowYear: 2026, nowMonth: 11, yearOpen: new Set() });
  assert.equal(closed[0].heads[0].text, "页面 · 1");
  assert.equal(closed[1].heads[0].text, "日记 · 3");
  assert.equal(closed[2].fold, true);
  assert.equal(closed[3].hidden, true);

  const opened = computeSectionPlan(entries, { recentMonths: 12, nowYear: 2026, nowMonth: 11, yearOpen: new Set([2024]) });
  assert.equal(opened[2].fold, false);
  assert.equal(opened[3].hidden, false);
  assert.ok(opened[2].heads.some((h) => h.cls === "bd-head-month" && h.text === "5 月"));

  assert.ok(cooccurStrength(2, 3, 100) > cooccurStrength(2, 50, 100));
  assert.equal(keyLabel("f:dir/Page.md"), "Page");
  assert.equal(keyLabel("t:#ai"), "#ai");

  const counts = new Map([["f:A.md", { label: "A", count: 2 }], ["f:B.md", { label: "B", count: 1 }]]);
  const items = [
    { m: 1, pages: new Map([["f:A.md", "A"]]) },
    { m: 2, pages: new Map([["f:C.md", "C"]]) },
  ];
  const { top, topSet, groups, other } = buildClusters(counts, items, (_k, c) => c, 1);
  assert.equal(top.length, 1);
  assert.equal(groups.get("f:A.md").length, 1);
  assert.equal(other.length, 1);
  assert.equal(isClusterActive({ include: new Set(["f:A.md"]), exclude: new Set() }, "f:A.md", topSet), true);
  assert.equal(isClusterActive({ include: new Set(), exclude: new Set(["f:A.md"]) }, "__other", topSet), true);
});
