<template>
  <div class="dashboard-home">
    <div class="dashboard-shell">
      <header class="ops-head">
        <div class="ops-copy">
          <p class="ops-kicker">
            <!-- 纯展示编号：只在终末地主题下出现 -->
            <span class="ef-tag ef-index" aria-hidden="true">01 / LIVE FEED</span>
            <span v-if="callsign" class="ops-callsign">{{ callsign }}</span>
            <span>{{ $t('dashboardHome.heroBadge') }}</span>
          </p>
          <h1>{{ $t('dashboardHome.liveTitle') }}</h1>
          <p class="ops-hint">{{ $t('dashboardHome.liveHint') }}</p>
        </div>
        <span class="link-pill" :class="{ 'is-on': liveStats.connected }">
          <i />
          {{ liveStats.connected ? $t('login.connected') : $t('login.connecting') }}
        </span>
      </header>

      <!-- 头部底线 + 警示条（终末地主题专用装饰） -->
      <div class="ef-head-rule" aria-hidden="true">
        <span class="ef-head-hazard" />
      </div>

      <section class="metric-strip" :aria-label="$t('dashboardHome.summaryTitle')">
        <article v-for="(item, idx) in metrics" :key="item.key" class="metric unified-stat-card ef-metric">
          <span class="ef-tag ef-index metric-index" aria-hidden="true">{{ String(idx + 1).padStart(2, '0') }}</span>
          <span class="metric-icon" :class="item.tone">
            <el-icon><component :is="item.icon" /></el-icon>
          </span>
          <span class="metric-copy">
            <span class="metric-label">{{ item.label }}</span>
            <strong>{{ item.value }}</strong>
          </span>
        </article>
      </section>

      <section class="ops-stage" :class="{ 'has-notes': announcements.length }">
        <div class="ops-monitor ef-frame">
          <realtime-monitor-panel @stats-change="handleMonitorStatsChange" />
        </div>

        <aside v-if="announcements.length" class="ops-notes">
          <h2>{{ $t('dashboardHome.notices') }}</h2>
          <article v-for="(ann, idx) in announcements" :key="ann.id" class="announcement-card ef-note">
            <span class="ef-tag ef-index note-index" aria-hidden="true">{{ String(idx + 1).padStart(2, '0') }}</span>
            <div class="ann-header">
              <span v-if="ann.is_pinned" class="ann-pin">置顶</span>
              <span class="ann-type">{{ annTypeLabel(ann.type) }}</span>
            </div>
            <h3 class="ann-title">{{ ann.title }}</h3>
            <p v-if="ann.summary" class="ann-summary">{{ ann.summary }}</p>
            <footer class="ann-meta">
              <time>{{ ann.publish_time }}</time>
            </footer>
          </article>
        </aside>
      </section>
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { fetchTotalStats } from '@/api/dataquery'
import { fetchHomepageAnnouncements } from '@/api/homepage'
import { useUserStore } from '@/store/modules/user'
import RealtimeMonitorPanel from '@/components/platform/RealtimeMonitorPanel.vue'
import { Cpu, Connection, Monitor, Headset } from '@element-plus/icons-vue'

