# Obsidian UI 接入报告（Vue 3 移植）

## 结论

`@obsidian/ui` v1.0.0 已按 Vue 3 等价组件接入，替换 `arknights` 主题的视觉层，
主题名称仍为「罗德机能」。原 React 19 源码保留在
`D:\amnssb\Documents\mrfzui` 作为事实源，本项目内为 `src/ui` 的 Vue 移植。

- 构建：`npm run build` 通过
- 类型：`npx tsc --noEmit` 通过
- 测试：`npm run test:unit` 20 文件 / 82 用例通过
- 校验：`node scripts/verify-obsidian.mjs` 36 项通过
- 响应式：360 / 768 / 1440 无横向滚动（登录页 + UI Kit 页）
- 键盘：Modal / Drawer 的 Esc 关闭、焦点陷阱、焦点归还已验证
- 对比度：正文使用 `--text-primary` / `--text-secondary`，弱文字最低
  `--text-muted`，按源库 token 表对 `#121314` ≥ 4.5:1

## 目录与文件

### 库本体（从源库复制 / 生成）

- `src/ui/styles/{tokens,base,utilities}.css`：源样式，原样复制
- `src/ui/styles/{tokens.scoped,base.scoped}.css`：由
  `scripts/scope-obsidian-css.mjs` 生成，作用域限定在
  `html[data-theme='arknights']`
- `src/ui/tokens/*`：源 token 镜像（TS/JSON）
- `src/ui/lib/*.ts`：React hooks 改写为 Vue composables
  - `useFocusTrap` / `useLockBodyScroll` / `useReducedMotion` /
    `useMediaQuery` / `useScrollSpy` / `useRevealOnScroll` / `cn`
- `src/ui/components/primitives/*`：TacticalButton、PanelFrame、TagBadge、
  StatusIndicator、SectionHeader、DividerRule
- `src/ui/components/composites/*`：ChapterNav、MediaShowcase、ArchiveDrawer、
  ModalDialog、NewsFeedCard、TimelineItem
- `src/ui/components/decor/*`：Crosshair、CornerMarks、TechGrid、TickRail
- `src/ui/index.ts`：按 tokens → base → utilities → 组件 CSS → theme.css
  顺序引入，并注册 16 个全局组件
- `src/ui/shims.d.ts`：`*.vue` / `*.css` 类型声明

### 项目接入

- `src/main.js`：`import ObsidianUI from '@/ui'` + `app.use(ObsidianUI)`
- `src/styles/theme.css`：arknights 语义 token 覆盖
- `src/styles/platform-theme.scss`：旧 arknights 蓝色块替换为 Obsidian 深色工业块
- `src/styles/obsidian-element.scss`：Element Plus 的 arknights 皮肤
- `src/styles/index.scss`：在 platform-theme 后引入 obsidian-element
- `src/styles/themes.json`：arknights 110 个平台变量改为 Obsidian 色板，
  key 数量与顺序不变
- `src/router/index.js`：新增隐藏路由 `/ui-kit/index`
- `src/permission.js`：`/ui-kit/index` 加入白名单（仅验收页）
- `src/views/ui-kit/index.vue`：16 个组件的验收页
- `tsconfig.json`：`@ui/* → src/ui/*`，`tsc --noEmit`
- `vite.config.js`：新增 `@ui` 别名
- `package.json`：新增 `build`、`typecheck` 脚本与 `typescript` devDependency
- `docs/obsidian-vue-port.md`：Vue 移植契约
- `scripts/scope-obsidian-css.mjs`：生成主题作用域 CSS
- `scripts/verify-obsidian.mjs`：零依赖校验脚本

## Token 覆盖 diff

`src/styles/theme.css`：

```css
html[data-theme='arknights'] {
  --accent-primary: #18d1ff;
  --accent-primary-hover: #7be7ff;
  --accent-primary-dim: rgba(24, 209, 255, 0.16);
  --accent-primary-line: rgba(24, 209, 255, 0.42);
  --accent-primary-glow: rgba(24, 209, 255, 0.34);
  --text-accent: #18d1ff;
  --border-active: #18d1ff;
}
```

`themes.json` 的 arknights 关键变化：

| 变量 | 旧值 | 新值 |
| --- | --- | --- |
| primary / accent | `#2fa6de` | `#18d1ff` |
| accent2 / warm | `#f2a93b` | `#eeb763` |
| surface | `#17181c` | `#121314` |
| shell | `#111214` | `#000000` |
| ink | `#f2f3f5` | `#f2f3f2` |
| ink-dim | `#9aa0a8` | `#ababab` |
| danger | `#e14a4a` | `#ff5252` |
| success | `#34d399` | `#8fc31f` |
| sidebar-bg | `#0f1012` | `#000000` |
| sidebar-active-text | `#ffffff` | `#18d1ff` |

原始 `--ob-*` 色板未改。

## 验证记录

```bash
npm run build          # 通过
npx tsc --noEmit       # 通过（无输出）
npm run test:unit      # 20 files / 82 tests passed
node scripts/verify-obsidian.mjs  # 36 passed / 0 failed
```

Playwright 实测：

| 宽度 | 登录页 scrollWidth | UI Kit scrollWidth | 横向滚动 |
| --- | --- | --- | --- |
| 1440 | 1440 | 1440 | 无 |
| 768 | 768 | 768 | 无 |
| 360 | 360 | 360 | 无 |

Modal / Drawer：打开 1 个 `[role="dialog"]`，Esc 后 0 个。

## 未解决风险

1. **Element Plus 仍在**：项目 50+ 页面依赖 `el-*` 组件和图标，完全移除会
   导致业务页面不可用。本次保留 Element Plus，只替换 arknights 主题皮肤；
   新组件库可逐步替换，但未做全站 `<el-button>` → `<TacticalButton>` 的机械替换。
2. **页面替换是“皮肤级 + UI Kit 验收页”**：所有页面在 arknights 下已切换为
   Obsidian 视觉；但只有 `/ui-kit/index` 页完整使用 16 个移植组件。其他页面
   仍使用原模板 + Element Plus，由 `platform-theme.scss` /
   `obsidian-element.scss` 统一皮肤。
3. **字体**：源库使用 Oswald / Barlow / JetBrains Mono / Cinzel；本次未安装
   `@fontsource/*`，回退到系统字体。要完全还原排版需补字体依赖。
4. **UI Kit 白名单**：`/ui-kit/index` 加入 `permission.js` 白名单，未登录也可
   访问验收页；如不需要可移除该白名单项。
5. **旧 reset**：项目原有 `normalize.css` 和 `index.scss` 仍保留；Obsidian 的
   reset 已用 `:where(html[data-theme='arknights'])` 降特异性隔离，未删除旧 reset，
   避免影响其他 10 套主题。
