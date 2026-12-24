import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import vm from "node:vm";
import { ESLint } from "eslint";
import eslintConfig from "../eslint.config.mjs";
import { STRINGS } from "../src/i18n/i18n.js";
import { checkDirectiveComments, checkLayersAndCycles, runArchLint } from "../scripts/lint-arch.mjs";

const SRC_DIR = path.resolve("src");

function readSrcFiles(dir = SRC_DIR, base = dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) readSrcFiles(abs, base, out);
    else if (ent.name.endsWith(".js")) out.push(path.relative(base, abs).replace(/\\/g, "/"));
  }
  return out.sort();
}

test("path-derived lint-arch passes cleanly on the real src/ tree", () => {
  const res = runArchLint();
  assert.equal(res.ok, true, res.errors.join("\n"));
  assert.ok(res.fileCount >= 18);
});

test("lint-arch blocks stray root files, layer leaks, cycles, syntax errors, and unreasoned suppressions", () => {
  const layerErrs = checkLayersAndCycles({
    "stray.js": "export const x = 1;\n",
    "core/bad.js": 'import { y } from "../host/h.js";\nexport const x = y;\n',
    "host/h.js": 'import { x } from "../core/bad.js";\nexport const y = x;\n',
    "core/safe.js": 'export const note = "import { bad } from \'../host/bad.js\';";\n// export { x } from "../ui/leak.js";\n',
    "core/broken.js": "export const broken = (\n",
    "main.js": "export default {};\n",
  });
  assert.ok(layerErrs.some((e) => e.includes("Unlayered path: src/stray.js")));
  assert.ok(layerErrs.some((e) => e.includes("Layer violation: src/core/bad.js")));
  assert.ok(layerErrs.some((e) => e.includes("Circular dependency")));
  assert.ok(!layerErrs.some((e) => e.includes("core/safe.js")));
  assert.ok(layerErrs.some((e) => e.includes("Syntax parse error in src/core/broken.js")));

  const dirErrs = checkDirectiveComments({
    "core/bad.js": "// eslint-disable-next-line no-undef\n// @ts-ignore\n// @ts-expect-error\nexport const a = 1;\n",
    "core/good.js": "// eslint-disable-next-line no-undef -- ambient\n// @ts-expect-error -- stub\nexport const b = 1;\n",
  });
  assert.equal(dirErrs.length, 3, dirErrs.join("; "));
});

test("ESLint blocks undocumented Obsidian internals and unsafe DOM/newline patterns outside the adapter", async () => {
  const eslint = new ESLint();
  const [bad] = await eslint.lintText(
    [
      "export function bad(fd, dom, c, el, s) {",
      "  const a = fd.selfEl;",
      "  const b = fd?.selfEl;",
      "  const ch = dom.vChildren._children;",
      "  const q = c.backlinkQueue;",
      '  el.innerHTML = "x";',
      '  const lines = s.split("\\n");',
      "  return [a, b, ch, q, lines];",
      "}",
    ].join("\n"),
    { filePath: path.resolve("src/ui/sort-sections.js") },
  );
  const rules = bad.messages.filter((m) => m.ruleId === "no-restricted-syntax");
  assert.ok(rules.length >= 6, `Expected >=6 no-restricted-syntax errors, got ${rules.length}: ${JSON.stringify(bad.messages)}`);

  const [good] = await eslint.lintText(
    [
      "export function ok(fd, dom) {",
      "  return [fd.selfEl, dom.vChildren._children];",
      "}",
    ].join("\n"),
    { filePath: path.resolve("src/host/obsidian-backlinks-adapter.js") },
  );
  assert.equal(good.errorCount, 0, JSON.stringify(good.messages));
});

test("STRINGS.zh and STRINGS.en have identical keys and zero unused i18n keys", () => {
  const zhKeys = new Set(Object.keys(STRINGS.zh));
  const enKeys = new Set(Object.keys(STRINGS.en));
  assert.deepEqual([...zhKeys].filter((k) => !enKeys.has(k)), []);
  assert.deepEqual([...enKeys].filter((k) => !zhKeys.has(k)), []);

  const corpus = readSrcFiles()
    .filter((f) => !f.startsWith("i18n/"))
    .map((f) => fs.readFileSync(path.join(SRC_DIR, f), "utf8"))
    .join("\n");
  // stack* keys are passed dynamically through addStackMenu's text(key) helper
  const dynamic = new Set([
    "stackClose", "stackCloseOthers", "stackCloseAll",
    "stackCollapse", "stackCollapseOthers", "stackCollapseAll",
    "stackExpand", "stackExpandAll", "stackOpenInMain",
  ]);
  const unused = [...zhKeys].filter((k) => !dynamic.has(k) && !corpus.includes(`"${k}"`));
  assert.deepEqual(unused, []);
});

test("manifest.json, package.json, and versions.json stay version-synced", () => {
  const manifest = JSON.parse(fs.readFileSync(path.resolve("manifest.json"), "utf8"));
  const pkg = JSON.parse(fs.readFileSync(path.resolve("package.json"), "utf8"));
  const versions = JSON.parse(fs.readFileSync(path.resolve("versions.json"), "utf8"));
  assert.equal(manifest.version, pkg.version);
  assert.equal(versions[manifest.version], manifest.minAppVersion);
});

test("eslint L0 no-restricted-globals uses path globs for src/core and src/i18n", () => {
  const l0RuleBlock = eslintConfig.find((entry) => entry.rules?.["no-restricted-globals"]);
  assert.ok(l0RuleBlock);
  assert.deepEqual([...l0RuleBlock.files].sort(), ["src/core/**/*.js", "src/i18n/**/*.js"]);
});

test("built main.js loads cleanly in CJS and exposes openStackedFile contract", () => {
  const mainPath = path.resolve("main.js");
  assert.ok(fs.existsSync(mainPath), "main.js must exist");
  const req = createRequire(import.meta.url);
  const obsidianStub = req(path.resolve("test/helpers/obsidian-stub.mjs"));
  const code = fs.readFileSync(mainPath, "utf8");
  const mod = { exports: {} };
  const fakeRequire = (id) => (id === "obsidian" ? obsidianStub : req(id));
  vm.runInThisContext(`(function(require, module, exports){${code}\n})`, { filename: mainPath })(
    fakeRequire,
    mod,
    mod.exports,
  );
  const PluginClass = mod.exports;
  assert.equal(typeof PluginClass, "function");
  assert.equal(typeof PluginClass.prototype.openStackedFile, "function");
  assert.equal(typeof PluginClass.prototype.openStackedLink, "function");
});
