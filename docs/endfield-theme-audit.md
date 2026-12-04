# Endfield 主题审计报告

> 审计对象：`quick-nebula`（Vue 3 + Element Plus）HAM 管理面板
> 审计时间：2026-12-04 19:17（本地）
> 审计范围：`src/**/*.vue`、`src/**/*.scss`、主题基础设施与 5 个关键页面域
> 方式：只读静态扫描，未修改 `src`，未执行构建
> 配套脚本：`scripts/verify-endfield.mjs`

---

## 1. 概览

### 1.1 扫描体量

| 指标 | 数值 |
| --- | --- |
| 样式相关文件（.vue / .scss / .css） | 81 |
| 样式相关代码行 | 24,143 |
| 十六进制颜色出现 | 264 |
| `rgb()` / `rgba()` 出现 | 484 |
| `border-radius` 出现 | 225 |
| `box-shadow` 出现 | 177 |
| `backdrop-filter` 出现 | 15 |
| `*-gradient()` 出现 | 80 |
| 关键区域命中（登录 / 布局 / 表格 / 弹窗 / pub / setup 等） | 907 |

计数包含变量定义与 `var(--x, fallback)` 中的回退值，因此会高于“实际生效的硬编码规则”数量，但足以定位改造热点。

### 1.2 当前落地状态

| 项 | 状态 |
| --- | --- |
| `src/styles/themes.json` 的 `endfield` | 已存在，110 个 vars，key 集合与 `arknights` 完全一致，`primary=#fffa00`、`isDark=true`、`icon=◈` |
| `src/styles/index.scss` 引入 `endfield.scss` | 未完成 |
| `src/styles/endfield.scss` | 未创建 |
| `src/styles/endfield-element.scss` | 未创建 |
| `views/{login,dashboard,pub,setup,profile}` 出现 `endfield` | 5 个目录均未出现 |

审计快照运行时结果为 **4 passed / 9 failed**（并行代理仍在持续落地文件，实时结果以脚本输出为准），属于主题文件尚未合并的正常中间态。

### 1.3 结论摘要

- 主题切换链路是数据驱动的：只要 `themes.json` 增加条目，Navbar 与登录页的下拉菜单会自动出现新主题，无需改模板。
- 真正的工作量集中在两类：**全局胶囊 / 玻璃规则**（`platform-theme.scss`、`element-ui.scss`、`Navbar.vue`）与**页面级深色蓝绿硬编码**（登录页最重，其次 device / relay / setup 列表页）。
- 最大隐患不是颜色值本身，而是三件事：`!important` 胶囊规则、`backdrop-filter` 玻璃层、以及 scoped 样式里裸写 `[data-theme='endfield']` 会被 Vue 编译成 `[data-theme='endfield'][data-v-xxx]` 而失效。

---

## 2. 主题接入点

### 2.1 `themes.json` 结构

对象以主题 key 为键，每个条目结构固定：

```json
{
  "endfield": {
    "name": "终末地工业",
    "nameEn": "Endfield Industrial",
    "icon": "◈",
    "isDark": true,
    "primary": "#fffa00",
    "accent": "#fffa00",
    "accent2": "#b3b3b3",
    "vars": { "...": "110 个 --platform-* / --sidebar-* / --action-* 变量" }
  }
}
```

审计结果：

- `endfield.vars` 与 `arknights.vars` 的 key 集合完全一致（110/110，无多无少，顺序也一致）。
- 关键值符合契约：`--platform-accent=#fffa00`、`--platform-surface=#141414`、`--platform-deep=#000000`、`--sidebar-bg=#0a0a0a`，动作色 edit/change/at/delete 分别为 `#fffa00` / `#fc6c00` / `#00d872` / `#f74040`。
- `--platform-accent-2=#b3b3b3`，会让 Element Plus 的 `primary-dark-2` 落到灰色；这是契约允许的取舍，但按钮 hover 的深色态要按灰色预期验收。

### 2.2 运行时链路

| 位置 | 行为 |
| --- | --- |
| `src/main.js:70` | 启动时 `setPlatformTheme(settingsStore.platformThemeKey)`，刷新后主题不丢 |
| `src/permission.js:96` | 登录 / 路由守卫阶段再次应用持久化主题 |
| `src/store/modules/settings.js:8-12` | 从 `localStorage['platform-theme-key']` 读取，且用 `themes[stored]` 校验，非法值回退 `default` |
| `settings.js:30-35` | `setPlatformTheme(key)` 仅在 `themes[key]` 存在时写入 state 与 localStorage |
| `src/utils/theme.js:3-5` | `platformThemeVarKeys` = 所有主题 `vars` key 的并集 |
| `theme.js:52-65` | 先 `data-theme=themeKey`，再移除并集里的全部变量，最后写入当前主题 `vars` |
| `theme.js:36-50` | `setElementPlusTheme(primary)` 只推导 primary 与 light-3/5/7/8/9、dark-2 |

