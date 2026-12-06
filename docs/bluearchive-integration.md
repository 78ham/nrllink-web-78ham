# 蔚蓝档案（ba）主题视觉兼容

`ba` 主题只做视觉换肤，不引入 `@bluearchive/ui`、React 或任何 BA 组件页面。

## 样式文件

| 文件 | 作用 |
| --- | --- |
| `src/styles/themes.json` | `ba` 主题的 110 个平台 token（主色 `#0f93cf`、强调色 `#ffb020`） |
| `src/styles/ba-tokens.css` | BA 设计 token 的本地副本（色板、字号、圆角、阴影、玻璃质感） |
| `src/styles/ba-element.scoped.css` | 把 BA token 映射到 Element Plus 变量与按钮、输入框、弹窗、标签 |
| `src/styles/ba-overrides.css` | 应用外壳、登录页、统计卡、侧栏选中态、表格、下拉、分页的 BA 风格覆盖 |

所有规则都限定在 `html[data-theme='ba']`，切换主题时不会影响其他皮肤。

## 引入顺序

`src/main.js` 中保持：

```js
import 'element-plus/dist/index.css'
import '@/styles/ba-tokens.css'
import '@/styles/ba-element.scoped.css'
import '@/styles/index.scss'
import '@/styles/ba-overrides.css'
```

## 切换行为

`src/utils/theme.js` 的 `setPlatformTheme()` 写入 `html[data-theme]` 与主题变量；非 `ba` 主题时移除历史遗留的 `ba-theme-cn` / `ba-theme-ja` 和 `data-ba-site`。`src/App.vue` 只保留一个 `<router-view />`，切主题不会整页重挂。

## 已移除

- `src/views/ba-ui/` 验收页与 `/ba-ui` 路由
- `@bluearchive/ui`、`react`、`react-dom` 依赖与 `vendor/` 压缩包
- `BaConfigProvider`、`BaActionButton` 等 React 桥接组件

## 验收

- `npm run build` 通过
- `npx tsc --noEmit` 通过
- `npm run test:unit`：20 个测试文件 / 82 个用例通过
- 360 / 768 / 1440 登录页无横向滚动
- BA 主题下无 React 全局、无 `.ba-vue-host`、无 `.ba-action-button`
- 切换回其他主题后 `--brand-primary`、`--font-sans` 等 BA token 被清除
