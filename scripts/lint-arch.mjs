import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as espree from "espree";

const DEFAULT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_FILE_LINES = 520;

const NODE_BUILTINS = new Set([
  "assert", "buffer", "child_process", "crypto", "events", "fs", "http", "https",
  "net", "os", "path", "process", "stream", "timers", "url", "util", "vm", "zlib",
  "electron",
]);

export function layerOfRel(rel) {
  const norm = rel.replace(/\\/g, "/");
  if (norm === "main.js") return 3;
  if (norm.startsWith("core/") || norm.startsWith("i18n/")) return 0;
  if (norm.startsWith("host/")) return 1;
  if (norm.startsWith("ui/")) return 2;
  return null;
}

function walkJsFiles(dir, baseDir = dir, out = {}) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJsFiles(abs, baseDir, out);
    else if (ent.name.endsWith(".js")) {
      out[path.relative(baseDir, abs).replace(/\\/g, "/")] = fs.readFileSync(abs, "utf8");
    }
  }
  return out;
}

function parseModule(rel, code) {
  try {
    const ast = espree.parse(String(code || ""), {
      ecmaVersion: "latest",
      sourceType: "module",
      comment: true,
      loc: true,
    });
    return { ast, error: null };
  } catch (e) {
    const line = e?.lineNumber ?? e?.loc?.line ?? 1;
    return { ast: null, error: `Syntax parse error in src/${rel}:${line}: ${e?.message || e}` };
  }
}

function collectImportSpecsFromAst(ast) {
  const specs = [];
  const seen = new WeakSet();
  const visit = (node) => {
    if (!node || typeof node !== "object" || seen.has(node)) return;
    seen.add(node);
    if (Array.isArray(node)) {
      for (const item of node) visit(item);
      return;
    }
    if (typeof node.type !== "string") return;
    if (
      (node.type === "ImportDeclaration"
        || node.type === "ExportNamedDeclaration"
        || node.type === "ExportAllDeclaration")
      && node.source?.type === "Literal"
      && typeof node.source.value === "string"
    ) {
      specs.push(node.source.value);
    } else if (
      node.type === "ImportExpression"
      && node.source?.type === "Literal"
      && typeof node.source.value === "string"
    ) {
      specs.push(node.source.value);
    }
    for (const [k, v] of Object.entries(node)) {
      if (k === "loc" || k === "range" || k === "comments" || k === "tokens") continue;
      if (v && typeof v === "object") visit(v);
    }
  };
  visit(ast);
  return specs;
}

export function checkDirectiveComments(filesByRel, parsedMap = null) {
  const errors = [];
  for (const [rel, code] of Object.entries(filesByRel)) {
    const parsed = parsedMap?.get(rel) || parseModule(rel, code);
    if (parsed.error) {
      if (!parsedMap) errors.push(parsed.error);
      continue;
    }
    for (const c of parsed.ast.comments || []) {
      const text = String(c.value || "").trim();
      const line = c.loc?.start?.line ?? 1;
      if (/^eslint-disable(?:-next-line|-line)?(?=$|\s)/i.test(text)) {
        if (!/\s--\s*\S/.test(text)) {
          errors.push(`Undescribed eslint directive in src/${rel}:${line}: append " -- <reason>" explaining why the suppression is necessary`);
        }
        continue;
      }
      if (/^@ts-ignore(?=$|\s|:)/i.test(text)) {
        errors.push(`Forbidden @ts-ignore in src/${rel}:${line}: fix the type or use "@ts-expect-error -- <reason>"`);
        continue;
      }
      if (/^@ts-expect-error(?=$|\s|:)/i.test(text) && !/\s--\s*\S/.test(text)) {
        errors.push(`Undescribed @ts-expect-error in src/${rel}:${line}: append " -- <reason>" explaining why the suppression is necessary`);
      }
    }
  }
  return errors;
}

export function checkLayersAndCycles(filesByRel, parsedMap = null) {
  const errors = [];
  const graph = new Map();
  const sorted = Object.keys(filesByRel).sort();
  for (const rel of sorted) {
    const layer = layerOfRel(rel);
    if (layer === null) {
      errors.push(`Unlayered path: src/${rel} must live in src/core/, src/i18n/, src/host/, src/ui/, or src/main.js`);
      continue;
    }
    const code = String(filesByRel[rel] || "");
    const lines = code.split(/\r?\n/).length;
    if (lines > MAX_FILE_LINES) {
      errors.push(`File size limit: src/${rel} has ${lines} lines (limit ${MAX_FILE_LINES})`);
    }
    const parsed = parsedMap?.get(rel) || parseModule(rel, code);
    if (parsed.error) {
      errors.push(parsed.error);
      graph.set(rel, []);
      continue;
    }
    const deps = [];
    for (const spec of collectImportSpecsFromAst(parsed.ast)) {
      if (spec.startsWith("node:") || NODE_BUILTINS.has(spec)) {
        errors.push(`Forbidden Node/Electron import: src/${rel} imports ${spec}`);
        continue;
      }
      if (layer === 0 && (spec === "obsidian" || spec.startsWith("@codemirror/"))) {
        errors.push(`L0 purity violation: src/${rel} cannot import ${spec}`);
        continue;
      }
      if (layer === 1 && spec.startsWith("@codemirror/")) {
        errors.push(`L1 boundary violation: src/${rel} cannot import ${spec}`);
        continue;
      }
      if (spec.startsWith(".")) {
        const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), spec));
        if (!(target in filesByRel)) {
          errors.push(`Unknown local import: src/${rel} imports ${spec} (resolved src/${target})`);
          continue;
        }
        const targetLayer = layerOfRel(target);
        if (target === "main.js") {
          errors.push(`Layer violation: src/${rel} cannot import entry src/main.js`);
        } else if (targetLayer !== null && targetLayer > layer) {
          errors.push(`Layer violation: src/${rel} (L${layer}) imports src/${target} (L${targetLayer})`);
        }
        deps.push(target);
      }
    }
    graph.set(rel, deps);
  }

  const state = new Map();
  const visit = (node, trail = []) => {
    if (state.get(node) === 1) {
      errors.push(`Circular dependency: ${[...trail, node].map((n) => `src/${n}`).join(" -> ")}`);
      return;
    }
    if (state.get(node) === 2) return;
    state.set(node, 1);
    for (const next of graph.get(node) || []) visit(next, [...trail, node]);
    state.set(node, 2);
  };
  for (const f of graph.keys()) visit(f);
  return errors;
}

export function runArchLint(root = DEFAULT_ROOT) {
  const srcDir = path.join(root, "src");
  const filesByRel = walkJsFiles(srcDir);
  const parsedMap = new Map();
  for (const [rel, code] of Object.entries(filesByRel)) parsedMap.set(rel, parseModule(rel, code));
  const errors = [
    ...checkLayersAndCycles(filesByRel, parsedMap),
    ...checkDirectiveComments(filesByRel, parsedMap),
  ];
  return { ok: errors.length === 0, fileCount: Object.keys(filesByRel).length, errors };
}

const isCli = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));
if (isCli) {
  const res = runArchLint();
  if (!res.ok) {
    console.error(`✗ lint-arch failed (${res.errors.length} issue(s)):\n- ${res.errors.join("\n- ")}`);
    process.exit(1);
  }
  console.log(`PASS lint-arch: ${res.fileCount} src/ files · path-derived layers (core/i18n/host/ui/main) · 0 cycles · directive guards clean`);
}