结论：

- 变量不会跨主题残留，切换是干净的。
- `endfield` 不需要改 `utils/theme.js`；只要 110 个 key 对齐即可。
- `setElementPlusTheme` 写入的内联 primary 变量会被 `platform-theme.scss` 的 `:root { --el-color-primary: var(--platform-accent) !important }` 覆盖，最终主色仍来自 `--platform-accent`，属预期行为。

### 2.3 样式加载顺序

`src/styles/index.scss` 当前顺序：

```scss
@use './variables.scss' as *;
@use './mixin.scss' as *;
@use './transition.scss';
@use './element-ui.scss';
@use './sidebar.scss';
@use './platform-theme.scss';
@use './btn.scss';
@use './mobile.scss';
```

要点：

1. `endfield.scss` 必须排在 `platform-theme.scss` 与 `mobile.scss` 之后，才能用同特异度覆盖旧规则。
2. Sass 要求 `@use` 位于所有普通规则之前，`index.scss` 顶部之后已经有 `body {}` 等规则。因此**不能把 `@use './endfield.scss'` 追加到文件末尾**，否则编译报 `@use rules must be written before any other rules`。正确做法是在顶部 `@use` 区块的最后一行加入。
3. 建议同时把 `endfield-element.scss` 放在 `endfield.scss` 之后（同为顶部 `@use`），保证 Element Plus 覆盖层在核心皮肤之后生效。

### 2.4 切换入口

| 入口 | 代码 | 说明 |
| --- | --- | --- |
| 顶栏 | `src/layout/components/Navbar.vue:37-43` | `v-for="(theme, key) in themes"`，自动出现 endfield |
| 登录页 | `src/views/login/index.vue:42-48` | 同样的 `v-for`，未登录也可切主题 |
| 应用动作 | `Navbar.vue:137-138`、`login/index.vue:685-686` | 先 `settingsStore.setPlatformTheme(key)`，再 `setPlatformTheme(key)` |
| 设置面板 | `src/layout/components/Settings/index.vue:8` | 旧的 `theme-picker` 组件，与 platform 主题不是同一套 |

结论：无需新增切换 UI；只需确认 `icon ◈` 与中文名在窄屏下拉中不溢出。

### 2.5 已有主题皮肤的位置

`src/styles/platform-theme.scss` 末尾已有两个专属块：

- `[data-theme='ba']`：756-816 行，含玻璃模糊与蓝色渐变。
- `[data-theme='arknights']`：821-906 行，含四角括号、2px 直角、青色硬编码。

该文件不在任何子代理的写权限内，`endfield` 不应复制这个模式往里面加块，而应把等价规则放进 `endfield.scss`。代价是必须用更高特异度对抗 `platform-theme.scss` 中的 `!important` 胶囊规则。

---

## 3. 硬编码 Top 30

优先级定义：P0 = 直接决定 endfield 能否成立；P1 = 明显破坏工业直角 / 无玻璃语言；P2 = 局部残留或可延后。