export default {
  name: 'DashboardAdmin',
  components: {
    RealtimeMonitorPanel
  },
  data() {
    return {
      listQuery: {},
      list: {},
      liveStats: {
        totalSubs: 0,
        connectedClients: 0,
        onlineDevices: 0,
        connected: false
      },
      announcements: []
    }
  },
  computed: {
    ...mapState(useUserStore, ['callsign']),
    totalDeviceCount() {
      return Number(this.list.platform_dev_total || this.list.dev_number) || 0
    },
    // 四个数从左到右是：库存、在线、谁在看、谁在听。图标只帮眼睛分组，不抢数字。
    metrics() {
      return [
        { key: 'total', label: this.$t('dashboardHome.totalDevices'), value: this.totalDeviceCount, icon: Cpu, tone: 'tone-ink' },
        { key: 'online', label: this.$t('login.onlineDevices'), value: this.liveStats.onlineDevices, icon: Connection, tone: 'tone-ok' },
        { key: 'browsers', label: this.$t('login.onlineBrowsers'), value: this.liveStats.connectedClients, icon: Monitor, tone: 'tone-info' },
        { key: 'subs', label: this.$t('login.audioSubscriptions'), value: this.liveStats.totalSubs, icon: Headset, tone: 'tone-accent' }
      ]
    }
  },
  created() {
    this.initializeDashboard()
    this.loadAnnouncements()
  },
  methods: {
    async initializeDashboard() {
      try {
        const statsResponse = await fetchTotalStats(this.listQuery)
        const totalStats = statsResponse && statsResponse.data && statsResponse.data.items ? statsResponse.data.items : {}
        this.list = totalStats
      } catch (error) {
        console.error('Failed to initialize dashboard:', error)
      }
    },
    async loadAnnouncements() {
      try {
        const res = await fetchHomepageAnnouncements({ limit: 5 })
        if (res && res.data && res.data.items) {
          this.announcements = res.data.items
        }
      } catch (e) {
        // Homepage API not available, ignore silently
      }
    },
    annTypeLabel(type) {
      const labels = { 1: '公告', 2: '新闻', 3: '更新' }
      return labels[type] || '公告'
    },
    handleMonitorStatsChange(stats) {
      this.liveStats = {
        totalSubs: Number(stats && stats.totalSubs) || 0,
        connectedClients: Number(stats && stats.connectedClients) || 0,
        onlineDevices: Number(stats && stats.onlineDevices) || 0,
        connected: Boolean(stats && stats.connected)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-home {
  min-height: 100%;
  background: var(--platform-shell);
  color: var(--platform-ink);
}

.dashboard-shell {
  container-type: inline-size;
  width: min(1680px, calc(100% - 40px));
  margin: 0 auto;
  padding: 20px 0 28px;
}

.ops-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.ops-copy {
  min-width: 0;
  overflow-wrap: anywhere;
}

.ops-kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 4px;
  font-size: 12px;
  font-weight: 600;
  color: var(--platform-ink-dim);
}

.ops-callsign {
  color: var(--platform-accent);
  letter-spacing: 0.04em;
}

.ops-copy h1 {
  margin: 0;
  font-size: 26px;
  line-height: 1.15;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--platform-ink);
}

.ops-hint {
  margin: 6px 0 0;
  font-size: 13px;
  color: var(--platform-ink-dim);
}

.link-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 32px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--platform-border);
  background: var(--platform-surface);
  color: var(--platform-ink-dim);
  font-size: 12px;
  font-weight: 600;
  flex: 0 0 auto;

  i {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #f59e0b;
  }

  &.is-on {
    color: #34d399;
    border-color: rgba(16, 185, 129, 0.35);

    i {
      background: #10b981;
      box-shadow: 0 0 8px #10b981;
    }
  }
}

.metric-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}

.ops-stage {
  display: block;
}

.ops-stage.has-notes {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(250px, 22%);
  gap: 16px;
  align-items: stretch;
}

.ops-monitor {
  min-width: 0;
  min-height: 420px;
  height: calc(100dvh - 300px);
}

.ops-monitor :deep(.realtime-monitor-panel),
.ops-monitor :deep(.monitor-card) {
  height: 100%;
}

.ops-notes {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  max-height: calc(100dvh - 300px);
  overflow: auto;
  padding-right: 2px;

  h2 {
    margin: 0;
    font-size: 13px;
    font-weight: 600;
    color: var(--platform-ink-dim);
  }
}

.metric {
  min-width: 0;
  position: relative;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  min-height: 76px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--platform-surface);
  border: 1px solid var(--platform-border);
  overflow: hidden;
}

.metric-icon {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  background: var(--platform-surface-soft);
  color: var(--platform-ink-dim);
  font-size: 18px;

  &.tone-ok {
    background: rgba(16, 185, 129, 0.12);
    color: #34d399;
  }

  &.tone-info {
    background: rgba(56, 189, 248, 0.12);
    color: #38bdf8;
  }

  &.tone-accent {
    background: var(--platform-accent-12);
    color: var(--platform-accent);
  }
}

.metric-copy {
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.metric-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--platform-ink-dim);
  line-height: 1.3;
}

.metric strong {
  margin-top: 2px;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.1;
  font-variant-numeric: tabular-nums;
  color: var(--platform-ink);
}

.announcement-card {
  border-radius: 14px;
  background: var(--platform-surface);
  border: 1px solid var(--platform-border);
  padding: 14px 14px 12px;
  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--platform-border-strong);
  }
}

