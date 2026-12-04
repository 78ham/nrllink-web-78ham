<template>
  <div class="app-container platform-theme-page relay-page">
    <div class="filter-container platform-theme-toolbar">

      <el-input
        v-model="listQuery.name"
        :placeholder="$t('relay.name')"
        class="filter-item search-input"
        clearable
        @keyup.enter="handleFilter"
      />
      <el-input
        v-model="listQuery.ower_callsign"
        :placeholder="$t('relay.ower_callsign')"
        class="filter-item owner-input"
        clearable
        @keyup.enter="handleFilter"
      />

      <el-button
        v-waves
        class="filter-item action-btn"
        type="primary"
        @click="handleFilter"
      >
        <el-icon>
          <Search />
        </el-icon>
        {{ $t('Account.search') }}
      </el-button>

      <el-button
        class="filter-item action-btn action-btn-secondary"
        type="primary"
        @click="handleCreate"
      >
        <el-icon>
          <Edit />
        </el-icon>
        {{ $t('employee.add') }}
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

    <div v-if="showtable" class="table-shell table-responsive">
      <el-table
        :key="tableKey"
        v-loading="listLoading"
        :data="list"
        border
        fit
        highlight-current-row
        style="width: 100%;"
        @sort-change="sortChange"
      >
        <el-table-column
          :label="$t('Account.id')"
          prop="id"
          sortable="custom"
          align="center"
          min-width="80"
          class-name="ef-mono"
        >
          <template #default="scope">
            <span>{{ scope.row.id }}</span>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('relay.name')"
          min-width="150"
          align="center"
        >
          <template #default="scope">
            <div class="relay-name-cell">
              <span>{{ scope.row.name || '--' }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('relay.up_freq')"
          min-width="110"
          align="center"
        >
          <template #default="scope">
            <div class="freq-pill">
              <span>{{ scope.row.up_freq || '--' }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('relay.down_freq')"
          min-width="110"
          align="center"
        >
          <template #default="scope">
            <div class="freq-pill">
              <span>{{ scope.row.down_freq || '--' }}</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column
          label="发射哑音"
          min-width="110"
          align="center"
        >
          <template #default="scope">
            <el-tag class="tone-tag">{{ ValueFilter(scope.row.send_ctss, ctcssOptions) || '--' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column
          label="接收哑音"
          min-width="110"
          align="center"
        >
          <template #default="scope">
            <el-tag class="tone-tag">{{ ValueFilter(scope.row.recive_ctss, ctcssOptions) || '--' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('relay.ower_callsign')"
          min-width="150"
          align="center"
        >
          <template #default="scope">
            <el-tag class="owner-tag">{{ scope.row.ower_callsign || '--' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('device.status')"
          min-width="110"
          align="center"
        >
          <template #default="scope">
            <el-tag :class="relayStatusClass(scope.row.status)" class="relay-status-tag">
              {{ relayStatusLabel(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('device.createTime')"
          min-width="160"
          align="center"
          class-name="ef-mono"
        >
          <template #default="scope">
            <span>{{ parseTime(scope.row.create_time) || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('device.updateTime')"
          min-width="160"
          align="center"
          class-name="ef-mono"
        >
          <template #default="scope">
            <span>{{ parseTime(scope.row.update_time) || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('relay.note')"
          min-width="180px"
          align="center"
        >
          <template #default="scope">
            <div class="note-cell">{{ scope.row.note || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('device.active')"
          min-width="200"
          align="center"
          class-name="small-padding fixed-width"
        >
          <template #default="{row}">
            <el-button
              v-if="checkPermission(['admin']) || row.ower_callsign === callsign "
              size="small"
              type="primary"
              plain
              class="compact-btn relay-edit-btn"
              @click="handleUpdate(row)"
            >{{ $t('device.edit') }}</el-button>

            <el-button
              v-if="checkPermission(['admin'])"
              size="small"
              type="danger"
              plain
              class="compact-btn relay-delete-btn"
              @click="handleDelete(row)"
            >{{ $t('device.delete') }}</el-button>

          </template>
        </el-table-column>

      </el-table>
    </div>

    <div v-else v-loading="listLoading" class="relay-card-grid">
      <el-empty v-if="!list.length && !listLoading" />
      <article
        v-for="item in list"
        :key="item.id"
        class="relay-card"
      >
        <div class="relay-card__header">
          <div class="relay-card__headline">
            <el-tag size="small" effect="dark" class="relay-id-tag">#{{ item.id }}</el-tag>
            <h3>{{ item.name || '--' }}</h3>
          </div>
          <el-tag :class="relayStatusClass(item.status)" class="relay-status-tag">
            {{ relayStatusLabel(item.status) }}
          </el-tag>
        </div>

        <div class="relay-card__meta">
          <div class="relay-meta-pill">
            <span class="relay-meta-label">{{ $t('relay.up_freq') }}</span>
            <strong>{{ item.up_freq || '--' }}</strong>
          </div>
          <div class="relay-meta-pill">
            <span class="relay-meta-label">{{ $t('relay.down_freq') }}</span>
            <strong>{{ item.down_freq || '--' }}</strong>
          </div>
        </div>

        <div class="relay-card__body">
          <div class="relay-card__row">
            <span class="relay-card__label">发射哑音</span>
            <el-tag class="tone-tag">{{ ValueFilter(item.send_ctss, ctcssOptions) || '--' }}</el-tag>
          </div>
          <div class="relay-card__row">
            <span class="relay-card__label">接收哑音</span>
            <el-tag class="tone-tag">{{ ValueFilter(item.recive_ctss, ctcssOptions) || '--' }}</el-tag>
          </div>
          <div class="relay-card__row">
            <span class="relay-card__label">{{ $t('relay.ower_callsign') }}</span>
            <el-tag class="owner-tag">{{ item.ower_callsign || '--' }}</el-tag>
          </div>
          <div class="relay-card__row">
            <span class="relay-card__label">{{ $t('device.createTime') }}</span>
            <span class="relay-card__value">{{ parseTime(item.create_time) || '--' }}</span>
          </div>
          <div class="relay-card__row">
            <span class="relay-card__label">{{ $t('device.updateTime') }}</span>
            <span class="relay-card__value">{{ parseTime(item.update_time) || '--' }}</span>
          </div>
          <div class="relay-card__row relay-card__row--stack">
            <span class="relay-card__label">{{ $t('relay.note') }}</span>
            <p class="relay-card__note">{{ item.note || '--' }}</p>
          </div>
        </div>

        <div v-if="checkPermission(['admin']) || item.ower_callsign === callsign" class="relay-card__actions">
          <el-button
            size="small"
            type="primary"
            plain
            class="compact-btn relay-edit-btn"
            @click="handleUpdate(item)"
          >{{ $t('device.edit') }}</el-button>

          <el-button
            v-if="checkPermission(['admin'])"
            size="small"
            type="danger"
            plain
            class="compact-btn relay-delete-btn"
            @click="handleDelete(item)"
          >{{ $t('device.delete') }}</el-button>
        </div>
      </article>
    </div>

    <el-dialog
      v-model="dialogFormVisible"
      :title="textMap[dialogStatus]"
      width="min(42rem, calc(100% - 2rem))"
      class="platform-theme-dialog relay-dialog"
    >
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        :label-position="device === 'mobile' ? 'top' : 'right'"
        label-width="140px"
        class="relay-form"
      >

        <el-form-item
          :label="$t('relay.name')"
          prop="name"
        >
          <el-input v-model="temp.name" />
        </el-form-item>

        <el-form-item
          :label="$t('relay.up_freq')"
          prop="up_freq"
        >
          <el-input v-model="temp.up_freq" />
        </el-form-item>

        <el-form-item
          :label="$t('relay.down_freq')"
          prop="down_freq"
        >
          <el-input v-model="temp.down_freq" />
        </el-form-item>

        <el-form-item label="接收哑音:" prop="recive_cxcss">
          <el-select
            v-model="temp.recive_ctss"
            popper-class="platform-theme-select-dropdown"
          >
            <el-option
              v-for="item in ctcssOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="发射哑音:" prop="send_cxcss">
          <el-select
            v-model="temp.send_ctss"
            popper-class="platform-theme-select-dropdown"
          >
            <el-option
              v-for="item in ctcssOptions"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('group.note')" prop="name">
          <el-input v-model="temp.note" />
        </el-form-item>

      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{ $t('employee.cancel') }}</el-button>
          <el-button
            type="primary"
            @click="dialogStatus==='create'?createData():updateData()"
          >{{ $t('employee.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>

  </div>
</template>

<script>
import {
  fetchRelayList,
  createRelay,
  updateRelay,
  deleteRelay
} from '@/api/relay'
import { ctcssOptions } from '@/utils/ctcss'
// import { fetchDeviceList } from '@/api/device'
// import permission from '@/directive/permission/index.js' // 权限判断指令
import checkPermission from '@/utils/permission' // 权限判断函数

import waves from '@/directive/waves' // waves directive
import { parseTime, ValueFilter } from '@/utils'
import { ServerTypeOptions } from '@/utils/system'
import { ElMessage } from 'element-plus'
import { useListView } from '@/composables/useListView'
import { createCrudListMethods } from '@/composables/useCrudList'
// import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import { mapState } from 'pinia'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'

export default {
  // keep-alive include 按组件名精确匹配 cachedViews 中的路由名，必须与路由 name 一致
  // eslint-disable-next-line vue/component-definition-name-casing
  name: 'relay',
  directives: { waves },
  setup: useListView,
  data() {
    return {
      tableKey: 0,
      list: [],
      devicesOptions: [],
      ServerTypeOptions,
      ctcssOptions,

      activeName: 'first',
      total: 0,
      listLoading: false,
      listQuery: {
        name: '',
        ower_callsign: '',
        page: 1
      },
      temp: {
        id: undefined,
        name: ''
      },

      dialogFormVisible: false,

      dialogTimeLineVisible: false,
      dialogTimeLineChartVisible: false,
      dialogStatus: '',
      textMap: {
        update: 'Edit',
        create: 'Create'
      },

      rules: {},
      downloadLoading: false,
      uploadLoading: false
    }
  },
  computed: {
    ...mapState(useAppStore, ['device']),
    ...mapState(useUserStore, ['callsign'])
  },

  created() {
    this.getList()
  },

  methods: {
    checkPermission,
    fetchRelayList,
    createRelay,
    updateRelay,
    deleteRelay,
    ValueFilter,
    parseTime,
    ...createCrudListMethods({
      fetchList: fetchRelayList,
      download: {
        headers: ['ID', '频点名称', '上行频率', '下行频率', '发射亚音频', '接收亚音频'],
        fields: ['id', 'name', 'up_freq', 'down_freq', 'send_cxcss', 'recive_cxcss'],
        filename: 'relay-list'
      },
      remove: deleteRelay,
      afterRemove: 'splice',
      confirmText: '此操作将永久删除该频点, 是否继续?',
      cancelledText: '已取消删除',
      removedText: '操作完成'
    }),
    relayStatusLabel(status) {
      if (status === 1 || status === '1' || status === true) return this.$t('relay.enabled')
      if (status === 0 || status === '0' || status === false) return this.$t('relay.disabled')
      if (status === 'online') return this.$t('device.online')
      if (status === 'offline') return this.$t('device.offline')
      return status ?? '--'
    },
    relayStatusClass(status) {
      if (status === 1 || status === '1' || status === true || status === 'online') return 'status-online'
      if (status === 0 || status === '0' || status === false || status === 'offline') return 'status-offline'
      return 'status-neutral'
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        name: '',
        name_pref: '',
        type: 0,
        status: 1
      }
    },
    createData() {
      this.$refs['dataForm'].validate(valid => {
        if (valid) {
          createRelay(this.temp).then(response => {
            this.getList()
            this.dialogFormVisible = false
            ElMessage.success(response?.data?.message || '创建成功')
          }).catch(() => {})
        }
      })
    },

    dmridValueFilter(dmrid, array) {
      for (const v of array) {
        if (v.dmrid === dmrid) {
          return v.callsign + '-' + v.ssid + ' ' + v.name
        }
      }
      return '未指定'
    },
    updateData() {
      this.$refs['dataForm'].validate(valid => {
        if (valid) {
          const tempData = Object.assign({}, this.temp)
          updateRelay(tempData).then(response => {
            for (const v of this.list) {
              if (v.id === this.temp.id) {
                const index = this.list.indexOf(v)
                this.list.splice(index, 1, this.temp)
                break
              }
            }
            this.dialogFormVisible = false
            ElMessage.success(response?.data?.message || '更新成功')
          }).catch(() => {})
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: center;

  .filter-item {
    margin-bottom: 0;
    margin-right: 0;

    &.search-input {
      width: 220px;
    }

    &.owner-input {
      width: 100%;
      max-width: 320px;
    }

    &.action-btn {
      height: 42px;
      padding: 0 22px;
      border-radius: 14px;
    }

    &.action-btn-secondary {
      min-width: 124px;
    }
  }

  :deep(.view-switch) {
    --el-switch-on-color: linear-gradient(90deg, #26efc7 0%, #3f8dff 100%);
    --el-switch-off-color: rgba(104, 176, 255, 0.22);

    .el-switch__core {
      border-color: rgba(104, 176, 255, 0.24);
      background: rgba(12, 31, 58, 0.72);
      min-width: 46px;
      height: 24px;
    }

    &.is-checked .el-switch__core {
      border-color: rgba(54, 240, 203, 0.34);
      background: linear-gradient(90deg, rgba(38, 239, 199, 0.88) 0%, rgba(63, 141, 255, 0.82) 100%);
    }

    .el-switch__action {
      width: 18px;
      height: 18px;
      top: 2px;
    }

    .el-switch__label,
    .el-switch__label * {
      color: var(--platform-ink-dim) !important;
    }

    .el-switch__label.is-active,
    .el-switch__label.is-active * {
      color: var(--platform-ink) !important;
    }
  }
}

.table-shell {
  padding: 10px;
}

.relay-page {
  .relay-name-cell {
    font-weight: 600;
    color: var(--platform-ink);
  }

  .freq-pill {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 92px;
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid var(--platform-chip-border, rgba(88, 184, 255, 0.22));
    background: var(--platform-chip-bg, rgba(12, 31, 58, 0.72));
    color: var(--platform-chip-text, rgba(228, 239, 255, 0.88));
    box-shadow: 0 0 0 1px rgba(88, 184, 255, 0.06) inset;
  }

  .tone-tag {
    color: var(--platform-chip-text, #c3f0ff) !important;
    border-color: var(--platform-chip-border, rgba(104, 176, 255, 0.24)) !important;
    background: var(--platform-chip-bg, linear-gradient(135deg, rgba(19, 49, 84, 0.72) 0%, rgba(13, 34, 60, 0.88) 100%)) !important;
  }

  .owner-tag {
    color: var(--action-at-text, #9effea) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.28)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(14, 77, 78, 0.32) 0%, rgba(12, 42, 67, 0.28) 100%)) !important;
    box-shadow: 0 0 0 1px rgba(54, 240, 203, 0.08) inset;
  }

  .relay-status-tag {
    min-width: 74px;
    justify-content: center;
    font-weight: 700;
  }

  .status-online {
    color: var(--action-at-text, #9effea) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.34)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(17, 89, 80, 0.42) 0%, rgba(12, 48, 71, 0.32) 100%)) !important;
    box-shadow: 0 0 0 1px rgba(54, 240, 203, 0.08) inset;
  }

  .status-offline {
    color: var(--action-delete-text, #ffb7c8) !important;
    border-color: var(--action-delete-border, rgba(255, 116, 145, 0.32)) !important;
    background: var(--action-delete-bg, linear-gradient(135deg, rgba(89, 28, 45, 0.34) 0%, rgba(57, 20, 35, 0.26) 100%)) !important;
    box-shadow: 0 0 0 1px rgba(255, 116, 145, 0.08) inset;
  }

  .status-neutral {
    color: var(--platform-chip-text, rgba(228, 239, 255, 0.82)) !important;
    border-color: var(--platform-chip-border, rgba(104, 176, 255, 0.2)) !important;
    background: var(--platform-chip-bg, rgba(12, 31, 58, 0.72)) !important;
  }

  .note-cell {
    color: var(--platform-note-text, rgba(228, 239, 255, 0.72));
    line-height: 1.5;
    word-break: break-word;
    padding: 0 4px;
  }

  .compact-btn {
    min-width: 84px;
    padding: 6px 14px;
    margin: 0 4px !important;
    border-radius: 12px;
    transition: all 0.25s ease;
    white-space: nowrap;

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 8px 18px rgba(3, 9, 21, 0.2);
    }

    span {
      margin-left: 0 !important;
    }
  }

  .relay-edit-btn {
    color: var(--action-edit-text, #9feaff) !important;
    border-color: var(--action-edit-border, rgba(88, 184, 255, 0.44)) !important;
    background: var(--action-edit-bg, linear-gradient(135deg, rgba(20, 64, 108, 0.38) 0%, rgba(18, 45, 90, 0.28) 100%)) !important;
    box-shadow: 0 0 0 1px var(--action-edit-shadow, rgba(88, 184, 255, 0.08)) inset;
  }

  .relay-delete-btn {
    color: var(--action-delete-text, #ffb3bf) !important;
    border-color: var(--action-delete-border, rgba(255, 116, 145, 0.4)) !important;
    background: var(--action-delete-bg, linear-gradient(135deg, rgba(82, 24, 42, 0.34) 0%, rgba(56, 18, 34, 0.26) 100%)) !important;
    box-shadow: 0 0 0 1px var(--action-delete-shadow, rgba(255, 116, 145, 0.08)) inset;
  }

  :deep(.el-table td.el-table__cell) {
    padding: 10px 0;
  }

  :deep(.el-table th.el-table__cell) {
    height: 56px;
    font-weight: 700;
  }

  :deep(.el-form-item__label) {
    font-weight: 600;
  }
}

.relay-form {
  width: min(100%, 520px);
  margin: 0 auto;
}

.relay-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
  gap: 18px;
  min-height: 96px;

  .el-empty {
    grid-column: 1 / -1;
  }
}

.relay-card {
  border-radius: 24px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-shell);
  box-shadow: 0 18px 44px rgba(15, 23, 42, 0.08);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.relay-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.relay-card__headline {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;

  h3 {
    margin: 0;
    font-size: 18px;
    line-height: 1.35;
    color: var(--platform-ink);
    word-break: break-word;
  }
}

.relay-id-tag {
  color: var(--platform-id-text, #9cccff) !important;
  border-color: var(--platform-id-border, rgba(88, 184, 255, 0.34)) !important;
  background: var(--platform-id-bg, rgba(20, 48, 84, 0.72)) !important;
}

.relay-card__meta {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.relay-meta-pill {
  padding: 12px 14px;
  border-radius: 16px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-surface-light);
  display: flex;
  flex-direction: column;
  gap: 6px;

  strong {
    color: var(--platform-ink);
    font-size: 16px;
    font-weight: 700;
  }
}

.relay-meta-label,
.relay-card__label {
  color: var(--platform-note-text, rgba(228, 239, 255, 0.54));
  font-size: 12px;
  letter-spacing: 0.02em;
}

.relay-card__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.relay-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--platform-surface-xlight);
  border: 1px solid var(--platform-border-light);
}

.relay-card__row--stack {
  align-items: flex-start;
  flex-direction: column;
}

.relay-card__value,
.relay-card__note {
  color: var(--platform-ink);
  line-height: 1.55;
  text-align: right;
  word-break: break-word;
}

.relay-card__note {
  width: 100%;
  margin: 0;
  text-align: left;
  color: var(--platform-note-text, rgba(228, 239, 255, 0.78));
}

.relay-card__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

@media (max-width: 767px) {
  .relay-page .filter-container {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;

    .owner-input {
      max-width: none;
    }

    .action-btn {
      min-width: 0;
      margin-left: 0;
    }

    .toolbar-capsule {
      grid-column: 1 / -1;
      justify-content: center;
    }
  }

  .relay-card {
    gap: 10px;
    padding: 14px;
    border-radius: 16px;
  }

  .relay-card__body,
  .relay-card__meta {
    gap: 6px;
  }

  .relay-card__row,
  .relay-meta-pill {
    padding: 8px 10px;
  }

  .relay-card__actions .compact-btn {
    flex: 1;
    margin: 0 !important;
  }
}
.table-responsive { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }

/* ==========================================================================
   Endfield 终末地工业主题 —— 中继频点页
   全部规则包在 [data-theme='endfield'] 内，其余主题不受影响。
   ========================================================================== */

[data-theme='endfield'] {
  $ef-signal: var(--ef-signal, #fffa00);
  $ef-signal-pressed: var(--ef-signal-pressed, #eeea00);
  $ef-on-signal: var(--ef-on-signal, #191919);
  $ef-ink: var(--ef-ink, #fafafa);
  $ef-ink-dim: var(--ef-ink-dim, #b3b3b3);
  $ef-ink-muted: var(--ef-ink-muted, #626262);
  $ef-line: var(--ef-line, #383838);
  $ef-line-strong: var(--ef-line-strong, #626262);
  $ef-surface: var(--ef-surface, #141414);
  $ef-surface-raised: var(--ef-surface-raised, #1f1f1f);
  $ef-mono: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  $ef-success: #00d872;
  $ef-danger: #f74040;
  $ef-header: #0f0f0f;
  $ef-hover: rgba(255, 250, 0, 0.06);
  $ef-current: rgba(255, 250, 0, 0.08);

  // ---------- 筛选/工具栏 ----------
  .relay-page .filter-container {
    padding-bottom: 14px;
    border-bottom: 1px solid #{$ef-line};
  }

  .relay-page .filter-container :deep(.el-input__wrapper) {
    border-radius: 0 !important;
    background: #{$ef-surface-raised} !important;
    box-shadow: 0 0 0 1px #{$ef-line} inset !important;

    &:hover {
      background: #222222 !important;
      box-shadow: 0 0 0 1px #{$ef-line-strong} inset !important;
    }

    &.is-focus {
      background: #222222 !important;
      box-shadow: 0 0 0 1px #{$ef-signal} inset !important;
    }
  }

  .relay-page .filter-container :deep(.el-input__inner) {
    font-family: #{$ef-mono};
    letter-spacing: 0.02em;
  }

  .relay-page .filter-container .action-btn {
    border-radius: 0 !important;
    font-family: #{$ef-mono};
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  // 主按钮：黄底黑字
  .relay-page .filter-container .action-btn.el-button--primary {
    background: #{$ef-signal} !important;
    border-color: #{$ef-signal} !important;
    color: #{$ef-on-signal} !important;
    box-shadow: 3px 3px 0 rgba(0, 0, 0, 0.65) !important;

    &:hover,
    &:focus {
      background: #{$ef-signal-pressed} !important;
      border-color: #{$ef-signal-pressed} !important;
      color: #{$ef-on-signal} !important;
    }
  }

  // 次级按钮：黄描边
  .relay-page .filter-container .action-btn.action-btn-secondary {
    background: transparent !important;
    border-color: rgba(255, 250, 0, 0.55) !important;
    color: #{$ef-signal} !important;
    box-shadow: none !important;

    &:hover,
    &:focus {
      background: #{$ef-signal} !important;
      border-color: #{$ef-signal} !important;
      color: #{$ef-on-signal} !important;
    }
  }

  .relay-page .toolbar-capsule {
    border-radius: 0;
    border-color: #{$ef-line};
    background: #{$ef-surface-raised};
    color: #{$ef-ink-dim};
    font-family: #{$ef-mono};
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;

    .capsule-indicator {
      border-radius: 0;
      background: #{$ef-ink-muted};
      box-shadow: none;
    }

    &:hover {
      border-color: #{$ef-line-strong};
      background: #222222;
      color: #{$ef-ink};
    }

    &.is-active {
      border-color: #{$ef-signal};
      background: rgba(255, 250, 0, 0.12);
      color: #{$ef-signal};

      .capsule-indicator {
        background: #{$ef-signal};
        box-shadow: none;
      }
    }
  }

  // ---------- 表格外壳 ----------
  .relay-page .table-shell {
    position: relative;
    padding: 18px 14px 14px;
    background: #{$ef-surface};
    border: 1px solid #{$ef-line};
    border-radius: 0;
    clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: repeating-linear-gradient(-45deg, #fffa00 0 9px, #101010 9px 18px);
      opacity: 0.85;
      z-index: 2;
      pointer-events: none;
    }

    &::after {
      content: '';
      position: absolute;
      inset: 7px;
      pointer-events: none;
      z-index: 1;
      background:
        linear-gradient(#{$ef-line-strong}, #{$ef-line-strong}) left top / 14px 2px,
        linear-gradient(#{$ef-line-strong}, #{$ef-line-strong}) left top / 2px 14px,
        linear-gradient(#{$ef-line-strong}, #{$ef-line-strong}) left bottom / 14px 2px,
        linear-gradient(#{$ef-line-strong}, #{$ef-line-strong}) left bottom / 2px 14px,
        linear-gradient(#{$ef-line-strong}, #{$ef-line-strong}) right bottom / 14px 2px,
        linear-gradient(#{$ef-line-strong}, #{$ef-line-strong}) right bottom / 2px 14px;
      background-repeat: no-repeat;
    }
  }

  // ---------- 工业控制台表格 ----------
  .relay-page {
    :deep(.el-table) {
      --el-table-border-color: #{$ef-line};
      --el-table-header-bg-color: #{$ef-header};
      --el-table-tr-bg-color: #{$ef-surface-raised};
      --el-table-row-hover-bg-color: #{$ef-hover};
      --el-table-header-text-color: #{$ef-signal};
      --el-table-text-color: #{$ef-ink};
      --el-table-current-row-bg-color: #{$ef-current};
      background-color: transparent;
    }

    :deep(.el-table th.el-table__cell) {
      background: #{$ef-header} !important;
      color: #{$ef-signal} !important;
      font-family: #{$ef-mono};
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      border-bottom: 1px solid #{$ef-line-strong} !important;
      height: 42px;
    }

    :deep(.el-table td.el-table__cell) {
      background: transparent;
      border-bottom: 1px solid #{$ef-line};
      padding: 6px 0;
      font-size: 12.5px;
      color: #{$ef-ink};
    }

    :deep(.el-table tr:hover > td.el-table__cell) {
      background: #{$ef-hover} !important;
    }

    :deep(.el-table tr.current-row > td.el-table__cell) {
      background: #{$ef-current} !important;
    }

    :deep(.el-table tr.current-row > td.el-table__cell:first-child) {
      box-shadow: inset 2px 0 0 0 #{$ef-signal};
    }

    :deep(.el-table td.ef-mono) {
      font-family: #{$ef-mono};
      font-variant-numeric: tabular-nums;
      letter-spacing: 0.03em;
    }

    :deep(.el-tag) {
      border-radius: 0;
      font-family: #{$ef-mono};
    }
  }

  // 频率读数：等宽黄字方角读数块
  .relay-page .freq-pill {
    border-radius: 0;
    border: 1px solid #{$ef-line-strong};
    background: transparent !important;
    color: #{$ef-signal} !important;
    font-family: #{$ef-mono};
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.03em;
    box-shadow: none;
  }

  .relay-page .tone-tag {
    color: #{$ef-ink-dim} !important;
    border-color: #{$ef-line-strong} !important;
    background: transparent !important;
    font-variant-numeric: tabular-nums;
  }

  .relay-page .owner-tag {
    color: #{$ef-signal} !important;
    border-color: rgba(255, 250, 0, 0.55) !important;
    background: rgba(255, 250, 0, 0.1) !important;
    box-shadow: none !important;
  }

  // 状态列：方形状态灯 + 文本
  .relay-page .relay-status-tag {
    min-width: 74px;
    justify-content: center;
    font-weight: 700;
  }

  .relay-page .status-online {
    color: #{$ef-success} !important;
    border-color: rgba(0, 216, 114, 0.55) !important;
    background: rgba(0, 216, 114, 0.1) !important;
    box-shadow: none !important;

    &::before {
      content: '';
      display: inline-block;
      width: 7px;
      height: 7px;
      margin-right: 6px;
      background: #{$ef-success};
      box-shadow: 0 0 6px rgba(0, 216, 114, 0.6);
      flex-shrink: 0;
    }
  }

  .relay-page .status-offline {
    color: #{$ef-ink-muted} !important;
    border-color: rgba(98, 98, 98, 0.6) !important;
    background: rgba(98, 98, 98, 0.12) !important;
    box-shadow: none !important;

    &::before {
      content: '';
      display: inline-block;
      width: 7px;
      height: 7px;
      margin-right: 6px;
      background: #{$ef-ink-muted};
      flex-shrink: 0;
    }
  }

  .relay-page .status-neutral {
    color: #{$ef-ink-dim} !important;
    border-color: #{$ef-line-strong} !important;
    background: transparent !important;
    box-shadow: none !important;

    &::before {
      content: '';
      display: inline-block;
      width: 7px;
      height: 7px;
      margin-right: 6px;
      background: #{$ef-ink-muted};
      flex-shrink: 0;
    }
  }

  .relay-page .note-cell {
    color: #{$ef-ink-dim};
  }

  // ---------- 操作按钮 ----------
  .relay-page {
    .compact-btn {
      border-radius: 0 !important;
      font-family: #{$ef-mono};
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      transform: none !important;
      box-shadow: none !important;
      margin: 0 !important;

      &:hover {
        transform: none !important;
        box-shadow: none !important;
      }
    }

    .compact-btn + .compact-btn {
      margin-left: -1px !important;
    }

    .relay-edit-btn {
      color: #{$ef-signal} !important;
      border-color: rgba(255, 250, 0, 0.55) !important;
      background: rgba(255, 250, 0, 0.1) !important;

      &:hover,
      &:focus {
        color: #{$ef-on-signal} !important;
        border-color: #{$ef-signal} !important;
        background: #{$ef-signal} !important;
      }
    }

    .relay-delete-btn {
      color: #{$ef-danger} !important;
      border-color: rgba(247, 64, 64, 0.55) !important;
      background: rgba(247, 64, 64, 0.08) !important;

      &:hover,
      &:focus {
        color: #{$ef-on-signal} !important;
        border-color: #{$ef-danger} !important;
        background: #{$ef-danger} !important;
      }
    }
  }

  // ---------- 中继卡片 ----------
  .relay-card {
    position: relative;
    border-radius: 2px;
    border: 1px solid #{$ef-line};
    background: #{$ef-surface};
    box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.5);
    transition: border-color 0.2s ease;

    &:hover {
      border-color: #{$ef-line-strong};
    }
  }

  .relay-card__headline h3 {
    font-family: #{$ef-mono};
    letter-spacing: 0.02em;
  }

  .relay-card__meta {
    gap: 10px;
  }

  .relay-meta-pill {
    border-radius: 0;
    background: #0f0f0f;
    border: 1px solid #{$ef-line};

    strong {
      font-family: #{$ef-mono};
      font-variant-numeric: tabular-nums;
      color: #{$ef-signal};
    }
  }

  .relay-meta-label,
  .relay-card__label {
    font-family: #{$ef-mono};
    font-size: 10px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #{$ef-ink-muted};
  }

  .relay-card__row {
    border-radius: 0;
    background: transparent;
    border: 1px solid #{$ef-line};
  }

  .relay-card__value,
  .relay-card__note {
    font-family: #{$ef-mono};
    font-variant-numeric: tabular-nums;
    color: #{$ef-ink};
  }

  .relay-card__note {
    color: #{$ef-ink-dim};
  }

  .relay-id-tag {
    color: #{$ef-signal} !important;
    border-color: rgba(255, 250, 0, 0.55) !important;
    background: rgba(255, 250, 0, 0.1) !important;
    font-variant-numeric: tabular-nums;
  }

  // ---------- 编辑弹窗 ----------
  .relay-dialog {
    .relay-form :deep(.el-input__inner) {
      font-family: #{$ef-mono};
      font-variant-numeric: tabular-nums;
    }

    .dialog-footer .el-button {
      border-radius: 0;
      font-family: #{$ef-mono};
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }

    .dialog-footer .el-button--primary {
      background: #{$ef-signal} !important;
      border-color: #{$ef-signal} !important;
      color: #{$ef-on-signal} !important;
      font-weight: 700;

      &:hover,
      &:focus {
        background: #{$ef-signal-pressed} !important;
        border-color: #{$ef-signal-pressed} !important;
        color: #{$ef-on-signal} !important;
      }
    }
  }
}
</style>