| # | 位置 | 值 | 优先级 | 建议 |
| --- | --- | --- | --- | --- |
| 1 | `src/views/login/styles/scoped.scss:344-349` | `border-radius:16px` + `backdrop-filter:blur(16px)` + 柔光阴影 | P0 | 登录浮层是首屏门面；endfield 下改 0/2px 直角、`backdrop-filter:none`、硬边阴影 |
| 2 | `src/views/login/styles/global.scss:288-289` | `backdrop-filter: blur(14px)`（弹窗遮罩） | P0 | 全局登录弹窗遮罩，需在 endfield 块内显式关闭模糊 |
| 3 | `src/layout/components/Navbar.vue:237-238` | `backdrop-filter: blur(12px)` | P0 | 顶栏玻璃层，改为不透明 `--platform-shell` + 1px 下边线 |
| 4 | `src/components/MobileTabBar/index.vue:63-64` | `backdrop-filter: blur(16px)` | P1 | 移动底栏同样去模糊 |
| 5 | `src/views/login/styles/scoped.scss:1590-1591` | `rgba(0,0,0,.7)` + `blur(8px)` | P1 | 遮罩改纯黑透明层，去 blur |
| 6 | `src/views/login/styles/scoped.scss:923` | `backdrop-filter: blur(5px)` | P2 | 局部浮层，统一关闭 |
| 7 | `src/views/login/styles/scoped.scss:1266` | `backdrop-filter: blur(10px)` | P2 | 同上 |
| 8 | `src/views/login/components/ServerList.vue:47` | `backdrop-filter: blur(12px)` | P2 | 服务器卡片去玻璃 |
| 9 | `src/views/setup/register.vue:862` | `backdrop-filter: blur(4px)` | P2 | 管理页弹层，低风险但需清理 |
| 10 | `src/styles/platform-theme.scss:418` | `border-radius: 9999px !important`（el-tag / callsign / metric-pill） | P0 | 全局胶囊 + `!important`；endfield 需 `[data-theme='endfield'] ... { border-radius:2px !important }` 且加载在后 |
| 11 | `src/styles/platform-theme.scss:302` | `border-radius: 9999px`（platform 页面 / 弹窗按钮） | P0 | 按钮胶囊，改为 2px；注意特异度 `.platform-theme-page .el-button` |
| 12 | `src/styles/platform-theme.scss:152` | `border-radius: 9999px`（`.toolbar-capsule`） | P1 | 工具条胶囊，改 2px |
| 13 | `src/styles/platform-theme.scss:637` | `border-radius: 9999px`（MessageBox 按钮） | P1 | 确认框按钮，改 2px |
| 14 | `src/styles/element-ui.scss:120` | `border-radius: 9999px !important`（`.el-message`） | P0 | 全局 toast 胶囊；需 endfield 全局覆盖并保留 `!important` |
| 15 | `src/layout/components/Navbar.vue:286` | `border-radius: 9999px`（`.lang-toggle`） | P1 | 语言切换胶囊，改 2px |
| 16 | `src/layout/components/Navbar.vue:309` | `border-radius: 9999px`（`.expire-toggle`） | P1 | 到期开关胶囊，改 2px |
| 17 | `src/layout/components/Navbar.vue:348` | `border-radius: 9999px`（`.theme-trigger`） | P1 | 主题入口自身是胶囊，endfield 下必须变直角，否则语义割裂 |
| 18 | `src/views/login/styles/scoped.scss:141,176,192,251,419` | `border-radius: 999px` | P1 | 登录页多处胶囊（标签、按钮、图标键），统一 2px |
| 19 | `src/views/dashboard/index.vue:363,373` | `border-radius: 9999px`（ann-pin / ann-type） | P1 | 仪表盘徽标，改 2px |
| 20 | `src/components/platform/RealtimeMonitorPanel.vue:450` | `border-radius: 9999px` | P1 | 实时监控状态徽标，改 2px |
| 21 | `src/views/setup/users.vue:610` | `border-radius: 999px`（`.metric-pill`） | P1 | 列表指标胶囊，改 2px |
| 22 | `src/styles/platform-theme.scss:12-14` | `--el-color-success:#10b981` / `warning:#f59e0b` / `danger:#ef4444`，均 `!important` | P0 | 与契约的 `#00d872` / `#fc6c00` / `#f74040` 冲突；endfield 需在后续样式表覆盖这三个变量 |
| 23 | `src/styles/element-ui.scss:144-160` | 同上三色的边框 / 文字硬编码 | P1 | tag 状态色，跟随主题变量或 endfield 专用值 |
| 24 | `src/views/dashboard/index.vue:211,219-220` | `#f59e0b`、`#10b981`、`box-shadow:0 0 8px #10b981` | P1 | 彩色柔光与契约冲突，改硬边或去除发光 |
| 25 | `src/styles/platform-theme.scss:258,552,621` | `0 18px 48px rgba(0,0,0,.45)` / `0 24px 64px rgba(0,0,0,.5)` | P1 | 大范围柔光阴影；endfield 用 1px 硬边 + 小偏移黑影 |
| 26 | `src/components/ResponsiveTable/index.vue:354,365,374,404` | `radius:14px`、白色渐变骨架屏、`0 4px 16px rgba(0,0,0,.18)` | P1 | 表格是高频页面；圆角 0/2，骨架屏改纯色块 |
| 27 | `src/views/pub/device/device.scss:65-80` | teal / blue 渐变回退值 + 青色内发光 | P1 | `var()` 已定义时回退值不生效，但 68 行的 `box-shadow` 是直接声明，仍会保留 |
| 28 | `src/views/pub/relay.vue:568-580` | 开关 `linear-gradient(90deg,#26efc7,#3f8dff)`、`rgba(12,31,58,.72)` | P1 | 渐变开关是显性蓝色，endfield 下改信号黄实色 + 直角 |
| 29 | `src/views/setup/users.vue:584-586` | 蓝色渐变 chip 回退值 | P2 | 回退值可留，但需确认外层没有直接蓝色声明 |
| 30 | `src/styles/index.scss:108-125,156` | `#eef1f6`、`#2c3e50`、`#337ab7`、`rgb(32,160,255)`、蓝色渐变 | P2 | 历史全局样式；endfield 下 `aside` / `.sub-navbar` 需覆盖为近黑底 + 信号黄链接 |

