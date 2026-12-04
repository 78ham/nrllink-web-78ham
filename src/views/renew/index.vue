<template>
  <div class="app-container platform-theme-page renew-page">
    <section class="renew-summary">
      <div>
        <p class="eyebrow">账号续费</p>
        <h2>{{ user.callsign || user.name || '--' }}</h2>
        <p class="summary-line">当前到期时间：<strong>{{ expireTime }}</strong></p>
      </div>
      <el-tag :class="expired ? 'expire-danger' : 'expire-ok'" class="expire-tag">
        {{ expired ? '已到期' : '使用中' }}
      </el-tag>
    </section>

    <el-alert
      v-if="!enabled"
      title="服务器暂未开启收费续费功能"
      type="warning"
      show-icon
      :closable="false"
      class="renew-alert"
    />

    <section class="package-grid">
      <article
        v-for="item in packages"
        :key="item.id"
        class="package-card"
        :class="{ selected: selectedPackage && selectedPackage.id === item.id }"
        @click="selectedPackage = item"
      >
        <div class="package-months">{{ item.months }}个月</div>
        <div class="package-name">{{ item.name }}</div>
        <div class="package-price">{{ formatMoney(item.price_cents) }}</div>
      </article>
    </section>

    <div class="renew-actions">
      <el-button type="primary" :disabled="!enabled || !selectedPackage" :loading="creating" @click="createOrder">
        生成微信扫码订单
      </el-button>
      <el-button :disabled="!order" :loading="querying" @click="queryOrder">
        我已支付，刷新状态
      </el-button>
    </div>

    <section v-if="order" class="pay-panel">
      <div class="qr-box">
        <img v-if="order.code_url" :src="qrImageURL" alt="微信支付二维码">
        <div v-else class="qr-empty">未返回二维码</div>
      </div>
      <div class="order-info">
        <h3>微信扫码支付</h3>
        <p>订单号：{{ order.out_trade_no }}</p>
        <p>金额：{{ formatMoney(order.amount_cents) }}</p>
        <p>状态：{{ order.status === 'SUCCESS' ? '支付成功' : '待支付' }}</p>
        <p v-if="order.expire_after">续费后到期：{{ order.expire_after }}</p>
      </div>
    </section>
  </div>
</template>

<script>
import { ElMessage } from 'element-plus'
import { getBillingInfo, createBillingOrder, queryBillingOrder } from '@/api/billing'

export default {
  name: 'RenewPage',
  data() {
    return {
      enabled: false,
      user: {},
      packages: [],
      selectedPackage: null,
      order: null,
      creating: false,
      querying: false,
      pollTimer: null
    }
  },
  computed: {
    expireTime() {
      return this.user.expire_time || '未设置'
    },
    expired() {
      if (!this.user.expire_time) return false
      return new Date(this.user.expire_time.replace(' ', 'T')).getTime() <= Date.now()
    },
    qrImageURL() {
      return `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data=${encodeURIComponent(this.order.code_url)}`
    }
  },
  created() {
    this.loadInfo()
  },
  beforeUnmount() {
    this.stopPolling()
  },
  methods: {
    async loadInfo() {
      const res = await getBillingInfo()
      const data = res.data || {}
      this.enabled = !!data.enabled
      this.user = data.user || {}
      this.packages = data.packages || []
      this.selectedPackage = this.packages[0] || null
    },
    formatMoney(cents) {
      return `¥${((Number(cents) || 0) / 100).toFixed(2)}`
    },
    async createOrder() {
      if (!this.selectedPackage) return
      this.creating = true
      try {
        const res = await createBillingOrder({ package_id: this.selectedPackage.id })
        this.order = res.data
        this.startPolling()
      } finally {
        this.creating = false
      }
    },
    async queryOrder() {
      if (!this.order) return
      this.querying = true
      try {
        const res = await queryBillingOrder({ out_trade_no: this.order.out_trade_no })
        this.order = res.data
        if (this.order.status === 'SUCCESS') {
          ElMessage.success('续费成功')
          this.stopPolling()
          this.loadInfo()
        }
      } finally {
        this.querying = false
      }
    },
    startPolling() {
      this.stopPolling()
      this.pollTimer = window.setInterval(() => {
        this.queryOrder()
      }, 5000)
    },
    stopPolling() {
      if (this.pollTimer) {
        window.clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    }
  }
}
</script>

<style scoped lang="scss">
.renew-page {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.renew-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 24px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-shell);

  h2 {
    margin: 4px 0 10px;
    font-size: 28px;
    color: var(--platform-ink);
  }
}

