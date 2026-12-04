<template>
  <div class="profile-timeline">
    <el-timeline>
      <el-timeline-item
        v-for="(item,index) of list"
        :key="index"
        :timestamp="item.timestamp"
        placement="top"
      >
        <el-card class="timeline-entry-card">
          <h4>{{ item.event_type }}</h4>
          <p>{{ item.content }}</p>
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>

<script>
import { fetchOperatorLogList } from '@/api/operatorlog'
// import { mapGetters } from 'vuex'

export default {
  props: {
    user: {
      type: Object,
      default: () => {
        return {
          id: '',
          name: '',
          email: '',
          phone: '',
          callsign: '',
          password: ''
        }
      }
    }
  },
  data() {
    return {
      list: [],
      listLoding: false,
      listQuery: {
        page: 1,
        limit: 5
      }
    }
  },

  created() {
    this.getList()
  },

  methods: {
    getList() {
      //  console.log(this.user)
      this.listLoading = true
      fetchOperatorLogList({ operator_id: this.user.id, limit: 25, page: 1 }).then(response => {
        this.list = response?.data?.items || []
      }).finally(() => {
        this.listLoading = false
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.profile-timeline {
  :deep(.el-timeline-item__timestamp) {
    color: var(--platform-ink-dim);
  }

  :deep(.el-timeline-item__node) {
    background: linear-gradient(180deg, var(--platform-accent) 0%, var(--platform-accent-2) 100%);
    box-shadow: 0 0 0 4px var(--platform-accent-10);
  }

  :deep(.el-timeline-item__tail) {
    border-left-color: var(--platform-border-light);
  }
}

.timeline-entry-card {
  border-radius: 20px;
  background: var(--platform-shell) !important;
  border: 1px solid var(--platform-border) !important;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.22) !important;

  :deep(.el-card__body) {
    background: transparent !important;
    padding: 18px 20px;
  }

  h4 {
    margin: 0 0 10px;
    color: var(--platform-ink);
    font-size: 16px;
    font-weight: 700;
  }

  p {
    margin: 0;
    color: var(--platform-ink-dim);
    line-height: 1.6;
  }
}

/* ==========================================================================
   Endfield 终末地工业 —— 操作时间线（仅 [data-theme='endfield']）
   终端日志感：等宽时间、左侧 2px 黄色节点线、方角条目、hover 淡黄底。
   ========================================================================== */

[data-theme='endfield'] {
  .profile-timeline :deep(.el-timeline-item__tail) {
    border-left: 2px solid var(--ef-signal, #fffa00);
    opacity: 0.4;
  }

  .profile-timeline :deep(.el-timeline-item__node) {
    border-radius: 0;
    background: var(--ef-signal, #fffa00);
    box-shadow: 0 0 0 3px #0a0a0a, 0 0 0 4px rgba(255, 250, 0, 0.35);
  }

  .profile-timeline :deep(.el-timeline-item__timestamp) {
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.08em;
    font-variant-numeric: tabular-nums;
    text-transform: uppercase;
    color: var(--ef-signal, #fffa00) !important;
  }

  .profile-timeline :deep(.el-timeline-item__timestamp.is-top) {
    margin-bottom: 6px;
  }

  .profile-timeline .timeline-entry-card {
    border-radius: 0;
    border: 1px solid var(--ef-line, #383838) !important;
    border-left: 2px solid var(--ef-signal, #fffa00) !important;
    background: var(--ef-surface, #141414) !important;
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.45) !important;
    transition: background 0.2s ease, border-color 0.2s ease;

    &:hover {
      border-color: var(--ef-line-strong, #626262) !important;
      border-left-color: var(--ef-signal, #fffa00) !important;
      background: rgba(255, 250, 0, 0.06) !important;
    }

    :deep(.el-card__body) {
      padding: 14px 16px;
    }

    h4 {
      margin: 0 0 8px;
      font-family: var(--ef-mono, ui-monospace, monospace);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ef-signal, #fffa00);
    }

    p {
      font-family: var(--ef-mono, ui-monospace, monospace);
      font-size: 12px;
      line-height: 1.7;
      letter-spacing: 0.01em;
      color: var(--ef-ink-dim, #b3b3b3);
    }
  }
}
</style>
