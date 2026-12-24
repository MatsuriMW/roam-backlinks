import esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const watch = process.argv.includes("--watch");
const syncVault = process.argv.includes("--sync-vault");
const reload = process.argv.includes("--reload");

function readLocalSync() {
  try {
    return JSON.parse(fs.readFileSync(".local-sync.json", "utf8")) || {};
  } catch {
    return {};
  }
}

function deployToVault() {
  if (!syncVault) return;
  const cfg = readLocalSync();
  const dst = process.env.ROAM_BACKLINKS_DST || cfg.vaultPluginDir;
  if (!dst) {
    console.warn("[roam-backlinks] skip sync: set ROAM_BACKLINKS_DST or .local-sync.json vaultPluginDir");
    return;
  }
  fs.mkdirSync(dst, { recursive: true });
  for (const f of ["main.js", "styles.css", "manifest.json"]) {
    if (fs.existsSync(f)) fs.copyFileSync(f, path.join(dst, f));
  }
  console.log("[roam-backlinks] synced to", dst);
  if (reload) {
    const vault = process.env.ROAM_BACKLINKS_VAULT || cfg.vaultName;
    if (!vault) return;
    try {
      execFileSync("obsidian", [`vault=${vault}`, "plugin:reload", "id=roam-backlinks"], { stdio: "inherit" });
    } catch (e) {
      console.warn("[roam-backlinks] obsidian reload failed:", e.message);
    }
  }
}

const options = {
  entryPoints: ["src/main.js"],
  bundle: true,
  outfile: "main.js",
  format: "cjs",
  platform: "browser",
  target: "es2020",
  charset: "utf8",
  minify: false,
  external: ["obsidian"],
  footer: { js: "module.exports = module.exports.default;" },
  logLevel: "info",
  plugins: [
    {
      name: "deploy-to-vault",
      setup(build) {
        build.onEnd((result) => {
          if (!result.errors.length) deployToVault();
        });
      },
    },
  ],
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
} else {
  await esbuild.build(options);
}
