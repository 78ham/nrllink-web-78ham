<template>
  <div class="live-platform-stats" :class="{ centered }">
    <div v-for="item in statItems" :key="item.key" class="topbar-stat">
      <strong>{{ item.value }}</strong>
      <span>{{ item.label }}</span>
    </div>
  </div>
</template>

<script>
export default {
  name: 'LivePlatformStats',
  props: {
    onlineDevices: {
      type: Number,
      default: 0
    },
    connectedClients: {
      type: Number,
      default: 0
    },
    totalSubs: {
      type: Number,
      default: 0
    },
    centered: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    statItems() {
      return [
        {
          key: 'onlineDevices',
          value: this.onlineDevices,
          label: this.$t('login.onlineDevices')
        },
        {
          key: 'connectedClients',
          value: this.connectedClients,
          label: this.$t('login.onlineBrowsers')
        },
        {
          key: 'totalSubs',
          value: this.totalSubs,
          label: this.$t('login.audioSubscriptions')
        }
      ]
    }
  }
}
</script>

<style lang="scss" scoped>
.live-platform-stats {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: nowrap;
  justify-content: flex-end;
  min-width: 0;
}

.live-platform-stats.centered {
  justify-content: center;
}

.topbar-stat {
  min-width: 104px;
  padding: 12px 14px;
  border-radius: 18px;
  background: var(--platform-shell);
  border: 1px solid var(--platform-border);
  text-align: center;
  backdrop-filter: blur(8px);
}

.topbar-stat strong {
  display: block;
  font-size: 26px;
  line-height: 1.1;
  color: var(--platform-accent);
}

.topbar-stat span {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: var(--platform-ink-dim);
  white-space: nowrap;
}

@media (max-width: 767px) {
  .live-platform-stats {
    width: 100%;
    gap: 10px;
  }

  .topbar-stat {
    min-width: 0;
    flex: 1 1 0;
    padding: 12px 10px;
  }

  .topbar-stat strong {
    font-size: 24px;
  }

  .topbar-stat span {
    font-size: 11px;
  }
}
</style>

<style lang="scss">
// ===========================================================================
// 终末地工业（endfield）：读数条 → 等宽仪表读数 + 黄色分隔符 + 方角切角卡。
// 全部规则包在 [data-theme='endfield'] 内，其它主题不受影响。
// ===========================================================================
[data-theme='endfield'] {
  .live-platform-stats {
    --ef-signal: #fffa00;
    --ef-line: #383838;
    --ef-mono: 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace;
    gap: 0;
    align-items: stretch;
  }

  .live-platform-stats .topbar-stat {
    position: relative;
    min-width: 96px;
    padding: 8px 14px;
    border-radius: 0;
    border: 1px solid var(--ef-line);
    background: #141414;
    // 去掉玻璃拟态，改硬边阴影
    backdrop-filter: none;
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.5);
    text-align: left;
    // 右上切角：mask 挖角，保留硬边阴影
    -webkit-mask:
      conic-gradient(from -45deg at 100% 0, #0000 0deg, #000 0deg 360deg),
      linear-gradient(#000 0 0);
    -webkit-mask-composite: source-in;
    mask:
      conic-gradient(from -45deg at 100% 0, #0000 0deg, #000 0deg 360deg),
      linear-gradient(#000 0 0);
    mask-composite: intersect;

    // 黄色分隔符：卡片之间的斜向刻度
    & + .topbar-stat::before {
      content: '';
      position: absolute;
      top: 50%;
      left: -7px;
      width: 6px;
      height: 14px;
      transform: translateY(-50%);
      background: repeating-linear-gradient(-45deg, var(--ef-signal) 0 2px, transparent 2px 4px);
    }
  }

  .live-platform-stats .topbar-stat strong {
    font-family: var(--ef-mono);
    font-size: 22px;
    font-weight: 700;
    line-height: 1.05;
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;
    color: var(--ef-signal);
  }

  .live-platform-stats .topbar-stat span {
    margin-top: 3px;
    font-family: var(--ef-mono);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #b3b3b3;
  }

  @media (max-width: 767px) {
    .live-platform-stats .topbar-stat {
      padding: 8px 10px;
    }

    // 窄屏下卡片贴合，分隔符仍落在接缝上
    .live-platform-stats .topbar-stat + .topbar-stat {
      margin-left: -1px;
    }
  }
}
</style>