补充观察：

- `backdrop-filter` 共 15 处，全部集中在登录页、Navbar、MobileTabBar、RealtimeMonitorPanel 与 BA 专属块。
- 登录页单文件 `scoped.scss` 有 121 处命中（30 个 radius、24 个 shadow、5 处 blur、14 个 gradient），是单页改造成本最高的文件。
- `platform-theme.scss` 有 110 处命中，但多数是全局架构规则，适合集中覆盖而不是逐条改。

---

## 4. 风险清单

### P0 — 不处理会直接“看起来不像 endfield”

1. **scoped 裸选择器陷阱**
   `[data-theme='endfield'] { ... }` 如果作为 scoped 样式里的顶层裸选择器，Vue 会编译成 `[data-theme='endfield'][data-v-xxx]`。`data-theme` 在 `<html>` 上，组件根节点没有该属性，整块规则不会命中。
   - 正确写法：`[data-theme='endfield'] .page-root { ... }`（必须有真实后代），或 `:global([data-theme='endfield']) { ... }`。
   - 契约第 4 节的示例只说明了“后代选择器”场景，落地时要逐文件确认。

2. **`index.scss` 的 `@use` 位置**
   文件顶部 `@use` 之后已有普通规则，不能把 `@use './endfield.scss'` 追加到文件末尾。必须放进顶部 `@use` 区块最后两行：
   ```scss
   @use './platform-theme.scss';
   @use './btn.scss';
   @use './mobile.scss';
   @use './endfield.scss';
   @use './endfield-element.scss';
   ```

3. **全局 `9999px !important` 胶囊规则**
   `platform-theme.scss:418`（tag）与 `element-ui.scss:120`（toast）都是 `!important`。endfield 覆盖必须同时满足：选择器含 `[data-theme='endfield']`、声明带 `!important`、样式表加载在其后，三者缺一不可。

4. **玻璃层需要显式关闭**
   `backdrop-filter` 不会因为换主题变量自动消失。登录浮层、遮罩、Navbar、MobileTabBar 必须在 endfield 块中写 `backdrop-filter: none`，并给不透明底色，否则会保留蓝黑玻璃质感。

5. **Element Plus 状态色被 `:root !important` 锁定**
   `--el-color-success/warning/danger` 当前写死为 `#10b981` / `#f59e0b` / `#ef4444`。endfield 要在 `[data-theme='endfield']` 内重新赋值并带 `!important`，否则成功 / 警告 / 危险色仍是旧色板。

6. **`platform-theme.scss` 不在可写范围**
   已有 `ba` 与 `arknights` 专属块都在该文件内，但本主题的文件所有权不包含它。所有 endfield 规则必须落在 `endfield.scss` / `endfield-element.scss`，并通过顺序与特异度取胜。

### P1 — 视觉一致性风险

7. **`var(--x, fallback)` 不等于安全**
   回退值只在变量缺失时生效，但同一文件里常混有直接硬编码，例如 `device.scss:68` 的青色 `box-shadow`、`relay.vue:568-580` 的渐变开关。这类直接声明必须逐条覆盖。

8. **大面积渐变**
   全项目 80 处渐变，登录页与 BA 皮肤最集中。endfield 只允许点阵 / 蓝图 / 扫描线，主体背景与卡片应改为纯色 + 1px 线。

9. **彩色柔光**
   契约只允许硬边或黑色扩散。`#10b981`、`#2fa6de`、`rgba(54,240,203,...)` 的 glow 在 endfield 下要全部失效。

10. **Teleport 组件的作用域**
    Element Plus 的 dropdown / dialog / message 会挂到 `body`。`<html data-theme>` 仍是祖先，全局 `endfield-element.scss` 可以命中；但页面 scoped 样式命中不了，必须把 popper 相关覆盖放进全局文件。

11. **110 个变量的严格对齐**
    `setPlatformTheme` 会先删除并集内所有 key 再写入。endfield 多一个或少一个 key，都会造成切换后变量缺失或残留；校验脚本已把 key 集合一致性设为硬失败。

