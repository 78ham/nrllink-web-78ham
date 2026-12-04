<template>
  <div class="app-container platform-theme-page groups-page">
    <div class="filter-container platform-theme-toolbar">
      <el-input
        v-model.trim="name"
        :placeholder="$t('group.name')"
        class="filter-item search-input"
        clearable
      />
    </div>

    <div v-loading="listLoading" class="group-grid">
      <el-card v-for="g in filteredGroups" :key="g.id" class="box-card platform-theme-card" :body-style="{ padding: '0px' }">
        <div
          class="card-header"
          :class="{
            'type-hall': g.id === 0,
            'type-room': g.id === 1 || g.id === 2 || g.id === 3,
            'type-link': g.id !== 0 && g.id !== 1 && g.id !== 2 && g.id !== 3
          }"
        >
          <span class="group-title">{{
            g.name + "-" + ValueFilter(g.type, groupTypeOptions) + " "
          }}</span>

        </div>
        <div class="card-content">
          <div class="group-action-grid">
            <button
              type="button"
              class="panel-tab primary-action"
              @click="openJoinDevicesDialog(g)"
            >
              <span>我要加入</span>
              <strong>{{ getJoinableDevices(g).length }}</strong>
            </button>
            <button
              type="button"
              class="panel-tab"
              @click="openJoinedDevicesDialog(g)"
            >
              <span>已加入设备</span>
              <strong>{{ g.online_dev_number }}/{{ g.total_dev_number }}</strong>
            </button>
          </div>
        </div>
      </el-card>
    </div>
    <el-empty v-if="!listLoading && !filteredGroups.length" />

    <el-dialog
      v-model="joinDevicesDialogVisible"
      width="min(54rem, calc(100% - 2rem))"
      :title="joinDevicesDialogTitle"
      :center="device === 'mobile'"
      :fullscreen="device === 'mobile'"
      class="platform-theme-dialog"
    >
      <div class="joined-devices-dialog">
        <div v-if="joinDevicesList.length" class="device-pill-list joined-device-list">
          <div v-for="mydev in joinDevicesList" :key="mydev.id" class="text item">
            <el-button
              size="small"
              plain
              class="join-device-btn"
              :type="mydev.is_online ? 'success' : 'info'"
              @click="changeGroup(mydev, currentJoinGroupId)"
            >{{ mydev.id +
              " " +
              mydev.callsign +
              "-" +
              mydev.ssid +
              " " +
              mydev.name }}</el-button>
          </div>
        </div>
        <div v-else class="group-empty-state dialog-empty-state">暂无可加入设备</div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="joinDevicesDialogVisible = false">{{ $t("employee.cancel") }}</el-button>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="joinedDevicesDialogVisible"
      width="min(54rem, calc(100% - 2rem))"
      :title="joinedDevicesDialogTitle"
      :center="device === 'mobile'"
      :fullscreen="device === 'mobile'"
      class="platform-theme-dialog"
    >
      <div v-loading="joinedDevicesLoading" class="joined-devices-dialog">
        <div v-if="joinedDevicesList.length" class="device-pill-list joined-device-list">
          <div v-for="d in joinedDevicesList" :key="d.id" class="text item">
            <div class="tag-wrap">
              <el-tag
                :type="d.is_online ? 'success' : 'info'"
                :class="d.is_online ? 'group-device-online-tag' : 'group-device-offline-tag'"
              >{{ d.id + " " + d.callsign + "-" + d.ssid + " " + d.name }}</el-tag>
            </div>
          </div>
        </div>
        <div v-else-if="!joinedDevicesLoading" class="group-empty-state dialog-empty-state">暂无已加入设备</div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="joinedDevicesDialogVisible = false">{{ $t("device.close") }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>

import {
  fetchGroupList,
  fetchGroupDevicesList,
  fetchGroupListMini
} from '@/api/groups'
import { fetchMyDeviceList, updateDevice } from '@/api/device'
// import { fetchServerList } from '@/api/server'

import waves from '@/directive/waves' // waves directive
import { ValueFilter } from '@/utils'
import { createCrudListMethods } from '@/composables/useCrudList'
import { groupTypeOptions } from '@/utils/system'
import { ElMessage } from 'element-plus'
// import Pagination from '@/components/Pagination' // secondary package based on el-pagination
import { mapState } from 'pinia'
import { useAppStore } from '@/store/modules/app'

export default {
  // keep-alive include 按组件名精确匹配 cachedViews 中的路由名，必须与路由 name 一致
  // eslint-disable-next-line vue/component-definition-name-casing
  name: 'grouproom',
  directives: { waves },
  data() {
    return {
      tableKey: 0,
      list: [],
      name: '',
      groupTypeOptions,
      mydevicesOptions: [],
      groupodevlist: null,
      activeNames: [],
      userTimeLinelist: null,
      activeName: 'first',
      total: 0,
      listLoading: false,
      listQuery: {
        callsign: ''

        // sort: "+id"
      },
      rooms: [

      ],

      joinDevicesDialogVisible: false,
      joinDevicesList: [],
      joinDevicesDialogTitle: '我要加入',
      currentJoinGroupId: null,
      joinedDevicesDialogVisible: false,
      joinedDevicesLoading: false,
      joinedDevicesList: [],
      joinedDevicesDialogTitle: '已加入设备',
      currentJoinedGroupId: null,

      dialogTimeLineVisible: false,
      dialogTimeLineChartVisible: false,
      downloadLoading: false,
      uploadLoading: false
    }
  },
  computed: {
    ...mapState(useAppStore, ['device']),
    filteredGroups() {
      return this.list.filter(group => group.name.includes(this.name))
    }
  },

  created() {
    this.getList()

    this.fetchMyDeviceList({}).then(response => {
      this.mydevicesOptions = Object.values(response.data.items || {})
    }).catch(() => {})
  },
  methods: {
    fetchMyDeviceList,
    updateDevice,
    fetchGroupList,
    fetchGroupListMini,
    fetchGroupDevicesList,
    ValueFilter,
    ...createCrudListMethods({
      download: {
        headers: ['ID', '群组名称', '类型', '在线设备数', '设备总数', '状态'],
        fields: ['id', 'name', 'type', 'online_dev_number', 'total_dev_number', 'status'],
        filename: 'group-list'
      }
    }),
    getList() {
      this.listLoading = true
      this.fetchGroupListMini({}).then(groups => {
        this.list = groups
      }).catch(() => {}).finally(() => {
        this.listLoading = false
      })
    },
    getJoinableDevices(group) {
      return this.mydevicesOptions.filter(device => device.group_id !== group.id)
    },
    openJoinDevicesDialog(group) {
      this.currentJoinGroupId = group.id
      this.joinDevicesDialogTitle = `${group.name} - 我要加入 ${this.getJoinableDevices(group).length}`
      this.joinDevicesList = this.getJoinableDevices(group)
      this.joinDevicesDialogVisible = true
    },
    openJoinedDevicesDialog(group) {
      this.joinedDevicesDialogVisible = true
      this.joinedDevicesDialogTitle = `${group.name} - 已加入设备 ${group.online_dev_number}/${group.total_dev_number}`
      this.currentJoinedGroupId = group.id

      this.joinedDevicesLoading = false
      if (Array.isArray(group.devlist)) {
        this.joinedDevicesList = group.devlist
        return
      }

      this.joinedDevicesList = []
      this.joinedDevicesLoading = true
      fetchGroupDevicesList({ group_id: String(group.id) }).then(response => {
        group.devlist = response.data.items || []
        if (this.currentJoinedGroupId === group.id) this.joinedDevicesList = group.devlist
      }).catch(() => {}).finally(() => {
        if (this.currentJoinedGroupId === group.id) this.joinedDevicesLoading = false
      })
    },
    handleModifiStatus(row, status) {
      ElMessage.success('操作成功')
      row.status = status
    },
    changeGroup(tempData, groupid) {
      updateDevice({ ...tempData, group_id: groupid }).then(response => {
        if (response.code !== 20000) {
          ElMessage.error(response.data?.message || this.$t('device.requestFailed'))
          return
        }
        tempData.group_id = groupid
        this.getList()
        this.joinDevicesDialogVisible = false
        ElMessage.success(response?.data?.message || '操作成功')
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.filter-container {
  margin-bottom: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  align-items: center;

  .filter-item {
    margin-bottom: 0;
    margin-right: 0;
  }

  .search-input {
    width: 240px;

    @media (max-width: 768px) {
      width: 100%;
    }
  }
}

.text {
  font-size: 14px;
}

.item {
  margin-bottom: 18px;
}

.clearfix:before,
.clearfix:after {
  display: table;
  content: "";
}

.clearfix:after {
  clear: both;
}

.group-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(320px, 100%), 1fr));
  gap: 14px;
}

.box-card {
  width: 100%;
  float: none;
  margin-right: 0;
  margin-bottom: 0;
  border-radius: 16px;
  border: 1px solid var(--platform-border);
  background: var(--platform-surface);
  box-shadow: none;
  transition: border-color 0.2s ease;

  &:hover {
    border-color: var(--platform-border-strong);
  }

  :deep(.el-card__body) {
    padding: 0;
  }

  .card-header {
    padding: 18px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    font-weight: 700;
    color: var(--platform-ink);
    border-bottom: 1px solid var(--platform-border);
    box-shadow: inset 3px 0 0 transparent;

    &.type-hall {
      box-shadow: inset 3px 0 0 var(--platform-accent);
    }

    &.type-room {
      box-shadow: inset 3px 0 0 var(--platform-accent-2);
    }

    &.type-link {
      box-shadow: inset 3px 0 0 var(--platform-ink-muted);
    }
  }

  .group-title {
    min-width: 0;
    overflow-wrap: anywhere;
    color: var(--platform-ink);
    font-size: 15px;
    line-height: 1.4;
  }

  .card-content {
    padding: 20px;
  }
}

.join-device-btn {
  border-radius: 999px;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;

  &:hover,
  &:focus {
    transform: translateY(-1px);
    color: var(--platform-accent) !important;
    border-color: var(--platform-border-strong) !important;
    background: linear-gradient(90deg, var(--platform-accent-10) 0%, var(--platform-accent-16) 100%) !important;
    box-shadow: 0 0 0 1px var(--platform-accent-08) inset, 0 10px 22px rgba(0, 0, 0, 0.24);
  }
}

.group-action-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.panel-tab {
  all: unset;
  box-sizing: border-box;
  flex: 1 1 0;
  appearance: none;
  -webkit-appearance: none;
  font: inherit;
  line-height: 1;
  min-height: 52px;
  padding: 12px 16px;
  border-radius: 16px;
  border: 1px solid var(--platform-border);
  background: var(--platform-surface-xlight);
  color: var(--platform-ink-dim);
  display: flex;
  align-items: center;
  min-height: 44px;
  touch-action: manipulation;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  cursor: pointer;
  transition: transform 0.2s ease, border-color 0.2s ease, background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;

  span {
    font-size: 15px;
    font-weight: 700;
  }

  strong {
    font-size: 13px;
    color: var(--platform-ink-dim);
    opacity: 0.8;
  }

  &:hover {
    border-color: var(--platform-border-strong);
    color: var(--platform-ink);
    transform: translateY(-1px);
  }

  &.active {
    background: linear-gradient(90deg, var(--platform-accent-10) 0%, var(--platform-accent-16) 100%);
    border-color: var(--platform-border-strong);
    color: var(--platform-ink);
    box-shadow: 0 0 0 1px var(--platform-accent-08) inset;

    strong {
      color: var(--platform-accent);
    }
  }

  &.primary-action {
    background: linear-gradient(90deg, var(--platform-accent-10) 0%, var(--platform-accent-16) 100%);
    border-color: var(--platform-border-strong);
    color: var(--platform-ink);
    box-shadow: 0 0 0 1px var(--platform-accent-08) inset;

    strong {
      color: var(--platform-accent);
    }
  }
}

.device-pill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.device-pill-list .item {
  margin-bottom: 0;
}

.group-empty-state {
  min-height: 128px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--platform-ink-dim);
  font-size: 14px;
  opacity: 0.7;
}

.joined-devices-dialog {
  min-height: 220px;
}

.joined-device-list {
  max-height: 420px;
  overflow-y: auto;
  padding-right: 6px;
  scrollbar-width: thin;
  scrollbar-color: var(--platform-accent-42) var(--platform-surface-68);

  &::-webkit-scrollbar {
    width: 10px;
  }

  &::-webkit-scrollbar-track {
    background: var(--platform-surface-68);
    border-radius: 999px;
  }

  &::-webkit-scrollbar-thumb {
    background: linear-gradient(180deg, var(--platform-accent-42) 0%, var(--platform-accent-72) 100%);
    border-radius: 999px;
    border: 2px solid var(--platform-surface-68);
  }

  &::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(180deg, var(--platform-accent-62) 0%, var(--platform-accent-72) 100%);
  }

  &::-webkit-scrollbar-corner {
    background: transparent;
  }
}

.dialog-empty-state {
  min-height: 220px;
}

:deep(.el-tag) {
  border-radius: 999px;
  border-color: var(--platform-border-lighter);
  background: var(--platform-surface-80);
  color: var(--platform-ink);
}

:deep(.group-device-online-tag) {
  color: var(--platform-accent) !important;
  border-color: var(--platform-border-strong) !important;
  background: linear-gradient(135deg, var(--platform-accent-20) 0%, var(--platform-accent-14) 100%) !important;
  box-shadow: 0 0 0 1px var(--platform-accent-08) inset, 0 10px 24px var(--platform-accent-12);
}

:deep(.group-device-offline-tag) {
  color: var(--platform-ink-dim) !important;
  border-color: var(--platform-border) !important;
  background: var(--platform-surface-80) !important;
}

@media (max-width: 479px) {
  .box-card .card-content,
  .box-card .card-header {
    padding: 14px;
  }

  .group-action-grid {
    gap: 8px;
  }

  .panel-tab {
    flex-wrap: wrap;
    gap: 4px 8px;
    padding: 9px 10px;
  }
}

.device-pill-list .item,
.device-pill-list :deep(.el-tag),
.join-device-btn {
  max-width: 100%;
}

.device-pill-list :deep(.el-tag),
.join-device-btn {
  height: auto;
  min-height: 30px;
  padding-block: 5px;
  white-space: normal;
  overflow-wrap: anywhere;
}

/* ==========================================================================
   Endfield 终末地工业主题 —— 分组页（编组卡）
   全部规则包在 [data-theme='endfield'] 内，其余主题不受影响。
   卡片左上编号为 CSS 计数器，纯展示。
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
  $ef-header: #0f0f0f;

  // 筛选栏：底部细线 + 方角搜索框
  .groups-page .filter-container {
    padding-bottom: 14px;
    border-bottom: 1px solid #{$ef-line};
  }

  .groups-page .filter-container :deep(.el-input__wrapper) {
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

  .groups-page .filter-container :deep(.el-input__inner) {
    font-family: #{$ef-mono};
    letter-spacing: 0.02em;
  }

  // 编组卡网格：卡片左上编号
  .group-grid {
    counter-reset: ef-group;
  }

  // 编组卡：方角、右上切角、hover 黄边
  .groups-page .box-card {
    position: relative;
    border-radius: 2px;
    border: 1px solid #{$ef-line};
    background: #{$ef-surface};
    box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.5);
    transition: border-color 0.2s ease;

    &:hover {
      border-color: #{$ef-signal};
      box-shadow: 5px 5px 0 rgba(0, 0, 0, 0.5);
    }
  }

  .groups-page .box-card .card-header {
    background: #{$ef-header};
    border-bottom: 1px solid #{$ef-line};
    padding: 14px 18px;

    // 左上编号（CSS 计数器，纯展示）
    &::before {
      counter-increment: ef-group;
      content: counter(ef-group, decimal-leading-zero);
      flex-shrink: 0;
      font-family: #{$ef-mono};
      font-size: 14px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #{$ef-signal};
      letter-spacing: 0.04em;
    }

    &.type-hall {
      box-shadow: inset 3px 0 0 #{$ef-signal};
    }

    &.type-room {
      box-shadow: inset 3px 0 0 #{$ef-ink-dim};
    }

    &.type-link {
      box-shadow: inset 3px 0 0 #{$ef-ink-muted};
    }
  }

  .groups-page .box-card .group-title {
    font-family: #{$ef-mono};
    font-weight: 700;
    letter-spacing: 0.02em;
  }

  .groups-page .box-card .card-content {
    padding: 18px;
  }

  // 成员数：等宽大字读数
  .groups-page .panel-tab {
    border-radius: 0;
    background: #{$ef-surface-raised};
    border: 1px solid #{$ef-line};
    transform: none;
    transition: border-color 0.2s ease, background 0.2s ease, color 0.2s ease;

    span {
      font-family: #{$ef-mono};
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: #{$ef-ink-dim};
    }

    strong {
      font-family: #{$ef-mono};
      font-size: 22px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #{$ef-ink};
      opacity: 1;
      letter-spacing: 0.02em;
    }

    &:hover {
      border-color: #{$ef-signal};
      color: #{$ef-ink};
      transform: none;
      background: rgba(255, 250, 0, 0.06);
    }

    &.primary-action {
      background: transparent;
      border-color: #{$ef-line-strong};

      strong {
        color: #{$ef-signal};
      }
    }

    &.primary-action:hover {
      border-color: #{$ef-signal};
      background: rgba(255, 250, 0, 0.06);
    }
  }

  // 设备列表弹窗：方角等宽设备条目
  .groups-page {
    :deep(.el-tag) {
      border-radius: 0 !important;
      font-family: #{$ef-mono};
      font-variant-numeric: tabular-nums;
    }

    .group-device-online-tag {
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

    .group-device-offline-tag {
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
  }

  .groups-page .join-device-btn {
    border-radius: 0;
    font-family: #{$ef-mono};
    font-variant-numeric: tabular-nums;
    transform: none;

    &:hover,
    &:focus {
      transform: none;
      color: #{$ef-signal} !important;
      border-color: #{$ef-signal} !important;
      background: rgba(255, 250, 0, 0.08) !important;
      box-shadow: none !important;
    }
  }

  .groups-page .group-empty-state {
    font-family: #{$ef-mono};
    font-size: 12px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: #{$ef-ink-muted};
  }

  .groups-page .dialog-footer .el-button {
    border-radius: 0;
    font-family: #{$ef-mono};
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }
}
</style>
