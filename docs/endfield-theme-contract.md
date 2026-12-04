# Endfield 主题适配契约

本文件是 10 个子代理共享的唯一视觉与文件边界约定。任何实现都必须遵守，
避免多人同时改动时互相覆盖。

## 1. 主题标识

- 主题 key：`endfield`
- `data-theme` 值：`endfield`
- 中文名：`终末地工业`
- 英文名：`Endfield Industrial`
- 图标字符：`◈`
- `isDark`: `true`
- `primary`: `#fffa00`

只新增一个深色工业主题，不改动已有 10 套主题。

## 2. 设计语言（来自 endfield-ui）

- 信号黄 `#fffa00` 只做强调、主操作、当前态、扫描线。
- 近黑底 `#141414` / `#1f1f1f`，纯黑 `#000000` 做最深层。
- 文字：主 `#fafafa`，次 `#b3b3b3`，弱 `#626262`。
- 分隔线 `#383838`，强线 `#626262`。
- 成功 `#00d872`，警告 `#fc6c00`，危险 `#f74040`，信息 `#2d8fc2`。
- 圆角：0 或 2px；禁止胶囊圆角（`9999px` 必须改为 2px）。
- 卡片/按钮允许切角：6px（小）、10px（中）、16px（大）。
- 母题：四角括号、斜向警示条、点阵网格、蓝图网格、扫描线、编号、等宽小标签。
- 字体：正文沿用 Manrope；数字与标签用 `'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace`。
- 标题：800 字重，负字距（-0.02em ~ -0.04em），可大写。
- 小标签：10-11px，`letter-spacing: .14em`，大写，弱化色。
- 阴影只允许硬边或黑色扩散，不允许彩色柔光、玻璃模糊、渐变大背景。
- 动效：200ms/300ms ease；扫描线、闪烁、wipe 都可以，但不要弹跳。

## 3. 必须注入的局部变量

在 `src/styles/endfield.scss` 的 `[data-theme='endfield']` 根作用域声明：

```scss
--ef-signal: #fffa00;
--ef-signal-pressed: #eeea00;
--ef-ink: #fafafa;
--ef-ink-dim: #b3b3b3;
--ef-ink-muted: #626262;
--ef-line: #383838;
--ef-line-strong: #626262;
--ef-surface: #141414;
--ef-surface-raised: #1f1f1f;
--ef-on-signal: #191919;
--ef-cut: 10px;
--ef-cut-sm: 6px;
--ef-cut-lg: 16px;
--ef-mono: 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace;
```

页面层只允许引用 `--platform-*` 与上述 `--ef-*`，不要新造全局变量。

## 4. 所有新样式必须包裹在主题选择器内

已有 10 套主题共用同一批页面，新增样式绝不能影响它们。每个页面/组件只允许
追加形如：

```scss
[data-theme='endfield'] {
  // 新增规则
}
```

在 `<style scoped>` 中同样写 `[data-theme='endfield'] { ... }`，Vue 会把作用域
属性加到最后一个选择器上，祖先 `[data-theme]` 仍然生效。

禁止直接改已有颜色值；只允许在主题块内覆盖。逻辑、模板结构、接口调用、i18n
key 保持不变。可以增加纯展示用的 class / 装饰元素。

## 5. 映射到平台变量（深色）

```scss
--platform-ink: #fafafa;
--platform-ink-dim: #b3b3b3;
--platform-ink-muted: #626262;
--platform-on-accent: #191919;
--platform-shell: #0a0a0a;
--platform-surface: #141414;
--platform-surface-soft: #1a1a1a;
--platform-surface-light: #222222;
--platform-surface-xlight: #2a2a2a;
--platform-deep: #000000;
--platform-field-bg: #1f1f1f;
--platform-field-bg-hover: #282828;
--platform-border: rgba(255, 255, 255, 0.12);
--platform-border-light: rgba(255, 255, 255, 0.07);
--platform-border-lighter: rgba(255, 255, 255, 0.04);
--platform-border-strong: rgba(255, 255, 255, 0.35);
--platform-border-input: rgba(255, 255, 255, 0.18);
--platform-border-stronger: rgba(255, 255, 255, 0.55);
--platform-border-accent: rgba(255, 250, 0, 0.55);
--platform-accent: #fffa00;
--platform-accent-2: #b3b3b3;
--sidebar-bg: #0a0a0a;
--sidebar-text: #8a8a8a;
--sidebar-active-text: #fffa00;
--sidebar-hover: rgba(255, 250, 0, 0.08);
--sidebar-sub-bg: #050505;
--sidebar-sub-hover: rgba(255, 250, 0, 0.12);
```

动作色：

- edit：文字/描边 `#fffa00`，底 `rgba(255,250,0,.10)`，悬停底 `#fffa00`、字 `#191919`
- change：`#fc6c00`，悬停底 `#fc6c00`、字 `#191919`
- at / receive：`#00d872`
- delete：`#f74040`
- transmit：`#fc6c00`
- chip：`#fffa00`；id：`#b3b3b3`；note：`#8a8a8a`；empty：`#626262`

## 6. 可复用母题 class（由核心皮肤提供）

- `.ef-corners`：四角括号
- `.ef-hazard`：顶部 3px 斜向警示条
- `.ef-label`：等宽大写微标签
- `.ef-index`：黄色编号
- `.ef-ghost`：描边大字
- `.ef-cut`：右上切角
- `.ef-scan`：扫描线覆盖层
- `.ef-grid`：蓝图网格背景

页面可以按需加这些 class，但不是必须；CSS-only 实现同样有效。

## 7. 文件所有权（严格排他）

| 代理 | 可写文件 |
| --- | --- |
| A | `src/styles/themes.json` |
| B | `src/styles/endfield.scss`、`src/styles/index.scss` |
| C | `src/styles/endfield-element.scss` |
| D | `src/layout/**`、`src/styles/sidebar.scss`、`src/components/Breadcrumb/**`、`src/components/Hamburger/**`、`src/components/MobileTabBar/**`、`src/components/BackToTop/**` |
| E | `src/views/login/**`、`src/views/register/**`、`src/views/renew/**`、`src/views/server-register/**`、`src/views/error-page/**`、`src/views/redirect/**` |
| F | `src/views/dashboard/**`、`src/components/platform/**`、`src/components/RightPanel/**` |
| G | `src/views/pub/**`、`src/components/ResponsiveTable/**`、`src/components/Pagination/**`、`src/components/MDinput/**` |
| H | `src/views/setup/**`、`src/views/profile/**`、`src/views/log/**` |
| I | `docs/endfield-theme-spec.md` |
| J | `docs/endfield-theme-audit.md`、`scripts/verify-endfield.mjs` |

任何代理不得修改上表以外的文件。发现必须改的共享文件，只在自己的交付说明里
指出，不直接改。

## 8. 禁止项

- 不新增 npm 依赖，不引入 endfield-ui 包，不复制官方图片/Logo/字体。
- 不运行 `npm install` / `npm run build`（主会话统一验证）。
- 不删除现有代码，不重排模板，不改接口与路由。
- 不使用 `9999px` 胶囊、彩色玻璃拟态、大面积渐变。
- 不修改 `docs/endfield-theme-contract.md` 本身。
