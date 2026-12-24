import js from "@eslint/js";

const BASE_RESTRICTED = [
  {
    selector: "AssignmentExpression[left.type='MemberExpression'][left.property.name=/^(innerHTML|outerHTML)$/]",
    message: "Avoid raw innerHTML/outerHTML assignment; use Obsidian DOM helpers instead.",
  },
  {
    selector: "CallExpression[callee.property.name='insertAdjacentHTML']",
    message: "Avoid raw insertAdjacentHTML(); use Obsidian DOM helpers instead.",
  },
  {
    selector: "Literal[value=/(^|[\\\\/])\\.obsidian([\\\\/]|$)/]",
    message: "Never hardcode '.obsidian' paths; use vault configDir or manifest.dir.",
  },
  {
    selector: "TemplateElement[value.raw=/(^|[\\\\/])\\.obsidian([\\\\/]|$)/]",
    message: "Never hardcode '.obsidian' in template literals; use vault configDir or manifest.dir.",
  },
  {
    selector: "CallExpression[callee.type='MemberExpression']:matches([callee.property.name='split'], [callee.property.value='split']) > Literal.arguments:first-child:matches([value=/^\\n$/], [regex.pattern=/^\\\\n$/])",
    message: "Avoid bare .split('\\n') or .split(/\\n/); use splitLines() from src/core/settings.js for Windows CRLF safety.",
  },
];

const SCOPED_RESTRICTED = [
  {
    allow: ["src/host/obsidian-backlinks-adapter.js"],
    selector: "MemberExpression[property.name='selfEl'], MemberExpression[property.value='selfEl']",
    message: "Access backlink file title/item elements via getFileTitleEl()/getFileItemEl() in src/host/obsidian-backlinks-adapter.js (Obsidian 1.16.2 removed fd.selfEl).",
  },
  {
    allow: ["src/host/obsidian-backlinks-adapter.js"],
    selector: "MemberExpression[property.name=/^(vChildren|_children)$/], MemberExpression[property.value=/^(vChildren|_children)$/]",
    message: "Access backlink DOM children only through src/host/obsidian-backlinks-adapter.js.",
  },
  {
    allow: ["src/host/obsidian-backlinks-adapter.js"],
    selector: "MemberExpression[property.name=/^(backlinkQueue|unlinkedQueue|emptyStateEl|infinityScroll|internalPlugins|metadataTypeManager|printToPdf)$/], MemberExpression[property.value=/^(backlinkQueue|unlinkedQueue|emptyStateEl|infinityScroll|internalPlugins|metadataTypeManager|printToPdf)$/]",
    message: "Access undocumented Obsidian internals only through src/host/obsidian-backlinks-adapter.js.",
  },
];

const RESTRICTED_RULES_ALL = [
  ...BASE_RESTRICTED,
  ...SCOPED_RESTRICTED.map(({ selector, message }) => ({ selector, message })),
];

const SCOPED_OVERRIDES = [...new Set(SCOPED_RESTRICTED.flatMap((s) => s.allow))].map((file) => ({
  files: [file],
  rules: {
    "no-restricted-syntax": [
      "error",
      ...BASE_RESTRICTED,
      ...SCOPED_RESTRICTED.filter((s) => !s.allow.includes(file)).map(({ selector, message }) => ({ selector, message })),
    ],
  },
}));

const BROWSER_OBSIDIAN_GLOBALS = {
  window: "readonly",
  document: "readonly",
  HTMLElement: "readonly",
  NodeFilter: "readonly",
  ResizeObserver: "readonly",
  requestAnimationFrame: "readonly",
  cancelAnimationFrame: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly",
  console: "readonly",
  Intl: "readonly",
  createDiv: "readonly",
  createSpan: "readonly",
  createEl: "readonly",
  createFragment: "readonly",
};

const NODE_GLOBALS = {
  process: "readonly",
  console: "readonly",
  Buffer: "readonly",
  URL: "readonly",
  URLSearchParams: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly",
  fetch: "readonly",
  globalThis: "readonly",
  Intl: "readonly",
};

export default [
  {
    ignores: ["node_modules/**", "main.js", "styles.css", "docs/**"],
  },
  js.configs.recommended,
  {
    files: ["src/**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: BROWSER_OBSIDIAN_GLOBALS,
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      }],
      "no-var": "error",
      "prefer-const": ["error", { destructuring: "all" }],
      "eqeqeq": ["error", "always", { null: "ignore" }],
      "no-empty": ["error", { allowEmptyCatch: true }],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-unused-expressions": "error",
      "no-restricted-syntax": ["error", ...RESTRICTED_RULES_ALL],
    },
  },
  ...SCOPED_OVERRIDES,
  {
    files: ["src/core/**/*.js", "src/i18n/**/*.js"],
    rules: {
      "no-restricted-globals": [
        "error",
        "window",
        "document",
        "HTMLElement",
        "NodeFilter",
        "ResizeObserver",
        "requestAnimationFrame",
        "cancelAnimationFrame",
        "createDiv",
        "createSpan",
        "createEl",
        "createFragment",
      ],
    },
  },
  {
    files: ["test/**/*.mjs", "scripts/**/*.mjs", "esbuild.config.mjs", "eslint.config.mjs"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: NODE_GLOBALS,
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", {
        argsIgnorePattern: "^_",
        varsIgnorePattern: "^_",
        caughtErrorsIgnorePattern: "^_",
      }],
      "no-var": "error",
      "prefer-const": ["error", { destructuring: "all" }],
    },
  },
];