12. **主色对比度**
    `#fffa00` 配 `#141414` 对比度很高，适合小面积强调；不要用它铺大块背景或长段正文。按钮悬停反色使用 `--ef-on-signal:#191919`。

### P2 — 收尾项

13. 滚动条胶囊（`login/scoped.scss:687/693/986/992`）视觉权重低，但统一改 2px 更完整。
14. `--platform-accent-2=#b3b3b3` 会让 primary dark-2 偏灰，按钮按下态需实际看一眼。
15. 中文名“终末地工业” + `◈` 在窄屏 Navbar 下拉中需要检查截断。
16. 扫描线 / 闪烁动效需尊重 `prefers-reduced-motion`。
17. BA / Arknights 两套旧主题在改动后要回归，确认没有因新增全局规则串色。

---

## 5. 验证清单

### 5.1 自动校验脚本

```bash
node scripts/verify-endfield.mjs
node scripts/verify-endfield.mjs --no-color   # 纯文本 / CI
node --check scripts/verify-endfield.mjs      # 只做语法检查
```

脚本检查项：

1. `src/styles/themes.json` 存在 `endfield`，`vars` key 集合与 `arknights` 完全一致，`primary === '#fffa00'`，`isDark === true`。
2. `src/styles/index.scss` 含 `endfield.scss`。
3. `endfield.scss` 与 `endfield-element.scss` 存在，且都包含 `[data-theme='endfield']` 或 `data-theme="endfield"`。
4. `src/views/{login,dashboard,pub,setup,profile}` 每个目录至少一个文件包含 `endfield`。
5. 扫描 `src/styles/endfield*.scss`：`9999px` 与 `@import` 计为失败，`backdrop-filter` 计为警告，并打印命中行。
6. 附加提示：`endfield.scss` 是否排在 `platform-theme.scss` / `mobile.scss` 之后；`endfield-element.scss` 是否被引用。

退出码：有失败为 `1`，仅有警告为 `0`。

当前快照结果（文件未合并，预期失败；后续以实时输出为准）：

```text
RESULT: FAIL  (4 passed, 9 failed, 0 warning(s))
```

### 5.2 合并后人工验收

| 项 | 操作 | 期望 |
| --- | --- | --- |
| 主题可发现 | 打开 Navbar 主题下拉 | 出现 `◈ 终末地工业`，选中后 `html[data-theme=endfield]` |
| 持久化 | 选中后刷新 / 重新登录 | 主题保持，无闪回默认色 |
| 登录页 | 未登录访问 `/login` | 无玻璃模糊、无胶囊、无蓝色渐变；主按钮信号黄 |
| 布局 | 侧栏、顶栏、面包屑、移动底栏 | 近黑底、2px 直角、无 blur |
| 表格 | 打开 device / users / register 列表 | 表头、行 hover、分页、tag 全部直角；无青色 glow |
| 弹窗 | 新增 / 编辑 / 确认框 / toast | 弹窗与 popper 为直角硬边；toast 不是胶囊 |
| 表单 | 输入框 focus | 信号黄描边，不是蓝色光圈 |
| 响应式 | 375px 宽 | 底部导航、主题下拉正常，无溢出 |
| 动效 | 切换、hover | 200/300ms，无弹跳；减少动效设置生效 |
| 回归 | 切回 ba / arknights / default | 三套旧主题视觉与改造前一致 |

### 5.3 快速静态复查

```bash
# 胶囊残留
node -e "const fs=require('fs'),p=require('path');(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())w(f);else if(/\.(vue|scss)$/.test(e.name)){fs.readFileSync(f,'utf8').split(/\r?\n/).forEach((l,i)=>{if(l.includes('9999px'))console.log(f+':'+(i+1)+': '+l.trim())})}}})('src')"

# 玻璃层残留
node -e "const fs=require('fs'),p=require('path');(function w(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const f=p.join(d,e.name);if(e.isDirectory())w(f);else if(/\.(vue|scss)$/.test(e.name)){fs.readFileSync(f,'utf8').split(/\r?\n/).forEach((l,i)=>{if(l.includes('backdrop-filter'))console.log(f+':'+(i+1)+': '+l.trim())})}}})('src')"
```

### 5.4 交付边界

- 本报告与校验脚本只读审计，未改 `src` 下任何文件。
- 构建与 `npm install` 由主会话统一执行，子代理未运行。
- 若后续主题文件落地的位置与第 2.3 节建议不同，以脚本失败项为准逐条修正。
