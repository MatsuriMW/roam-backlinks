# Roam Backlinks · 项目规则

## 目标与分层

Obsidian 公开插件 **Roam Backlinks**（`manifest.id`: `roam-backlinks`）：在反链面板里逐块就地编辑，支持面包屑展开、相关度排序、共现筛选、词频、导出 PDF 带反链与右侧栏叠放。

- **正本在 `src/`**：只改 `src/`（单文件 `<= 520` 行），禁直改构建产物 `main.js` 或库内副本。
- **目录即分层**（由 `scripts/lint-arch.mjs` 强制校验，零循环依赖）：
  - `src/core/`、`src/i18n/`（L0）：纯 JS，零 `obsidian`、零 DOM 全局、零 Node/Electron API。
  - `src/host/`（L1）：宿主适配与索引、编辑、揭示行、侧边栏叠放。
  - `src/ui/`（L2）：面板渲染、就地编辑、排序分段、筛选工具栏、PDF 导出、设置页。
  - `src/main.js`（L3）：薄入口，注册命令、事件与生命周期。

## 关键架构红线

- **唯一内部 API 适配层**：所有未公开的 Obsidian 反链/搜索/PDF 内部属性与原型补丁（`.selfEl`、`.vChildren`、`._children`、`.backlinkQueue`、`.unlinkedQueue`、`.emptyStateEl`、`.infinityScroll`、`.internalPlugins`、`.metadataTypeManager`、`.printToPdf`）只能写在 `src/host/obsidian-backlinks-adapter.js`，由 `eslint.config.mjs` 静态拦截。
- **Obsidian 1.16.2+ 兼容性**：`FileResultDom.selfEl` 在 Obsidian 1.16.2 被移除；取文件标题行 / 卡片容器一律走 `getFileTitleEl(fd)` / `getFileItemEl(fd)`。
- **换行符安全**：正文行切分走 `splitLines()`（`src/core/settings.js`），禁裸 `.split("\n")`。
- **外部契约**：
  - `palette-split-open` 与 `kw-query.js` 调用 `plugin.openStackedFile(file, line)`，保持签名稳定。
  - 右侧栏叠放（`src/host/sidebar-stack.js` 与 `styles.css` 的 `.sidebar-stack-collapsed`）与 `emacs-logseq-inspired-outline` 共用 `STACK_OWNER` / `STACK_RELEASED` / `STACK_COLLAPSED`，改一边需同步另一边。
- **版本一致性**：`manifest.json`、`package.json`、`versions.json` 必须保持版本同步。

## 验证与同步

```sh
npm run check && oxlint src test scripts esbuild.config.mjs eslint.config.mjs
```

- 同步主库并热重载：`npm run build:sync`（读取未入库的 `.local-sync.json` 或环境变量 `ROAM_BACKLINKS_DST` / `ROAM_BACKLINKS_VAULT`）。
- 发版：`./sync.sh "说明 MAT-xx"`（末尾 `#minor` / `#major` 升大版本）；GitHub Actions 按版本号发布 Release 并同步 Linear。