.ann-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.ann-pin {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  border: 1px solid rgba(239, 68, 68, 0.3);
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 700;
}

.ann-type {
  background: var(--platform-accent-12);
  color: var(--platform-accent);
  border: 1px solid var(--platform-border-accent);
  padding: 2px 8px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 600;
}

.ann-title {
  margin: 0;
  overflow-wrap: anywhere;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--platform-ink);
}

.ann-summary {
  color: var(--platform-ink-dim);
  font-size: 13px;
  margin: 0 0 8px;
  line-height: 1.5;
}

.ann-content {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--platform-ink-dim);
}

.ann-meta {
  margin-top: 8px;
  time {
    font-size: 12px;
    color: var(--platform-ink-dim);
    opacity: 0.7;
  }
}

@container (max-width: 960px) {
  .ops-stage.has-notes {
    grid-template-columns: minmax(0, 1fr);
  }

  .ops-notes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 15rem), 1fr));
    max-height: none;
    overflow: visible;

    h2 {
      grid-column: 1 / -1;
    }
  }

  .ops-monitor {
    height: auto;
    min-height: 0;
  }
}

@container (max-width: 700px) {
  .metric-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 767px) {
  .dashboard-shell {
    width: calc(100% - 24px);
    padding-top: 14px;
  }

  .ops-head {
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 8px;

    .ops-copy {
      flex: 1 1 12rem;
    }
  }

  .ops-copy h1 {
    font-size: 22px;
  }

  .metric {
    min-height: 68px;
    padding: 12px;
  }

  .metric strong {
    font-size: 20px;
  }

  .announcement-card {
    border-radius: 12px;
  }
}
</style>

