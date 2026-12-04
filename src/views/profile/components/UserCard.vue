<template>
  <el-card class="platform-theme-card profile-user-card">
    <template #header>
      <div class="card-header" :data-ef-id="user.id || '0000'">
        <span>个人信息</span>
      </div>
    </template>

    <div class="user-profile">
      <div class="box-center">
        <pan-thumb :image="user.avatar" :height="'100px'" :width="'100px'" :hoverable="false">
          <div>Hello</div>
          {{ user.role }}
        </pan-thumb>
      </div>
      <div class="box-center">
        <div class="user-name text-center">{{ user.name }}</div>
        <div
          class="user-role text-center text-muted"
          :data-ef-callsign="user.callsign || '--'"
        >{{ $filters.uppercaseFirst(user.role) }}</div>
      </div>
    </div>

    <!-- <div class="user-bio">
      <div class="user-education user-bio-section">
        <div class="user-bio-section-header"><svg-icon icon-class="education" /><span>教育经历</span></div>
        <div class="user-bio-section-body">
          <div class="text-muted">
            好好学习，努力工作
          </div>
        </div>
      </div>

    </div> -->
  </el-card>
</template>

<script>
import PanThumb from '@/components/PanThumb/index.vue'

export default {
  components: { PanThumb },
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          name: '',
          email: '',
          avatar: '',
          roles: ''
        }
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.profile-user-card {
  :deep(.el-card__header) {
    background: transparent !important;
    border-bottom: 1px solid var(--platform-border-light);
  }

  :deep(.el-card__body) {
    background: transparent !important;
    padding: 28px 24px;
  }
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--platform-ink);
  font-weight: 700;
}

.box-center {
  margin: 0 auto;
  display: table;
}

.text-muted {
  color: var(--platform-ink-dim);
}

.user-profile {
  .user-name {
    color: var(--platform-ink);
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .box-center {
    padding-top: 12px;
  }

  .user-role {
    padding-top: 10px;
    font-weight: 500;
    font-size: 14px;
  }
}

/* ==========================================================================
   Endfield 终末地工业 —— 工业 ID 证卡（仅 [data-theme='endfield']）
   方角 / 左上黄色编号 / 等宽呼号 / 2px 黄边方形头像 / 右上切角 / 底部条码细纹。
   编号来自 data-ef-id 纯展示属性，未改数据流与校验。
   ========================================================================== */

[data-theme='endfield'] {
  .profile-user-card {
    position: relative;
    overflow: hidden;
    border-radius: 0;
    border: 1px solid var(--ef-line, #383838);
    background: var(--ef-surface, #141414) !important;
    box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.5);

    // 右上切角（页面底色三角 + 黄色斜线）
    &::after {
      content: '';
      position: absolute;
      top: 0;
      right: 0;
      width: 18px;
      height: 18px;
      background: linear-gradient(
        225deg,
        var(--platform-shell, #0a0a0a) 0 48%,
        var(--ef-signal, #fffa00) 48% 56%,
        transparent 56% 100%
      );
      pointer-events: none;
    }

    :deep(.el-card__header) {
      padding: 14px 20px 12px;
      border-bottom: 1px solid var(--ef-line, #383838) !important;
      background: var(--ef-surface-raised, #1f1f1f) !important;
    }

    :deep(.el-card__body) {
      position: relative;
      padding: 22px 20px 16px !important;

      // 底部条码式细纹
      &::after {
        content: '';
        display: block;
        height: 12px;
        margin-top: 18px;
        opacity: 0.5;
        background-image: repeating-linear-gradient(
          90deg,
          var(--ef-ink-dim, #b3b3b3) 0 1px,
          transparent 1px 3px,
          var(--ef-ink-dim, #b3b3b3) 3px 5px,
          transparent 5px 8px,
          var(--ef-ink-dim, #b3b3b3) 8px 9px,
          transparent 9px 13px
        );
      }
    }
  }

  .profile-user-card .card-header {
    position: relative;
    justify-content: flex-start;
    padding-left: 58px;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ef-ink, #fafafa);

    // 左上黄色编号
    &::before {
      content: 'USR-' attr(data-ef-id);
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      padding: 2px 5px;
      background: var(--ef-signal, #fffa00);
      color: var(--ef-on-signal, #191919);
      font-family: var(--ef-mono, ui-monospace, monospace);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
      line-height: 1.2;
      font-variant-numeric: tabular-nums;
    }
  }

  .profile-user-card .user-profile .box-center:first-child {
    padding-top: 0;
  }

  // 头像：方形 + 2px 黄边
  .profile-user-card .user-profile .pan-item {
    border-radius: 0;
    overflow: hidden;
    box-shadow: 0 0 0 2px var(--ef-signal, #fffa00);
  }

  .profile-user-card .user-profile .pan-item :deep(.pan-thumb),
  .profile-user-card .user-profile .pan-item :deep(.pan-info) {
    border-radius: 0;
  }

  .profile-user-card .user-profile .pan-item :deep(.pan-thumb) {
    filter: grayscale(0.12) contrast(1.05);
  }

  // 呼号：等宽大字
  .profile-user-card .user-profile .user-name {
    position: relative;
    padding-top: 16px;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 24px;
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
    text-transform: uppercase;
    color: var(--ef-ink, #fafafa);

    &::before {
      content: 'CALLSIGN';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      text-align: center;
      font-size: 9px;
      font-weight: 600;
      letter-spacing: 0.24em;
      color: var(--ef-ink-muted, #626262);
    }
  }

  .profile-user-card .user-profile .user-role {
    padding-top: 8px;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ef-signal, #fffa00);

    // 真实呼号（data 属性 → 仅本主题显示的等宽副行）
    &::before {
      content: attr(data-ef-callsign);
      display: inline-block;
      margin-right: 8px;
      padding-right: 8px;
      border-right: 1px solid var(--ef-line-strong, #626262);
      font-weight: 700;
      letter-spacing: 0.1em;
      color: var(--ef-ink-dim, #b3b3b3);
    }
  }
}
</style>
