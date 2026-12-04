<template>
  <div class="app-container platform-theme-page operatorlog-page">
    <div class="filter-container platform-theme-toolbar admin-list-toolbar">
      <div class="admin-list-filters">
        <el-select
          v-model="listQuery.operator_id"
          :placeholder="$t('Account.name')"
          clearable
          filterable
          class="filter-item operator-select"
          popper-class="platform-theme-select-dropdown"
        >
          <el-option
            v-for="item in employeesOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>

        <el-input
          v-model="listQuery.event_type"
          :placeholder="$t('operator_log.event_type')"
          class="filter-item search-input"
          clearable
          @keyup.enter="handleFilter"
        />

        <el-date-picker
          v-model="listQuery.daterange"
          value-format="YYYY-MM-DD"
          :single-panel="isMobile"
          popper-class="log-range-calendar"
          type="daterange"
          placeholder="日期范围"
          class="filter-item daterange-input"
        />
      </div>
      <div class="admin-list-actions">
        <el-button v-waves class="filter-item action-btn" type="primary" @click="handleFilter">
          <el-icon>
            <Search />
          </el-icon>
          {{ $t('operator_log.search') }}
        </el-button>

        <button
          type="button"
          class="toolbar-capsule"
          :class="{ 'is-active': showtable }"
          :aria-pressed="showtable"
          @click="showtable = !showtable"
        >
          <span class="capsule-indicator" />
          <span>{{ $t('device.showtable') }}</span>
        </button>
      </div>
    </div>

    <div v-if="showtable" class="table-shell table-responsive">
      <el-table
        :key="tableKey"
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%"
        @sort-change="sortChange"
      >
        <el-table-column
          :label="$t('Account.id')"
          prop="id"
          sortable="custom"
          align="center"
          min-width="80"
        >
          <template #default="scope">
            <span>{{ scope.row.id }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('operator_log.timestamp')" min-width="220" align="center">
          <template #default="scope">
            <div class="mono-cell">{{ scope.row.timestamp || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('operator_log.content')" min-width="360" align="center">
          <template #default="scope">
            <div class="content-cell">{{ scope.row.content || '--' }}</div>
          </template>
        </el-table-column>
        <el-table-column :label="$t('operator_log.event_type')" min-width="180" align="center">
          <template #default="scope">
            <el-tag
              class="event-type-tag"
              :data-ef-level="levelOf(scope.row).toUpperCase()"
            >{{ scope.row.event_type || '--' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="$t('operator_log.operator')" min-width="150" align="center">
          <template #default="scope">
            <el-tag class="operator-tag">{{ scope.row.operator || '--' }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-else v-loading="listLoading" class="log-card-grid admin-card-grid">
      <el-empty v-if="!listLoading && !list.length" />
      <article v-for="item in list" :key="item.id" class="log-card">
        <div class="log-card__header">
          <el-tag size="small" effect="dark" class="log-id-tag">#{{ item.id }}</el-tag>
          <el-tag size="small" class="operator-tag">{{ item.operator || '--' }}</el-tag>
          <el-tag
            size="small"
            class="event-type-tag"
            :data-ef-level="levelOf(item).toUpperCase()"
          >{{ item.event_type || '--' }}</el-tag>
        </div>
        <div class="log-card__body">
          <div class="log-card__timestamp">{{ item.timestamp || '--' }}</div>
          <p class="log-card__content">{{ item.content || '--' }}</p>
        </div>
      </article>
    </div>

    <pagination
      v-show="total > 0"
      v-model:page="listQuery.page"
      v-model:limit="listQuery.limit"
      class="platform-theme-pagination"
      :total="total"
      @pagination="getList"
    />
  </div>
</template>

<script>
import { fetchOperatorLogList } from '@/api/operatorlog'
import waves from '@/directive/waves'
import { fetchEmployeeList } from '@/api/employee'
import { formatDate, firstDate, lastDate } from '@/utils'
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage } from 'element-plus'
import { mapState } from 'pinia'
import { useAppStore } from '@/store/modules/app'
import { useListView } from '@/composables/useListView'

export default {
  name: 'OperatorLogPage',
  components: { Pagination },
  directives: { waves },
  setup: useListView,
  data() {
    return {
      tableKey: 0,
      list: [],
      total: 0,
      listLoading: true,
      employeesOptions: [],
      listQuery: {
        page: 1,
        limit: 10,
        sort: '+id',
        operator_id: undefined,
        event_type: '',
        daterange: [
          formatDate(firstDate(), 'yyyy-MM-dd'),
          formatDate(lastDate(), 'yyyy-MM-dd')
        ]
      }
    }
  },
  computed: {
    ...mapState(useAppStore, ['isMobile'])
  },
  created() {
    fetchEmployeeList({}).then(response => {
      this.employeesOptions = [{ id: 0, name: '未知' }, ...Object.values(response?.data?.items || {})]
    })
    this.getList()
  },
  methods: {
    getList() {
      this.listLoading = true
      fetchOperatorLogList(this.listQuery).then(response => {
        this.list = response?.data?.items || []
        this.total = response?.data?.total || 0
      }).finally(() => {
        this.listLoading = false
      })
    },
    handleFilter() {
      this.listQuery.page = 1
      this.getList()
    },
    handleModifiStatus(row, status) {
      ElMessage.success('操作成功')
      row.status = status
    },
    // 纯展示分级：仅按日志文本推断 info / warn / error，供主题级别标签着色
    levelOf(row) {
      const text = `${row?.event_type || ''} ${row?.content || ''}`.toLowerCase()
      if (/error|fail|失败|错误|异常/.test(text)) {
        return 'error'
      }
      if (/warn|警告|告警|超时/.test(text)) {
        return 'warn'
      }
      return 'info'
    },
    sortChange(data) {
      const { prop, order } = data
      if (prop === 'id') {
        this.sortByID(order)
      }
    },
    sortByID(order) {
      if (order === 'ascending') {
        this.listQuery.sort = '+id'
      } else {
        this.listQuery.sort = '-id'
      }
      this.handleFilter()
    }
  }
}
</script>

<style lang="scss" scoped>
.table-shell {
  padding: 10px;
}

.operatorlog-page {
  .mono-cell {
    color: var(--platform-ink-dim);
    font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  }

  .content-cell {
    color: var(--platform-note-text, rgba(228, 239, 255, 0.78));
    line-height: 1.6;
    word-break: break-word;
    padding: 0 8px;
    text-align: left;
  }

  .event-type-tag {
    color: var(--platform-chip-text, #bdf4ff) !important;
    border-color: var(--platform-chip-border, rgba(104, 176, 255, 0.26)) !important;
    background: var(--platform-chip-bg, linear-gradient(135deg, rgba(19, 49, 84, 0.72) 0%, rgba(13, 34, 60, 0.88) 100%)) !important;
  }

  .operator-tag {
    color: var(--action-at-text, #9effea) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.26)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(14, 77, 78, 0.26) 0%, rgba(12, 42, 67, 0.22) 100%)) !important;
  }

  :deep(.el-table td.el-table__cell) {
    padding: 12px 0;
  }

  :deep(.el-table th.el-table__cell) {
    height: 56px;
    font-weight: 700;
  }
}

.log-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
  gap: 18px;
  padding: 10px;
}

.log-card {
  border-radius: 24px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-shell);
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.08);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;

  &:hover {
    transform: translateY(-2px);
    border-color: var(--platform-border-strong);
    box-shadow: 0 20px 48px var(--platform-accent-12);
  }
}

.log-card__header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.log-card__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.log-card__timestamp {
  color: var(--platform-note-text, rgba(228, 239, 255, 0.54));
  font-size: 12px;
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
}

.log-card__content {
  color: var(--platform-ink-dim);
  line-height: 1.6;
  word-break: break-word;
  margin: 0;
}

.log-id-tag {
  color: #bdf4ff !important;
  border-color: rgba(104, 176, 255, 0.26) !important;
  background: linear-gradient(135deg, rgba(19, 49, 84, 0.72) 0%, rgba(13, 34, 60, 0.88) 100%) !important;
}

@media (max-width: 767px) {
  :global(.log-range-calendar .el-date-range-picker.single-panel) {
    width: min(322px, calc(100vw - 16px));
  }

  :global(.log-range-calendar .single-panel .el-picker-panel__body) {
    min-width: 0;
  }

  :global(.log-range-calendar .single-panel .el-picker-panel__content) {
    width: auto;
  }
}

@media (max-width: 768px) {

  .log-card-grid {
    grid-template-columns: 1fr;
    gap: 14px;
    padding: 6px 0 0;
  }

  .log-card {
    padding: 14px;
    border-radius: 18px;
    gap: 14px;
  }

  .log-card__header {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
  }

  .log-card__timestamp {
    font-size: 13px;
  }

  .log-card__content {
    font-size: 14px;
  }
}
.table-responsive { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }

/* ==========================================================================
   Endfield 终末地工业 —— 操作日志（仅 [data-theme='endfield']）
   LOG-01 为纯展示伪元素；表头等宽大写 + 黄底边、行等宽、
   级别方角标签（info #2d8fc2 / warn #fc6c00 / error #f74040）、
   时间 tabular-nums、工具栏方角、主按钮黄底黑字。接口与排序未改。
   ========================================================================== */

[data-theme='endfield'] {
  .operatorlog-page::before {
    content: 'LOG-01';
    display: block;
    margin: 0 0 12px;
    padding: 2px 0 2px 12px;
    border-left: 2px solid var(--ef-signal, #fffa00);
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.22em;
    line-height: 1.4;
    text-transform: uppercase;
    color: var(--ef-signal, #fffa00);
  }

  .operatorlog-page .filter-container {
    padding: 12px;
    border: 1px solid var(--ef-line, #383838);
    border-radius: 0;
    background: var(--ef-surface, #141414);
  }

  .operatorlog-page .filter-container :deep(.el-input__wrapper),
  .operatorlog-page .filter-container :deep(.el-select__wrapper) {
    border-radius: 0 !important;
    background: var(--ef-surface-raised, #1f1f1f) !important;
    box-shadow: 0 0 0 1px var(--ef-line, #383838) inset !important;

    &:hover {
      background: #282828 !important;
      box-shadow: 0 0 0 1px var(--ef-line-strong, #626262) inset !important;
    }

    &.is-focus {
      background: #282828 !important;
      box-shadow: 0 0 0 1px var(--ef-signal, #fffa00) inset !important;
    }
  }

  .operatorlog-page .filter-container :deep(.el-input__inner),
  .operatorlog-page .filter-container :deep(.el-range-input) {
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    letter-spacing: 0.04em;
    color: var(--ef-ink, #fafafa);
  }

  .operatorlog-page .filter-container :deep(.el-range-editor) {
    border-radius: 0 !important;
  }

  .operatorlog-page .filter-container .admin-list-actions {
    gap: 8px;
  }

  .operatorlog-page .filter-container .action-btn.el-button--primary {
    border-radius: 0;
    border-color: var(--ef-signal, #fffa00);
    background: var(--ef-signal, #fffa00);
    color: var(--ef-on-signal, #191919);
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;

    &:hover,
    &:focus {
      border-color: var(--ef-signal-pressed, #eeea00);
      background: var(--ef-signal-pressed, #eeea00);
      color: var(--ef-on-signal, #191919);
    }
  }

  .operatorlog-page .filter-container .toolbar-capsule {
    border-radius: 0;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--ef-ink-dim, #b3b3b3);
  }

  .operatorlog-page .filter-container .toolbar-capsule .capsule-indicator {
    border-radius: 0;
  }

  .operatorlog-page .table-shell :deep(.el-table) {
    --el-table-bg-color: transparent;
    --el-table-tr-bg-color: transparent;
    --el-table-border-color: var(--ef-line, #383838);
    --el-table-header-bg-color: var(--ef-surface-raised, #1f1f1f);
    --el-table-header-text-color: var(--ef-ink-muted, #626262);
    --el-table-text-color: var(--ef-ink-dim, #b3b3b3);
    --el-table-row-hover-bg-color: rgba(255, 250, 0, 0.06);
    background: transparent;
  }

  .operatorlog-page .table-shell :deep(.el-table th.el-table__cell) {
    height: 46px;
    padding: 8px 0;
    border-bottom: 1px solid var(--ef-signal, #fffa00) !important;
    background: var(--ef-surface-raised, #1f1f1f) !important;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ef-ink-muted, #626262);
  }

  .operatorlog-page .table-shell :deep(.el-table td.el-table__cell) {
    padding: 10px 0;
    border-bottom: 1px solid var(--ef-line, #383838) !important;
    background: transparent;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    color: var(--ef-ink-dim, #b3b3b3);
  }

  .operatorlog-page .table-shell :deep(.el-table .cell) {
    line-height: 1.6;
  }

  .operatorlog-page .mono-cell {
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.03em;
    color: var(--ef-signal, #fffa00);
  }

  .operatorlog-page .content-cell {
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    color: var(--ef-ink-dim, #b3b3b3);
  }

  .operatorlog-page .event-type-tag,
  .operatorlog-page .operator-tag {
    border-radius: 0 !important;
    background: transparent !important;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }

  .operatorlog-page .event-type-tag {
    border-color: var(--ef-line-strong, #626262) !important;
    color: var(--ef-ink-dim, #b3b3b3) !important;
  }

  .operatorlog-page .operator-tag {
    border-color: var(--ef-line, #383838) !important;
    color: var(--ef-ink, #fafafa) !important;
  }

  // 级别方角标签：info #2d8fc2 / warn #fc6c00 / error #f74040
  // 用 ::before + data-ef-level 生成，仅本主题出现，其它主题无任何伪元素内容。
  .operatorlog-page .event-type-tag::before {
    content: attr(data-ef-level);
    display: inline-flex;
    align-items: center;
    height: 16px;
    margin-right: 6px;
    padding: 0 5px;
    border-radius: 0;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.14em;
    line-height: 1;
    text-transform: uppercase;
    color: #141414;
    background: #2d8fc2;
  }

  .operatorlog-page .event-type-tag[data-ef-level='WARN']::before {
    background: #fc6c00;
  }

  .operatorlog-page .event-type-tag[data-ef-level='ERROR']::before {
    background: #f74040;
  }

  .operatorlog-page .log-card-grid .log-card {
    padding: 16px;
    border-radius: 0;
    border: 1px solid var(--ef-line, #383838);
    border-left: 2px solid var(--ef-signal, #fffa00);
    background: var(--ef-surface, #141414);
    box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.5);
    transition: background 0.2s ease, border-color 0.2s ease;

    &:hover {
      transform: none;
      border-color: var(--ef-line-strong, #626262);
      border-left-color: var(--ef-signal, #fffa00);
      background: rgba(255, 250, 0, 0.05);
      box-shadow: 4px 4px 0 rgba(0, 0, 0, 0.5);
    }
  }

  .operatorlog-page .log-card-grid .log-card__timestamp {
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 11px;
    letter-spacing: 0.06em;
    font-variant-numeric: tabular-nums;
    color: var(--ef-signal, #fffa00);
  }

  .operatorlog-page .log-card-grid .log-card__content {
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    line-height: 1.7;
    color: var(--ef-ink-dim, #b3b3b3);
  }

  .operatorlog-page .log-card-grid .log-id-tag {
    border-radius: 0 !important;
    border-color: var(--ef-signal, #fffa00) !important;
    background: var(--ef-signal, #fffa00) !important;
    color: var(--ef-on-signal, #191919) !important;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.08em;
  }

  .operatorlog-page .log-card-grid :deep(.el-tag) {
    border-radius: 0;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
}
</style>