.eyebrow,
.summary-line,
.order-info p {
  margin: 0;
  color: var(--platform-note-text, rgba(228, 239, 255, 0.72));
}

.expire-tag {
  min-width: 88px;
  justify-content: center;
  font-weight: 700;
}

.expire-ok {
  color: #9effea !important;
  border-color: rgba(54, 240, 203, 0.34) !important;
  background: rgba(17, 89, 80, 0.28) !important;
}

.expire-danger {
  color: #ffb7c8 !important;
  border-color: rgba(255, 116, 145, 0.32) !important;
  background: rgba(89, 28, 45, 0.28) !important;
}

.renew-alert {
  margin: 0;
}

.package-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 16px;
}

.package-card {
  min-height: 150px;
  padding: 20px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-shell);
  cursor: pointer;
  transition: border-color 0.2s ease, transform 0.2s ease;

  &.selected,
  &:hover {
    border-color: rgba(54, 240, 203, 0.52);
    transform: translateY(-1px);
  }
}

.package-months {
  color: var(--platform-ink);
  font-size: 24px;
  font-weight: 800;
}

.package-name {
  margin-top: 10px;
  color: var(--platform-note-text, rgba(228, 239, 255, 0.72));
}

.package-price {
  margin-top: 18px;
  color: #9effea;
  font-size: 22px;
  font-weight: 800;
}

.renew-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.pay-panel {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 24px;
  align-items: center;
  padding: 24px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-shell);
}

.qr-box {
  width: 280px;
  height: 280px;
  display: grid;
  place-items: center;
  background: #fff;

  img {
    width: 260px;
    max-width: 100%;
    height: auto;
    aspect-ratio: 1;
  }
}

.qr-empty {
  color: #475569;
}

.order-info h3 {
  margin: 0 0 16px;
  color: var(--platform-ink);
}

@media (max-width: 720px) {
  .renew-summary,
  .pay-panel {
    grid-template-columns: 1fr;
    flex-direction: column;
    align-items: flex-start;
  }

  .qr-box {
    width: 100%;
    max-width: 280px;
    height: auto;
    padding: 10px;
    aspect-ratio: 1;
  }
}

/* ==========================================================================
   ENDFIELD INDUSTRIAL — 续费页（仅 [data-theme='endfield']，支付逻辑未改动）
   ========================================================================== */

