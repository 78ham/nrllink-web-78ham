<template>
  <div :class="{'hidden':hidden}" class="pagination-container">
    <el-pagination
      v-model:current-page="currentPage"
      v-model:page-size="pageSize"
      :background="background"
      :layout="resolvedLayout"
      :pager-count="compact ? 5 : 7"
      :page-sizes="pageSizes"
      popper-class="platform-theme-select-dropdown"
      :total="total"
      v-bind="$attrs"
      @size-change="handleSizeChange"
      @current-change="handleCurrentChange"
    />
  </div>
</template>

<script>
export default {
  name: 'Pagination',
  props: {
    total: {
      required: true,
      type: Number
    },
    page: {
      type: Number,
      default: 1
    },
    limit: {
      type: Number,
      default: 20
    },
    pageSizes: {
      type: Array,
      default() {
        return [10, 20, 30, 50]
      }
    },
    layout: {
      type: String,
      default: 'total, sizes, prev, pager, next, jumper'
    },
    background: {
      type: Boolean,
      default: true
    },
    autoScroll: {
      type: Boolean,
      default: true
    },
    hidden: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      compact: false
    }
  },
  computed: {
    resolvedLayout() {
      return this.compact ? this.layout.split(',').map(part => part.trim()).filter(part => part !== 'jumper').join(', ') : this.layout
    },
    currentPage: {
      get() {
        return this.page
      },
      set(val) {
        this.$emit('update:page', val)
      }
    },
    pageSize: {
      get() {
        return this.limit
      },
      set(val) {
        this.$emit('update:limit', val)
      }
    }
  },
  mounted() {
    this.observer = new ResizeObserver(([entry]) => {
      this.compact = entry.contentRect.width < 680
    })
    this.observer.observe(this.$el)
  },
  beforeUnmount() {
    this.observer.disconnect()
  },
  methods: {
    scrollToTop() {
      if (this.autoScroll) {
        const container = this.$el.closest('.app-main') || window
        container.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    handleSizeChange(val) {
      this.$emit('pagination', { page: this.currentPage, limit: val })
      this.scrollToTop()
    },
    handleCurrentChange(val) {
      this.$emit('pagination', { page: val, limit: this.pageSize })
      this.scrollToTop()
    }
  }
}
</script>

<style scoped>
.pagination-container {
  container-type: inline-size;
  background: transparent;
  padding: 32px 16px;
}
.pagination-container.hidden {
  display: none;
}
.pagination-container :deep(.el-pagination) {
  max-width: 100%;
  flex-wrap: wrap;
  justify-content: flex-end;
  row-gap: 8px;
}

@container (max-width: 679px) {
  .pagination-container :deep(.el-pagination) {
    justify-content: center;
  }

  .pagination-container :deep(.el-pagination__sizes) {
    margin-inline: 4px;
  }
}

/* ==========================================================================
   Endfield 终末地工业主题 —— 分页
   仅 [data-theme='endfield'] 生效，不改动默认外观。
   ========================================================================== */
[data-theme='endfield'] .pagination-container {
  padding: 24px 16px 20px;
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination) {
  --el-pagination-bg-color: transparent;
  --el-pagination-text-color: var(--ef-ink-dim, #b3b3b3);
  --el-pagination-button-disabled-color: var(--ef-ink-muted, #626262);
  font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination__total) {
  font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.03em;
  color: var(--ef-ink-dim, #b3b3b3);
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination button.btn-prev),
[data-theme='endfield'] .pagination-container :deep(.el-pagination button.btn-next) {
  border-radius: 0;
  background: transparent;
  border: 1px solid var(--ef-line, #383838);
  color: var(--ef-ink-dim, #b3b3b3);
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination button.btn-prev:hover),
[data-theme='endfield'] .pagination-container :deep(.el-pagination button.btn-next:hover) {
  color: var(--ef-signal, #fffa00);
  border-color: var(--ef-line-strong, #626262);
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination .el-pager li) {
  border-radius: 0;
  margin: 0 3px;
  border: 1px solid var(--ef-line, #383838);
  background: transparent;
  color: var(--ef-ink-dim, #b3b3b3);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.03em;
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination .el-pager li:hover) {
  color: var(--ef-signal, #fffa00);
  border-color: var(--ef-line-strong, #626262);
}

/* 当前页：黄底黑字 */
[data-theme='endfield'] .pagination-container :deep(.el-pagination .el-pager li.is-active) {
  background: var(--ef-signal, #fffa00) !important;
  color: var(--ef-on-signal, #191919) !important;
  border-color: var(--ef-signal, #fffa00);
  font-weight: 700;
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination__sizes .el-select__wrapper),
[data-theme='endfield'] .pagination-container :deep(.el-pagination__jumpsize .el-input__wrapper),
[data-theme='endfield'] .pagination-container :deep(.el-pagination__jump .el-input__wrapper) {
  border-radius: 0;
  box-shadow: 0 0 0 1px var(--ef-line, #383838) inset !important;
  background: var(--ef-surface-raised, #1f1f1f) !important;
}

[data-theme='endfield'] .pagination-container :deep(.el-pagination__jump .el-input__inner),
[data-theme='endfield'] .pagination-container :deep(.el-pagination__jumpsize .el-input__inner),
[data-theme='endfield'] .pagination-container :deep(.el-select__selected-item) {
  font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
}
</style>
