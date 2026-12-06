# Obsidian UI → Vue 3 移植契约

源库：`D:\amnssb\Documents\mrfzui`（`@obsidian/ui` v1.0.0，React 19 + TS）
目标：Vue 3 项目的 `arknights` 主题（名称保持「罗德机能」）。只改视觉层，
业务接口、路由、权限、i18n 不变。

## 事实源

- `D:\amnssb\Documents\mrfzui\CONTRACT.md`
- `D:\amnssb\Documents\mrfzui\docs\02-tokens.md`
- `D:\amnssb\Documents\mrfzui\docs\03-components.md`
- 组件实现：`mrfzui/src/components/{primitives,composites,decor}/`
- 样式入口：`mrfzui/src/styles/{tokens,base,utilities}.css`

不要凭记忆猜 API；每个组件先读同名 `.tsx` 与 `.css`，再写 Vue。

## 目录

```
src/ui/
  styles/{tokens.css,base.css,utilities.css,tokens.scoped.css,base.scoped.css}
  tokens/…
  lib/…                     # 源库 hooks 供参考
  components/
    primitives/{TacticalButton,PanelFrame,TagBadge,StatusIndicator,SectionHeader,DividerRule}.{vue,css}
    composites/{ChapterNav,MediaShowcase,ArchiveDrawer,ModalDialog,NewsFeedCard,TimelineItem}.{vue,css}
    decor/{Crosshair,CornerMarks,TechGrid,TickRail}.vue + decor.css
```

- `.css` 已从源库原样复制，**禁止修改组件 CSS**。
- 需要局部值只能 `color-mix()` + `--local-*`，不能写 `#hex` / `rgb()`。
- 组件根元素必须使用源库同名 class（`ob-button`、`ob-panel` 等）。

## Vue 写法

- 统一 `<script setup>`；`defineProps` / `defineEmits` / slots。
- 默认 `inheritAttrs: false`，把 `$attrs` 透传到真正的根元素（`button` / `a` / `div`）。
- 事件名用 kebab-case：`@index-change`、`@close`、`@change`、`@activate`。
- 布尔 prop 默认值与 CONTRACT.md 完全一致。
- 动态根：`<component :is="tag">`；`href` 存在时按钮渲染 `<a>`。
- 图标/装饰 SVG 一律 `aria-hidden="true"`；图片必须有 `alt`。
- 不引入任何新 UI / 图标 / 动画依赖。

## 主题隔离

- `tokens.scoped.css` / `base.scoped.css` 只在
  `html[data-theme='arknights']` 下生效。
- 组件只在 `arknights` 主题页面使用；其他主题不允许出现未定义 token 的
  `ob-*` 组件。
- `src/styles/theme.css` 只覆盖语义 token：`--accent-primary`、
  `--text-accent`、`--border-active` 及 hover/dim/line/glow。
- 不改 `--ob-*` 原始色板。

## 组件 API（与 React 一致）

### primitives

- `TacticalButton { variant, size, shape, loading, block, microLabel, href, target, rel, type, disabled }`
  slots: default, iconLeft, iconRight；`aria-busy`；loading 内联 spinner。
- `PanelFrame { as, variant, padding, corners, ticks, grid, noise, scanlines, interactive, chamfer, accent, title, code }`
  slots: default, action。
- `TagBadge { tone, size, variant, dot, square }` slot default。
- `StatusIndicator { state, label, detail, pulse, size, invert }`。
- `SectionHeader { index, title, subtitle, eyebrow, align, as, divider }` slot action。
- `DividerRule { variant, orientation, label, meta, ticks, accent }`。

### composites

- `ChapterNav { items, activeId, orientation, sticky, label }` emits `change`；
  `<nav aria-label><ol>`；mobile sheet Esc / scroll lock / focus。
- `MediaShowcase { items, ratio, focus, initialIndex, showThumbs, overlay, autoPlay }`
  emits `index-change`；方向键 / Home / End；swipe；错误态 SIGNAL LOST + retry。
- `ArchiveDrawer { open, title, eyebrow, code, side, width }` emits `close`；
  slots default/footer；Teleport body；scrim；Esc；focus trap；scroll lock；归还焦点。
- `ModalDialog { open, title, eyebrow, code, size, closeOnBackdrop }` emits `close`；
  slots default/footer；同抽屉 a11y；`max-height: 86svh`。
- `NewsFeedCard { category, date, title, excerpt, href, pinned, index, thumbnail, tone }`
  emits `activate`；有 href 渲染 `<a>`，否则 `<button>`；不得嵌套交互元素。
- `TimelineItem { date, title, description, tag, phase, meta, last, href }`。

### decor

`Crosshair { size, label }`、`CornerMarks { inset, size, color }`、
`TechGrid { cell, fade }`、`TickRail { count, active, orientation }`，全部
`aria-hidden`。

### lib（Vue composables）

`useFocusTrap(targetRef, active, options)`、`useLockBodyScroll(locked)`、
`useReducedMotion()`、`useMediaQuery(query)`、`useScrollSpy(ids, options)`、
`useRevealOnScroll()`。必须 SSR-safe、清理监听。

## 硬约束

- 圆角 0；徽章最多 2px；切角用 `--clip-chamfer*`，不要大圆角卡片。
- `:focus-visible` 保留 2px 环，偏移 3px；切角元素用 inset 阴影。
- 动效 140–380ms；`prefers-reduced-motion` 降级。
- 触控目标 ≥ 44×44。
- 正文对比度 ≥ 4.5:1；弱文字不低于 `--text-muted`。
- 不引入 antd / MUI / Chakra / Tailwind 运行时。

## 文件所有权

每个代理只写自己名下的 `.vue` / `.ts`；不碰 `src/ui/**/*.css`、不碰
`src/styles/theme.css`、不碰 `themes.json`、不碰页面文件，除非任务明确分配。