[data-theme='endfield'] .renew-page {
  gap: 18px;

  .renew-summary {
    position: relative;
    padding: 22px 24px;
    background: var(--ef-surface, #141414);
    border: 1px solid var(--ef-line, #383838);
    clip-path: polygon(0 0, calc(100% - var(--ef-cut, 10px)) 0, 100% var(--ef-cut, 10px), 100% 100%, var(--ef-cut, 10px) 100%, 0 calc(100% - var(--ef-cut, 10px)));

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 3px;
      bottom: 0;
      background: var(--ef-signal, #fffa00);
    }

    h2 {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 30px;
      font-weight: 800;
      letter-spacing: -0.04em;
      text-transform: uppercase;
      color: var(--ef-ink, #fafafa);
    }
  }

  .eyebrow {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 10px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-signal, #fffa00);
  }

  .summary-line {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 12px;
    letter-spacing: 0.04em;
    color: var(--ef-ink-dim, #b3b3b3);

    strong {
      color: var(--ef-ink, #fafafa);
    }
  }

  .expire-tag {
    border-radius: 2px !important;
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  .expire-ok {
    color: #00d872 !important;
    border-color: rgba(0, 216, 114, 0.45) !important;
    background: rgba(0, 216, 114, 0.1) !important;
  }

  .expire-danger {
    color: #f74040 !important;
    border-color: rgba(247, 64, 64, 0.45) !important;
    background: rgba(247, 64, 64, 0.1) !important;
  }

  .package-card {
    position: relative;
    min-height: 168px;
    padding: 20px 20px 22px;
    background: var(--ef-surface, #141414);
    border: 1px solid var(--ef-line, #383838);
    border-radius: 0;
    clip-path: polygon(0 0, calc(100% - var(--ef-cut, 10px)) 0, 100% var(--ef-cut, 10px), 100% 100%, 0 100%);
    transition: border-color 0.2s ease, background 0.2s ease;

    &:hover {
      transform: none;
      border-color: var(--ef-line-strong, #626262);
      background: var(--ef-surface-raised, #1f1f1f);
    }

    &.selected {
      border-color: var(--ef-signal, #fffa00);
      background: var(--ef-surface-raised, #1f1f1f);
      box-shadow: 0 0 0 1px var(--ef-signal, #fffa00) inset;

      /* 选中态：顶部斜向警示条 */
      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 3px;
        background: repeating-linear-gradient(135deg, var(--ef-signal, #fffa00) 0 8px, transparent 8px 16px);
      }

      /* 选中态：右上角黄色角标 */
      &::after {
        content: 'SELECTED';
        position: absolute;
        top: 0;
        right: 0;
        padding: 3px 8px;
        background: var(--ef-signal, #fffa00);
        color: var(--ef-on-signal, #191919);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
        font-size: 9px;
        font-weight: 800;
        letter-spacing: 0.14em;
      }
    }
  }

  .package-months {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-ink-muted, #626262);
  }

  .package-name {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 16px;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: var(--ef-ink, #fafafa);
  }

  .package-price {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 30px;
    font-weight: 800;
    letter-spacing: -0.04em;
    color: var(--ef-signal, #fffa00);
  }

  .renew-actions {
    .el-button {
      border-radius: 2px;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .el-button--primary {
      background: var(--ef-signal, #fffa00);
      border-color: var(--ef-signal, #fffa00);
      color: var(--ef-on-signal, #191919);

      &:hover,
      &:focus {
        background: var(--ef-signal-pressed, #eeea00);
        border-color: var(--ef-signal-pressed, #eeea00);
        color: var(--ef-on-signal, #191919);
      }

      &.is-disabled {
        background: var(--ef-surface-raised, #1f1f1f);
        border-color: var(--ef-line, #383838);
        color: var(--ef-ink-muted, #626262);
      }
    }
  }

  .pay-panel {
    position: relative;
    background: var(--ef-surface, #141414);
    border: 1px solid var(--ef-line, #383838);
    clip-path: polygon(0 0, calc(100% - var(--ef-cut-lg, 16px)) 0, 100% var(--ef-cut-lg, 16px), 100% 100%, var(--ef-cut-lg, 16px) 100%, 0 calc(100% - var(--ef-cut-lg, 16px)));
  }

  .qr-box {
    background: #fafafa;
    border: 1px solid var(--ef-line-strong, #626262);
    border-radius: 0;
    padding: 10px;
    box-sizing: content-box;
  }

  .qr-empty {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 12px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-ink-muted, #626262);
  }

  .order-info {
    h3 {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 18px;
      font-weight: 800;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: var(--ef-ink, #fafafa);
    }

    p {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.04em;
      color: var(--ef-ink-dim, #b3b3b3);
      line-height: 2;
    }
  }
}
</style>
