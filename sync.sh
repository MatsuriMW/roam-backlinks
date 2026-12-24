#!/bin/zsh
# 维护者用：正本是本仓库的 src/（npm run build 生成 main.js）。跑这个：
#   跑 npm run check（lint + lint:arch + build + test）；有改动就把版本号加一
#   （manifest.json、package.json、package-lock.json、versions.json），
#   再按 ROAM_BACKLINKS_DST 或 .local-sync.json 的 vaultPluginDir 同步构建产物（如配置），
#   最后提交、推送。推送后 GitHub Actions 按 Obsidian 的格式发 Release，并同步到 Linear。
# 用法：./sync.sh "改了什么 MAT-xx"      说明末尾写 #minor / #major 升大版本（1.0.3 → 1.1.0 / 2.0.0）
set -e
R="${0:A:h}"
MSG="${1:-同步}"
cd "$R"
npm run check
if ! git diff --quiet HEAD -- src main.js styles.css 2>/dev/null || [ -n "$(git status --porcelain src main.js styles.css)" ]; then
  python3 - "$MSG" <<'PY'
import json, os, re, sys
msg = sys.argv[1]
m = json.load(open("manifest.json"))
major, minor, patch = (int(x) for x in m["version"].split("."))
if re.search(r"#major\s*$", msg, re.M): major, minor, patch = major + 1, 0, 0
elif re.search(r"#minor\s*$", msg, re.M): minor, patch = minor + 1, 0
else: patch += 1
m["version"] = f"{major}.{minor}.{patch}"
open("manifest.json", "w").write(json.dumps(m, indent=2, ensure_ascii=False) + "\n")
pkg = json.load(open("package.json"))
pkg["version"] = m["version"]
open("package.json", "w").write(json.dumps(pkg, indent=2, ensure_ascii=False) + "\n")
if os.path.exists("package-lock.json"):
  lock = json.load(open("package-lock.json"))
  lock["version"] = m["version"]
  if isinstance(lock.get("packages"), dict) and "" in lock["packages"]:
    lock["packages"][""]["version"] = m["version"]
  open("package-lock.json", "w").write(json.dumps(lock, indent=2, ensure_ascii=False) + "\n")
v = json.load(open("versions.json"))
v[m["version"]] = m["minAppVersion"]
open("versions.json", "w").write(json.dumps(v, indent=2) + "\n")
print("版本号 →", m["version"])
PY
  npm run check
fi
DST="${ROAM_BACKLINKS_DST:-$(python3 -c 'import json,os;print(json.load(open(".local-sync.json")).get("vaultPluginDir","") if os.path.exists(".local-sync.json") else "")')}"
if [ -n "$DST" ] && [ -d "$DST" ]; then
  cp main.js styles.css manifest.json "$DST/"
  echo "已同步到目标目录：$DST"
fi
git add -A
git diff --cached --quiet && { echo "没有改动"; exit 0; }
git commit -q -m "$MSG"
git push -q
echo "已推送：$(git log -1 --format='%h %s')"
