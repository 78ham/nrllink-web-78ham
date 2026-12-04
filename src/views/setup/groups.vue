<template>
  <div class="app-container platform-theme-page setup-groups-page">
    <div class="filter-container platform-theme-toolbar admin-list-toolbar">
      <div class="admin-list-filters">
        <el-input
          v-model="listQuery.name"
          :placeholder="$t('device.name')"
          class="filter-item search-input"
          clearable
          @keyup.enter="handleFilter"
        />
      </div>
      <div class="admin-list-actions">
        <el-button v-waves class="filter-item action-btn" type="primary" @click="handleFilter">
          <el-icon>
            <Search />
          </el-icon>
          {{ $t('Account.search') }}
        </el-button>

        <el-button class="filter-item action-btn action-btn-secondary" type="primary" @click="handleCreate">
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
    </div>

    <div v-if="showtable" class="table-shell table-responsive">
      <el-table
        :key="tableKey"
        v-loading="listLoading"
        :data="list"
        border
        fit
        stripe
        highlight-current-row
        style="width: 100%"
        @sort-change="sortChange"
      >
        <el-table-column :label="$t('Account.id')" prop="id" sortable="custom" align="center" min-width="80">
          <template #default="scope">
            <span>{{ scope.row.id }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('group.name')" min-width="150" align="center">
          <template #default="scope">
            <div class="group-name-cell">{{ scope.row.name || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('group.type')" min-width="120" align="center">
          <template #default="scope">
            <el-tag class="group-type-tag">{{ ValueFilter(scope.row.type, groupTypeOptions) || '--' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column :label="$t('group.allow_callsign_ssid')" min-width="120" align="center">
          <template #default="scope">
            <div class="tag-wrap">
              <el-tag
                v-for="(item, idx) in normalizeAllowDevices(scope.row.allow_callsign_ssid)"
                :key="idx"
                class="allow-device-tag"
              >{{ item }}</el-tag>
              <span v-if="!normalizeAllowDevices(scope.row.allow_callsign_ssid).length" class="table-empty-value">--</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="创建者" min-width="100" align="center">
          <template #default="scope">
            <el-tag class="owner-callsign-tag">{{ scope.row.callsign || '--' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column :label="$t('device.createTime')" min-width="140" align="center">
          <template #default="scope">
            <span>{{ parseTime(scope.row.create_time) || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('device.updateTime')" min-width="140" align="center">
          <template #default="scope">
            <span>{{ parseTime(scope.row.update_time) || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('group.note')" min-width="180" align="center">
          <template #default="scope">
            <div class="note-cell">{{ scope.row.note || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('area.actions')" align="center" min-width="180">
          <template #default="{ row }">
            <el-button size="small" type="primary" plain class="compact-btn group-edit-btn" @click="handleUpdate(row)">
              {{ $t('device.edit') }}
            </el-button>

            <el-button size="small" type="danger" plain class="compact-btn group-delete-btn" @click="handleDelete(row)">
              {{ $t('device.delete') }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-else v-loading="listLoading" class="groups-card-grid admin-card-grid">
      <el-empty v-if="!listLoading && !list.length" />
      <article
        v-for="item in list"
        :key="item.id"
        class="groups-card"
      >
        <div class="groups-card__header">
          <div class="groups-card__headline">
            <el-tag size="small" effect="dark" class="group-id-tag">#{{ item.id }}</el-tag>
            <h3>{{ item.name || '--' }}</h3>
          </div>
          <el-tag class="group-type-tag">{{ ValueFilter(item.type, groupTypeOptions) || '--' }}</el-tag>
        </div>

        <div class="groups-card__body">
          <div class="groups-card__row">
            <span class="groups-card__label">创建者呼号</span>
            <el-tag class="owner-callsign-tag">{{ item.callsign || '--' }}</el-tag>
          </div>

          <div class="groups-card__row">
            <span class="groups-card__label">创建者</span>
            <span class="groups-card__value">{{ item.ower_id || '--' }}</span>
          </div>

          <div class="groups-card__row">
            <span class="groups-card__label">{{ $t('device.createTime') }}</span>
            <span class="groups-card__value">{{ parseTime(item.create_time) || '--' }}</span>
          </div>

          <div class="groups-card__row">
            <span class="groups-card__label">{{ $t('device.updateTime') }}</span>
            <span class="groups-card__value">{{ parseTime(item.update_time) || '--' }}</span>
          </div>

          <div class="groups-card__row groups-card__row--stack">
            <span class="groups-card__label">{{ $t('group.allow_callsign_ssid') }}</span>
            <div class="groups-card__tags">
              <el-tag
                v-for="(allowItem, idx) in normalizeAllowDevices(item.allow_callsign_ssid)"
                :key="idx"
                class="allow-device-tag"
              >{{ allowItem }}</el-tag>
              <span v-if="!normalizeAllowDevices(item.allow_callsign_ssid).length" class="table-empty-value">--</span>
            </div>
          </div>

          <div class="groups-card__row groups-card__row--stack">
            <span class="groups-card__label">{{ $t('group.note') }}</span>
            <p class="groups-card__note">{{ item.note || '--' }}</p>
          </div>
        </div>

        <div class="groups-card__actions">
          <el-button size="small" type="primary" plain class="compact-btn group-edit-btn" @click="handleUpdate(item)">
            {{ $t('device.edit') }}
          </el-button>

          <el-button size="small" type="danger" plain class="compact-btn group-delete-btn" @click="handleDelete(item)">
            {{ $t('device.delete') }}
          </el-button>
        </div>
      </article>
    </div>

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" class="platform-theme-dialog setup-groups-dialog">
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="right"
        label-width="140px"
        class="setup-groups-form"
      >
        <el-form-item :label="$t('group.name')" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>

        <el-form-item prop="type">
          <template #label>
            <span id="group-type-label">{{ $t('group.type') }}</span>
          </template>
          <el-radio-group v-model="temp.type" aria-labelledby="group-type-label">
            <el-radio v-for="item in groupTypeOptions" :key="item.id" :value="item.id">{{ item.name }}</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="checkPermission(['admin'])"
          :label="$t('group.allow_callsign_ssid')"
          prop="allow_callsign_ssid"
        >
          <div class="tag-input-wrapper">
            <div class="tag-input-tags">
              <el-tag
                v-for="(tag, idx) in temp.allow_callsign_ssid"
                :key="idx"
                closable
                class="allow-device-tag"
                @close="handleRemoveTag(idx)"
              >
                {{ tag }}
              </el-tag>
            </div>
            <el-input
              v-model="temp.tagInput"
              class="tag-input-field"
              placeholder="输入呼号-SSID，按回车/逗号/空格添加"
              @keydown="handleTagInput"
            />
          </div>
        </el-form-item>

        <el-form-item :label="$t('group.note')" prop="note">
          <el-input v-model="temp.note" />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{ $t('employee.cancel') }}</el-button>
          <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">
            {{ $t('employee.confirm') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { reportMutationError } from '@/composables/useCrudList'
import {
  fetchGroupList,
  createGroup,
  updateGroup,
  deleteGroup
} from '@/api/groups'
import checkPermission from '@/utils/permission'
import waves from '@/directive/waves'
import { parseTime, ValueFilter } from '@/utils'
import { groupTypeOptions } from '@/utils/system'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useListView } from '@/composables/useListView'

export default {
  name: 'SetupGroupsPage',
  directives: { waves },
  setup: useListView,
  data() {
    return {
      tableKey: 0,
      list: [],
      groupTypeOptions,
      total: 0,
      listLoading: false,
      listQuery: {
        name: ''
      },
      temp: {
        id: undefined,
        name: '',
        allow_callsign_ssid: [],
        tagInput: '',
        note: '',
        type: 0,
        status: 1,
        master_server: '',
        slave_server: ''
      },
      dialogFormVisible: false,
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

  created() {
    // this.fetchDeviceList({}).then(response => {
    //   this.devicesOptions = Object.values(response?.data?.items || {})
    // })

    this.getList()
  },

  methods: {
    checkPermission,
    fetchGroupList,
    createGroup,
    updateGroup,
    deleteGroup,
    ValueFilter,
    parseTime,
    normalizeAllowDevices(value) {
      if (Array.isArray(value)) return value.filter(Boolean)
      if (!value) return []
      if (typeof value === 'string') {
        return value
          .split(',')
          .map(item => item.trim())
          .filter(Boolean)
      }
      return []
    },
    handleTagInput(e) {
      if (['Enter', 'Comma', 'Space'].includes(e.code)) {
        e.preventDefault()
        const value = this.temp.tagInput.trim().replace(/[,，\s]+$/, '').toUpperCase()
        if (!value) return
        const parts = value.split('-')
        if (parts.length !== 2) {
          ElMessage.warning('格式错误，应为：呼号-数字，如 BG5ABC-1')
          return
        }
        const [callsign, ssidStr] = parts
        if (callsign.length < 4 || callsign.length > 6) {
          ElMessage.warning('呼号长度应为4-6位')
          return
        }
        if (!/\d/.test(callsign)) {
          ElMessage.warning('呼号必须包含至少一位数字')
          return
        }
        const ssid = parseInt(ssidStr, 10)
        if (isNaN(ssid) || ssid < 1 || ssid > 255) {
          ElMessage.warning('数字范围应为1-255')
          return
        }
        if (value.length > 10) {
          ElMessage.warning('总长度不超过10字符')
          return
        }
        if (!this.temp.allow_callsign_ssid.includes(value)) {
          this.temp.allow_callsign_ssid.push(value)
        }
        this.temp.tagInput = ''
      }
    },
    handleRemoveTag(idx) {
      this.temp.allow_callsign_ssid.splice(idx, 1)
    },
    getList() {
      this.listLoading = true
      this.fetchGroupList(this.listQuery).then(response => {
        this.list = Object.values(response?.data?.items || {})
        this.total = this.list.length
      }).finally(() => {
        this.listLoading = false
      })
    },
    handleFilter() {
      this.getList()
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
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        name: '',
        master_server: '',
        slave_server: '',
        allow_callsign_ssid: [],
        tagInput: '',
        note: '',
        type: 0,
        status: 1
      }
    },
    handleCreate() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    createData() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          createGroup(this.temp).then(response => {
            if (reportMutationError(response)) return
            this.getList()
            this.dialogFormVisible = false
            ElMessage.success(response?.data?.message || '创建成功')
          })
        }
      })
    },
    handleUpdate(row) {
      const normalized = this.normalizeAllowDevices(row.allow_callsign_ssid)
      this.temp = {
        ...row,
        allow_callsign_ssid: normalized,
        tagInput: ''
      }
      this.dialogStatus = 'update'
      this.dialogFormVisible = true
      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    updateData() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          const tempData = {
            ...this.temp
          }
          updateGroup(tempData).then(response => {
            if (reportMutationError(response)) return
            this.getList()
            this.dialogFormVisible = false
            ElMessage.success(response?.data?.message || '更新成功')
          })
        }
      })
    },
    handleDelete(row) {
      ElMessageBox.confirm('此操作将永久删除该群组, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => deleteGroup(row))
        .then(response => {
          if (reportMutationError(response)) return
          this.getList()
          ElMessage.success(response?.data?.message || '删除成功')
        })
        .catch(action => {
          if (action === 'cancel') ElMessage.info('已取消删除')
        })
    }
  }
}
</script>

<style scoped lang="scss">
.table-shell {
  padding: 10px;
  max-width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

.setup-groups-page {
  .group-name-cell {
    color: var(--platform-ink);
    font-weight: 700;
  }

  .group-type-tag {
    color: var(--platform-chip-text, #bdf4ff) !important;
    border-color: var(--platform-chip-border, rgba(104, 176, 255, 0.26)) !important;
    background: var(--platform-chip-bg, linear-gradient(135deg, rgba(19, 49, 84, 0.72) 0%, rgba(13, 34, 60, 0.88) 100%)) !important;
  }

  .allow-device-tag {
    margin: 2px;
    color: var(--action-at-text, #9effea) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.26)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(14, 77, 78, 0.26) 0%, rgba(12, 42, 67, 0.22) 100%)) !important;
  }

  .owner-callsign-tag {
    color: var(--platform-id-text, #a8e8ff) !important;
    border-color: var(--platform-id-border, rgba(88, 184, 255, 0.24)) !important;
    background: var(--platform-id-bg, linear-gradient(135deg, rgba(18, 55, 99, 0.36) 0%, rgba(13, 33, 60, 0.3) 100%)) !important;
  }

  .table-empty-value {
    color: var(--platform-empty-text, rgba(228, 239, 255, 0.52));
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
  }

  .group-edit-btn {
    color: var(--action-edit-text, #9feaff) !important;
    border-color: var(--action-edit-border, rgba(88, 184, 255, 0.44)) !important;
    background: var(--action-edit-bg, linear-gradient(135deg, rgba(20, 64, 108, 0.38) 0%, rgba(18, 45, 90, 0.28) 100%)) !important;
    box-shadow: 0 0 0 1px var(--action-edit-shadow, rgba(88, 184, 255, 0.08)) inset;
  }

  .group-delete-btn {
    color: var(--action-delete-text, #ffb3bf) !important;
    border-color: var(--action-delete-border, rgba(255, 116, 145, 0.4)) !important;
    background: var(--action-delete-bg, linear-gradient(135deg, rgba(82, 24, 42, 0.34) 0%, rgba(56, 18, 34, 0.26) 100%)) !important;
    box-shadow: 0 0 0 1px var(--action-delete-shadow, rgba(255, 116, 145, 0.08)) inset;
  }

  :deep(.el-table td.el-table__cell) {
    padding: 12px 0;
  }

  :deep(.el-table th.el-table__cell) {
    height: 56px;
    font-weight: 700;
  }

  :deep(.el-select__tags) {
    gap: 6px;
  }

  :deep(.el-radio-group) {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
}

.setup-groups-form {
  width: min(100%, 560px);
  margin: 0 auto;
}

.tag-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 12px;
  border: 1px solid var(--platform-border-input);
  border-radius: 8px;
  background: var(--platform-surface-68);
  min-height: 42px;

  &:focus-within {
    border-color: var(--platform-border-strong);
  }
}

.tag-input-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}

.tag-input-field {
  flex: 1;
  min-width: 180px;

  :deep(.el-input__wrapper) {
    box-shadow: none !important;
    background: transparent;
    padding: 4px 0;
  }

  :deep(.el-input__inner) {
    background: transparent;
    color: var(--platform-ink);

    &::placeholder {
      color: var(--platform-ink-dim);
      opacity: 0.6;
    }
  }
}

.groups-card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 18px;
  padding: 10px;
}

.groups-card {
  border-radius: 24px;
  border: 1px solid var(--platform-border);
  background: var(--platform-shell);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.22);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.groups-card__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.groups-card__headline {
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

.group-id-tag {
  color: var(--platform-accent-2) !important;
  border-color: var(--platform-accent-16) !important;
  background: var(--platform-surface-68) !important;
}

.groups-card__body {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.groups-card__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: 16px;
  background: var(--platform-surface-xlight);
  border: 1px solid var(--platform-border);
}

.groups-card__row--stack {
  align-items: flex-start;
  flex-direction: column;
}

.groups-card__label {
  color: var(--platform-ink-dim);
  font-size: 12px;
  letter-spacing: 0.02em;
}

.groups-card__value,
.groups-card__note {
  color: var(--platform-ink);
  line-height: 1.55;
  text-align: right;
  word-break: break-word;
}

.groups-card__tags {
  width: 100%;
}

.groups-card__note {
  width: 100%;
  margin: 0;
  text-align: left;
  color: var(--platform-ink-dim);
}

.groups-card__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;
  padding-top: 4px;
}

@media (max-width: 767px) {

  .setup-groups-page {
    .compact-btn {
      min-width: 72px;
      margin: 4px !important;
    }
  }

  .groups-card-grid {
    grid-template-columns: 1fr;
    gap: 14px;
    padding: 6px 0 0;
  }

  .groups-card {
    padding: 14px;
    border-radius: 18px;
    gap: 14px;
  }

  .groups-card__header {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }

  .groups-card__headline {
    width: 100%;
    align-items: flex-start;
  }

  .groups-card__headline h3 {
    font-size: 17px;
  }

  .groups-card__meta {
    grid-template-columns: 1fr;
    gap: 10px;
  }

  .groups-card__row {
    grid-template-columns: 80px minmax(0, 1fr);
    gap: 10px;
    padding: 10px 12px;
  }

  .groups-card__row--stack {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }

  .groups-card__actions {
    justify-content: stretch;
    flex-direction: column;
    gap: 8px;
  }

  .groups-card__actions .compact-btn {
    width: 100%;
    margin: 0 !important;
  }
}
.table-responsive { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }

/* ==================================================================
   Endfield Industrial 主题覆盖（仅 html[data-theme='endfield'] 生效）
   ================================================================== */
[data-theme='endfield'] {
  .setup-groups-page {
    .admin-list-toolbar {
      position: relative;
      padding: 26px 0 12px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--ef-line, #383838);

      &::before {
        content: 'SEC // 03';
        position: absolute;
        top: 0;
        left: 2px;
        color: var(--ef-signal, #fffa00);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.16em;
      }
    }

    .admin-list-actions :deep(.el-button) {
      border-radius: 2px;
      box-shadow: none;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.08em;
    }

    .admin-list-actions :deep(.el-button--primary:not(.is-plain)) {
      color: var(--ef-on-signal, #191919);
      background: var(--ef-signal, #fffa00);
      border-color: var(--ef-signal, #fffa00);
      font-weight: 700;
    }

    .admin-list-actions :deep(.el-button--primary:not(.is-plain):hover) {
      color: var(--ef-signal, #fffa00);
      background: var(--ef-on-signal, #191919);
      border-color: var(--ef-signal, #fffa00);
    }

    .toolbar-capsule {
      border: 1px solid var(--ef-line, #383838);
      border-radius: 2px;
      background: transparent;
      color: var(--ef-ink-dim, #b3b3b3);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.1em;
      text-transform: uppercase;

      .capsule-indicator {
        border-radius: 0;
        background: var(--ef-ink-muted, #626262);
      }

      &.is-active {
        border-color: var(--ef-signal, #fffa00);
        background: rgba(255, 250, 0, 0.08);
        color: var(--ef-signal, #fffa00);

        .capsule-indicator {
          background: var(--ef-signal, #fffa00);
        }
      }
    }

    .table-shell :deep(.el-table) {
      --el-table-border-color: rgba(255, 255, 255, 0.08);
      --el-table-bg-color: transparent;
      --el-table-tr-bg-color: transparent;
      --el-table-header-bg-color: #101010;
      --el-table-row-hover-bg-color: rgba(255, 250, 0, 0.06);
      --el-table-text-color: var(--ef-ink, #fafafa);
      --el-table-header-text-color: var(--ef-ink-dim, #b3b3b3);
      border-radius: 0;
    }

    .table-shell :deep(.el-table th.el-table__cell) {
      height: 46px;
      border-bottom: 1px solid var(--ef-signal, #fffa00);

      .cell {
        color: var(--ef-ink-dim, #b3b3b3);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
    }

    .table-shell :deep(.el-table td.el-table__cell) {
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .group-name-cell {
      color: var(--ef-ink, #fafafa);
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .group-type-tag,
    .owner-callsign-tag {
      border-radius: 2px !important;
      color: var(--ef-ink-dim, #b3b3b3) !important;
      border-color: var(--ef-line, #383838) !important;
      background: rgba(255, 255, 255, 0.04) !important;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      letter-spacing: 0.06em;
    }

    .allow-device-tag {
      border-radius: 2px !important;
      color: var(--ef-signal, #fffa00) !important;
      border-color: rgba(255, 250, 0, 0.35) !important;
      background: rgba(255, 250, 0, 0.08) !important;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      letter-spacing: 0.06em;
    }

    .note-cell {
      color: var(--ef-ink-dim, #b3b3b3);
    }

    .table-empty-value {
      color: var(--ef-ink-muted, #626262);
    }

    .compact-btn {
      border-radius: 2px;
      box-shadow: none;

      &:hover {
        transform: none;
        box-shadow: none;
      }
    }

    .group-edit-btn {
      color: var(--ef-signal, #fffa00) !important;
      border-color: rgba(255, 250, 0, 0.45) !important;
      background: rgba(255, 250, 0, 0.08) !important;
      box-shadow: none !important;

      &:hover {
        color: var(--ef-on-signal, #191919) !important;
        background: var(--ef-signal, #fffa00) !important;
      }
    }

    .group-delete-btn {
      color: #f74040 !important;
      border-color: rgba(247, 64, 64, 0.5) !important;
      background: rgba(247, 64, 64, 0.08) !important;
      box-shadow: none !important;

      &:hover {
        color: #141414 !important;
        background: #f74040 !important;
      }
    }

    .groups-card-grid {
      counter-reset: ef-card;
      gap: 16px;
    }

    .groups-card {
      counter-increment: ef-card;
      position: relative;
      padding: 20px;
      border: 1px solid var(--ef-line, #383838);
      border-radius: 0;
      background: var(--ef-surface, #141414);
      box-shadow: none;
      clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);

      &::after {
        content: '';
        position: absolute;
        inset: 3px;
        pointer-events: none;
        background-image:
          linear-gradient(#626262, #626262), linear-gradient(#626262, #626262),
          linear-gradient(#626262, #626262), linear-gradient(#626262, #626262),
          linear-gradient(#626262, #626262), linear-gradient(#626262, #626262),
          linear-gradient(#626262, #626262), linear-gradient(#626262, #626262);
        background-size:
          9px 1px, 1px 9px,
          9px 1px, 1px 9px,
          9px 1px, 1px 9px,
          9px 1px, 1px 9px;
        background-position:
          left top, left top,
          right top, right top,
          left bottom, left bottom,
          right bottom, right bottom;
        background-repeat: no-repeat;
        opacity: 0.7;
      }
    }

    .groups-card:first-child::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      pointer-events: none;
      background-color: #191919;
      background-image: repeating-linear-gradient(-45deg, #fffa00 0 6px, transparent 6px 12px);
    }

    .groups-card__headline h3 {
      color: var(--ef-ink, #fafafa);
      font-size: 19px;
      font-weight: 800;
      letter-spacing: -0.03em;

      &::before {
        content: counter(ef-card, decimal-leading-zero);
        margin-right: 10px;
        padding-right: 10px;
        border-right: 1px solid rgba(255, 250, 0, 0.3);
        color: var(--ef-signal, #fffa00);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
    }

    .group-id-tag {
      border-radius: 2px !important;
      color: var(--ef-ink-muted, #626262) !important;
      border-color: var(--ef-line, #383838) !important;
      background: rgba(255, 255, 255, 0.03) !important;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
    }

    .groups-card__row {
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 0;
      background: var(--ef-surface-raised, #1f1f1f);
    }

    .groups-card__label {
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .groups-card__note {
      color: var(--ef-ink-dim, #b3b3b3);
    }

    .tag-input-wrapper {
      border: 1px solid rgba(255, 255, 255, 0.18);
      border-radius: 0;
      background: var(--ef-surface-raised, #1f1f1f);

      &:focus-within {
        border-color: var(--ef-signal, #fffa00);
      }
    }
  }

  /* 弹窗内表单：.setup-groups-form 渲染在 body 下，靠 html[data-theme] 约束主题 */
  .setup-groups-form {
    :deep(.el-form-item__label) {
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    :deep(.el-input__wrapper),
    :deep(.el-textarea__inner) {
      border-radius: 0;
      background: var(--ef-surface-raised, #1f1f1f);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
    }

    :deep(.el-input__wrapper.is-focus),
    :deep(.el-textarea__inner:focus) {
      box-shadow: inset 0 0 0 1px var(--ef-signal, #fffa00);
    }

    :deep(.el-input__inner),
    :deep(.el-textarea__inner) {
      color: var(--ef-ink, #fafafa);
    }

    :deep(.el-radio__label) {
      color: var(--ef-ink-dim, #b3b3b3);
    }
  }

  .dialog-footer :deep(.el-button) {
    border-radius: 2px;
    box-shadow: none;

    &.el-button--primary {
      color: var(--ef-on-signal, #191919);
      background: var(--ef-signal, #fffa00);
      border-color: var(--ef-signal, #fffa00);
      font-weight: 700;
    }
  }
}
</style>