<style lang="scss">
// ===========================================================================
// 终末地工业（endfield）作战终端 —— 全部规则包在 [data-theme='endfield'] 内，
// 其余 10 套主题不受影响。装饰元素用 ::before / ::after 绘制，不新增 DOM。
// ===========================================================================
[data-theme='endfield'] {
  // ---- 局部变量（契约 §3），只在需要覆盖 --ef-* 时生效 ---------------------
  .dashboard-home {
    --ef-signal: #fffa00;
    --ef-ink: #fafafa;
    --ef-ink-dim: #b3b3b3;
    --ef-ink-muted: #626262;
    --ef-line: #383838;
    --ef-surface: #141414;
    --ef-surface-raised: #1f1f1f;
    --ef-on-signal: #191919;
    --ef-cut-sm: 6px;
    --ef-mono: 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace;
    // 蓝图网格 + 点阵，作为整块终端的底纹
    background-image:
      repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.028) 0 1px, transparent 1px 32px),
      repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.028) 0 1px, transparent 1px 32px),
      radial-gradient(rgba(255, 250, 0, 0.06) 1px, transparent 1px);
    background-size: auto, auto, 14px 14px;
  }

  // ---- 母题工具类 ---------------------------------------------------------
  .dashboard-home .ef-tag {
    display: inline-flex;
    align-items: center;
    height: 18px;
    padding: 0 6px;
    border-radius: 0;
    font-family: var(--ef-mono);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    line-height: 1;
    white-space: nowrap;
  }

  .dashboard-home .ef-index {
    color: var(--ef-signal);
    background: transparent;
  }

  // 四角括号：::before 画左上 + 右上，::after 画左下 + 右下
  .dashboard-home .ef-bracket::before,
  .dashboard-home .ef-bracket::after {
    content: '';
    position: absolute;
    inset: -1px;
    pointer-events: none;
  }

  .dashboard-home .ef-bracket::before {
    clip-path: polygon(0 0, 14px 0, 14px 2px, 2px 2px, 2px 14px, 0 14px, 0 calc(100% - 14px), 2px calc(100% - 14px), 2px calc(100% - 2px), 14px calc(100% - 2px), 14px 100%, 0 100%);
    background: var(--ef-signal);
  }

  .dashboard-home .ef-bracket::after {
    clip-path: polygon(calc(100% - 14px) 0, 100% 0, 100% 14px, calc(100% - 2px) 14px, calc(100% - 2px) 2px, calc(100% - 14px) 2px, calc(100% - 14px) calc(100% - 2px), calc(100% - 2px) calc(100% - 2px), calc(100% - 2px) calc(100% - 14px), calc(100% - 14px) calc(100% - 14px), calc(100% - 14px) 100%, 100% 100%, 100% calc(100% - 14px));
    background: var(--ef-signal);
  }

  // ---- ops-head：大标题 / kicker / 连接状态 -------------------------------
  .dashboard-home .ops-head {
    gap: 20px;
  }

  .dashboard-home .ops-kicker {
    gap: 10px;
    font-size: 11px;
    letter-spacing: 0.06em;
  }

  .dashboard-home .ops-copy h1 {
    font-size: 30px;
    font-weight: 800;
    letter-spacing: -0.04em;
    text-transform: uppercase;
  }

  .dashboard-home .ops-hint {
    font-family: var(--ef-mono);
    font-size: 12px;
    letter-spacing: 0.02em;
    color: var(--ef-ink-dim);
  }

  // 连接状态：胶囊 → 方角状态灯 + 等宽文字
  .dashboard-home .link-pill {
    height: 30px;
    border-radius: 0;
    border: 1px solid var(--ef-line);
    background: var(--ef-surface-raised);
    font-family: var(--ef-mono);
    font-size: 11px;
    line-height: 1.25;
    text-align: center;
    white-space: nowrap;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-ink-muted);
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.5);

    i {
      width: 8px;
      height: 8px;
      border-radius: 0;
      background: var(--ef-ink-muted);
      box-shadow: none;
    }

    &.is-on {
      color: var(--ef-signal);
      border-color: rgba(255, 250, 0, 0.45);

      i {
        background: #00d872;
        box-shadow: 0 0 0 1px rgba(0, 216, 114, 0.35);
        animation: efLampBlink 1.6s steps(1, end) infinite;
      }
    }
  }

  // 头部下方 1px 线 + 斜向警示条
  .dashboard-home .ef-head-rule {
    position: relative;
    height: 3px;
    margin: -6px 0 18px;
    background: var(--ef-line);
  }

  .dashboard-home .ef-head-hazard {
    position: absolute;
    left: 0;
    top: 0;
    width: 132px;
    height: 3px;
    background: repeating-linear-gradient(-45deg, var(--ef-signal) 0 6px, transparent 6px 12px);
  }

  // ---- 2. metric 卡 ------------------------------------------------------
  .dashboard-home .metric {
    border-radius: 0;
    border-color: var(--ef-line);
    background: var(--ef-surface);
    // 预留编号行，避免大号读数压到左上角编号
    padding-top: 24px;
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.55);

    &:hover {
      border-color: rgba(255, 250, 0, 0.45);
    }
  }

  // metric 卡外壳：右上角切角 + 四角括号（用 ::before/::after 画，不裁掉硬边阴影）
  .dashboard-home .ef-metric {
    --ef-cut: var(--ef-cut-sm);
  }

  .dashboard-home .ef-metric::before {
    content: '';
    position: absolute;
    inset: 3px;
    pointer-events: none;
    background:
      linear-gradient(var(--ef-signal), var(--ef-signal)) 0 0 / 12px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 0 0 / 2px 12px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 100% 0 / 12px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 100% 0 / 2px 12px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 0 100% / 12px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 0 100% / 2px 12px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 100% 100% / 12px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 100% 100% / 2px 12px no-repeat;
    // 右上切角：挖掉一个三角，露出页面底纹
    -webkit-mask:
      conic-gradient(from -45deg at 100% 0, #0000 0deg, #000 0deg 360deg),
      linear-gradient(#000 0 0);
    -webkit-mask-composite: source-in;
    mask:
      conic-gradient(from -45deg at 100% 0, #0000 0deg, #000 0deg 360deg),
      linear-gradient(#000 0 0);
    mask-composite: intersect;
  }

  .dashboard-home .metric-index {
    position: absolute;
    top: 6px;
    left: 8px;
    z-index: 1;
  }

  .dashboard-home .metric-copy {
    padding-left: 2px;
  }

  .dashboard-home .metric-label {
    font-family: var(--ef-mono);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-ink-muted);
  }

  .dashboard-home .metric strong {
    margin-top: 14px;
    font-family: var(--ef-mono);
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;
    color: var(--ef-ink);
  }

  // 图标：圆角方块 → 方形描边盒
  .dashboard-home .metric-icon {
    width: 34px;
    height: 34px;
    margin-top: 10px;
    border-radius: 0;
    border: 1px solid var(--ef-line);
    background: transparent;
    color: var(--ef-ink-dim);

    &.tone-ok {
      border-color: rgba(0, 216, 114, 0.5);
      background: transparent;
      color: #00d872;
    }

    &.tone-info {
      border-color: rgba(45, 143, 194, 0.55);
      background: transparent;
      color: #2d8fc2;
    }

    &.tone-accent {
      border-color: rgba(255, 250, 0, 0.55);
      background: transparent;
      color: var(--ef-signal);
    }
  }

  // ---- 3. 主监控区外框 ----------------------------------------------------
  .dashboard-home .ops-monitor {
    position: relative;
    border: 1px solid var(--ef-line);
    background: var(--ef-surface);
    box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.55);
  }

  // 顶部黄条 + 四角括号
  .dashboard-home .ops-monitor::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    background:
      linear-gradient(var(--ef-signal), var(--ef-signal)) 0 0 / 100% 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 4px 3px / 16px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 4px 3px / 2px 16px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) calc(100% - 4px) 3px / 16px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) calc(100% - 4px) 3px / 2px 16px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 4px calc(100% - 3px) / 16px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) 4px calc(100% - 3px) / 2px 16px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) calc(100% - 4px) calc(100% - 3px) / 16px 2px no-repeat,
      linear-gradient(var(--ef-signal), var(--ef-signal)) calc(100% - 4px) calc(100% - 3px) / 2px 16px no-repeat;
  }

  // 扫描线覆盖层
  .dashboard-home .ops-monitor::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 120px;
    z-index: 2;
    pointer-events: none;
    background: linear-gradient(180deg, rgba(255, 250, 0, 0) 0%, rgba(255, 250, 0, 0.07) 55%, rgba(255, 250, 0, 0.16) 100%);
    border-bottom: 1px solid rgba(255, 250, 0, 0.35);
    animation: efScanSweep 4.6s linear infinite;
  }

  // ---- 5. 公告 / 通报文件卡 ----------------------------------------------
  .dashboard-home .ops-notes h2 {
    font-family: var(--ef-mono);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-ink-muted);
    border-left: 3px solid var(--ef-signal);
    padding-left: 8px;
  }

  .dashboard-home .ef-note {
    position: relative;
    border-radius: 0;
    border-color: var(--ef-line);
    background: var(--ef-surface);
    // 左侧黄色装订条 + 顶部细黄线
    background-image:
      linear-gradient(var(--ef-signal), var(--ef-signal)),
      linear-gradient(rgba(255, 250, 0, 0.45), rgba(255, 250, 0, 0.45));
    background-size: 3px 100%, 100% 1px;
    background-position: 0 0, 0 0;
    background-repeat: no-repeat;
    padding: 16px 14px 12px 22px;
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.5);

    &:hover {
      border-color: rgba(255, 250, 0, 0.45);
    }
  }

  .dashboard-home .note-index {
    position: absolute;
    top: 6px;
    left: 8px;
  }

  .dashboard-home .ann-pin {
    border-radius: 0;
    background: var(--ef-signal);
    border-color: var(--ef-signal);
    color: var(--ef-on-signal);
    font-family: var(--ef-mono);
    font-size: 10px;
    letter-spacing: 0.1em;
  }

  .dashboard-home .ann-type {
    border-radius: 0;
    background: transparent;
    border-color: var(--ef-line);
    color: var(--ef-ink-dim);
    font-family: var(--ef-mono);
    font-size: 10px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .dashboard-home .ann-title {
    font-weight: 700;
    letter-spacing: -0.01em;
  }

  .dashboard-home .ann-meta time {
    font-family: var(--ef-mono);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
    color: var(--ef-ink-muted);
    opacity: 1;
  }

  @keyframes efScanSweep {
    0% {
      transform: translateY(-120px);
      opacity: 0;
    }

    12% {
      opacity: 1;
    }

    100% {
      transform: translateY(calc(100% + 120px));
      opacity: 0.9;
    }
  }

  @keyframes efLampBlink {
    0%,
    60% {
      opacity: 1;
    }

    61%,
    100% {
      opacity: 0.35;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .dashboard-home .ops-monitor::after,
    .dashboard-home .link-pill.is-on i {
      animation: none;
    }
  }
}
</style>
