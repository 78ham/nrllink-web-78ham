<template>
  <div class="app-container platform-theme-page setup-register-page">
    <div class="filter-container platform-theme-toolbar admin-list-toolbar">
      <div class="admin-list-filters">
        <el-input
          v-model="listQuery.callsign"
          :placeholder="$t('device.callsign')"
          class="filter-item search-input"
          clearable
          @keyup.enter="handleFilter"
        />

        <el-input
          v-model="listQuery.namephone"
          :placeholder="$t('Account.namephone')"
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
          {{ $t('employee.search') }}
        </el-button>

        <el-button
          v-waves
          :loading="downloadLoading"
          class="filter-item action-btn action-btn-secondary"
          type="primary"
          @click="handleDownload"
        >
          <el-icon>
            <Download />
          </el-icon>
          {{ $t('employee.export') }}
        </el-button>

        <!-- Auto-Approve Daemon Switch Capsule -->
        <button
          type="button"
          class="toolbar-capsule auto-approve-capsule"
          :class="{ 'is-active': autoApproveEnabled }"
          :aria-pressed="autoApproveEnabled"
          :title="autoApproveEnabled ? '自动审批模式运行中，新注册用户将自动审批' : '点击开启无人值守自动审批模式'"
          @click="toggleAutoApprove"
        >
          <span class="capsule-indicator" :class="{ 'is-pulsing': autoApproveEnabled }" />
          <span>自动审批: {{ autoApproveEnabled ? '运行中' : '未开启' }}</span>
          <span v-if="autoApprovedCount > 0" class="auto-count-tag">已审 {{ autoApprovedCount }}</span>
        </button>

        <!-- Batch Approve All Pending Button -->
        <el-button
          v-if="pendingCount > 0"
          v-waves
          :loading="batchApproving"
          class="filter-item action-btn action-btn-success batch-action"
          type="success"
          @click="handleBatchApproveAll"
        >
          <el-icon><Check /></el-icon>
          一键全审 ({{ pendingCount }}人待审)
        </el-button>

        <!-- Batch Approve Selected Button -->
        <el-button
          v-if="selectedPending.length > 0"
          v-waves
          :loading="batchApproving"
          class="filter-item action-btn action-btn-success batch-action"
          type="success"
          @click="handleBatchApproveSelected"
        >
          <el-icon><Check /></el-icon>
          批量审批 ({{ selectedPending.length }})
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
        <el-table-column label="" width="45" align="center">
          <template #header>
            <el-checkbox
              :model-value="pendingCount > 0 && selectedPending.length === pendingCount"
              :indeterminate="selectedPending.length > 0 && selectedPending.length < pendingCount"
              :disabled="pendingCount === 0"
              aria-label="选择本页全部待审申请"
              @change="checked => selectedIds = checked ? pendingList.map(item => item.id) : []"
            />
          </template>
          <template #default="{ row }">
            <el-checkbox
              v-if="row.status === 1"
              :model-value="selectedIds.includes(row.id)"
              :aria-label="`选择申请 ${row.callsign}`"
              @change="checked => selectRow(row, checked)"
            />
          </template>
        </el-table-column>
        <el-table-column :label="$t('employee.id')" prop="id" sortable="custom" align="center" min-width="80">
          <template #default="scope">
            <span>{{ scope.row.id }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('employee.callsign')" min-width="150" align="center">
          <template #default="scope">
            <el-tag class="callsign-tag">{{ scope.row.callsign || '--' }}</el-tag>
          </template>
        </el-table-column>

        <el-table-column :label="$t('employee.name')" min-width="140" align="center">
          <template #default="scope">
            <div class="primary-cell">{{ scope.row.name || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('employee.phone')" min-width="140" align="center">
          <template #default="scope">
            <span>{{ scope.row.phone || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('employee.address')" min-width="220" align="center">
          <template #default="scope">
            <div class="note-cell">{{ scope.row.address || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('register.mail')" min-width="220" align="center">
          <template #default="scope">
            <div class="mail-cell">{{ scope.row.mail || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column :label="$t('register.create_time')" min-width="180" align="center">
          <template #default="scope">
            <span>{{ scope.row.create_time || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('register.update_time')" min-width="180" align="center">
          <template #default="scope">
            <span>{{ scope.row.update_time || '--' }}</span>
          </template>
        </el-table-column>

        <el-table-column :label="$t('employee.status')" min-width="130" align="center">
          <template #default="scope">
            <el-tag :class="statusClass(scope.row.status)" class="register-status-tag">
              {{ statusFilter(scope.row.status) }}
            </el-tag>
          </template>
        </el-table-column>

        <el-table-column :label="$t('register.note')" min-width="220" align="center">
          <template #default="scope">
            <div class="note-cell">{{ scope.row.note || '--' }}</div>
          </template>
        </el-table-column>

        <el-table-column
          :label="$t('employee.actions')"
          align="center"
          min-width="220"
          class-name="small-padding fixed-width"
        >
          <template #default="{ row }">
            <el-button
              v-if="row.status === 1"
              type="success"
              size="small"
              class="compact-btn quick-approve-btn"
              @click="handleQuickApprove(row)"
            >快捷通过</el-button>

            <el-button
              v-if="row.status === 1"
              type="success"
              plain
              size="small"
              class="compact-btn audit-btn"
              @click="handleUpdate(row)"
            >{{ $t('register.audit') }}</el-button>

            <el-button
              size="small"
              type="danger"
              plain
              class="compact-btn delete-btn"
              @click="handleDelete(row)"
            >{{ $t('employee.delete') }}</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div v-else v-loading="listLoading" class="register-card-grid admin-card-grid">
      <el-empty v-if="!listLoading && !list.length" />
      <article v-for="item in list" :key="item.id" class="register-card">
        <div class="register-card__header">
          <div class="register-card__headline">
            <el-checkbox
              v-if="item.status === 1"
              :model-value="selectedIds.includes(item.id)"
              :aria-label="`选择申请 ${item.callsign}`"
              @change="checked => selectRow(item, checked)"
            />
            <el-tag size="small" effect="dark" class="register-id-tag">#{{ item.id }}</el-tag>
            <div>
              <h3>{{ item.name || '--' }}</h3>
              <el-tag class="callsign-tag">{{ item.callsign || '--' }}</el-tag>
            </div>
          </div>
          <el-tag :class="statusClass(item.status)" class="register-status-tag">{{ statusFilter(item.status) }}</el-tag>
        </div>
        <div class="register-card__body">
          <div class="register-card__row"><span class="register-card__label">{{ $t('employee.phone') }}</span><span class="register-card__value">{{ item.phone || '--' }}</span></div>
          <div class="register-card__row"><span class="register-card__label">{{ $t('register.mail') }}</span><span class="register-card__value">{{ item.mail || '--' }}</span></div>
          <div class="register-card__row"><span class="register-card__label">{{ $t('register.create_time') }}</span><span class="register-card__value">{{ item.create_time || '--' }}</span></div>
          <div class="register-card__row"><span class="register-card__label">{{ $t('register.update_time') }}</span><span class="register-card__value">{{ item.update_time || '--' }}</span></div>
          <div class="register-card__row register-card__row--stack"><span class="register-card__label">{{ $t('employee.address') }}</span><p class="register-card__note">{{ item.address || '--' }}</p></div>
          <div class="register-card__row register-card__row--stack"><span class="register-card__label">{{ $t('register.note') }}</span><p class="register-card__note">{{ item.note || '--' }}</p></div>
        </div>
        <div class="register-card__actions">
          <el-button v-if="item.status === 1" type="success" size="small" class="compact-btn quick-approve-btn" @click="handleQuickApprove(item)">快捷通过</el-button>
          <el-button v-if="item.status === 1" type="success" plain size="small" class="compact-btn audit-btn" @click="handleUpdate(item)">{{ $t('register.audit') }}</el-button>
          <el-button size="small" type="danger" plain class="compact-btn delete-btn" @click="handleDelete(item)">{{ $t('employee.delete') }}</el-button>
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

    <el-dialog v-model="dialogFormVisible" :title="textMap[dialogStatus]" class="platform-theme-dialog setup-register-dialog">
      <el-form
        ref="dataForm"
        :rules="rules"
        :model="temp"
        label-position="right"
        label-width="140px"
        class="setup-register-form"
      >
        <el-form-item :label="$t('employee.callsign')" prop="callsign">
          <el-input v-model="temp.callsign" />
        </el-form-item>

        <el-form-item :label="$t('employee.name')" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>

        <el-form-item :label="$t('employee.phone')" prop="phone">
          <el-input v-model="temp.phone" />
        </el-form-item>

        <el-form-item :label="$t('employee.address')" prop="address">
          <el-input v-model="temp.address" />
        </el-form-item>

        <el-form-item :label="$t('register.mail')" prop="mail">
          <el-input v-model="temp.mail" />
        </el-form-item>

        <div class="license-preview-panel">
          <div class="license-preview-title">操作证和电台执照</div>
          <div v-if="license" class="license-preview-shell">
            <img
              :src="license"
              alt="操作证和电台执照"
              class="license-preview-image"
              @click="showlicenseFullScreenImage"
            >
          </div>
          <div v-else class="image-empty-state">暂无证照图片</div>
        </div>

        <div v-if="showlicenseFullScreen" class="fullscreen-overlay" @click.self="closelicenseFullScreen">
          <img :src="originallicenseImage" alt="原图" class="fullscreen-image">
          <button class="close-button" @click="closelicenseFullScreen">关闭</button>
        </div>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogFormVisible = false">{{ $t('employee.cancel') }}</el-button>
          <el-button type="success" @click="auditData()">{{ $t('register.audited') }}</el-button>
          <el-button type="primary" @click="updateData()">{{ $t('employee.confirm') }}</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {
  listReg,
  addReg,
  deleteReg,
  updateReg,
  getImage
} from '@/api/register'
import waves from '@/directive/waves'
import Pagination from '@/components/Pagination/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createCrudListMethods, reportMutationError } from '@/composables/useCrudList'
import { useListView } from '@/composables/useListView'

export default {
  name: 'SetupRegisterPage',
  components: { Pagination },
  directives: { waves },

  setup: useListView,
  data() {
    return {
      tableKey: 0,
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        page: 1,
        limit: 10,
        sort: '-id',
        callsign: '',
        namephone: ''
      },
      certificate: '',
      license: '',
      showcertificateFullScreen: false,
      showlicenseFullScreen: false,
      originalcertificateImage: null,
      originallicenseImage: null,
      importanceOptions: [1, 2, 3],
      statusOptions: ['未审核', '未通过', '审核通过'],
      showReviewer: false,
      temp: {
        id: undefined,
        name: '',
        callsign: '',
        sex: '',
        phone: '',
        address: '',
        mail: '',
        note: '',
        status: 1
      },
      roles: [],
      dialogFormVisible: false,
      dialogStatus: '',
      textMap: {
        update: 'Edit',
        create: 'Create'
      },
      dialogPvVisible: false,
      pvData: [],
      rules: {
        callsign: [{ required: true, message: '呼号是必选项', trigger: 'change' }],
        gird: [{ required: true, message: '网格是必选项', trigger: 'change' }],
        name: [{ required: true, message: '姓名是必选项', trigger: 'change' }],
        sex: [{ required: true, message: '性别是必选项', trigger: 'change' }],
        roles: [{ required: true, message: '角色是必选项', trigger: 'change' }],
        birthday: [{ required: true, message: '生日是必选项', trigger: 'change' }],
        job_time: [{ required: true, message: '入职时间是必选项', trigger: 'change' }],
        timestamp: [{ type: 'date', required: true, message: '入职时间是必选项', trigger: 'change' }],
        phone: [{ required: true, message: '电话号码是必选项', trigger: 'blur' }]
      },
      downloadLoading: false,
      autoApproveEnabled: localStorage.getItem('reg_auto_approve_enabled') === '1',
      autoApproveTimer: null,
      autoApprovedCount: 0,
      batchApproving: false,
      selectedIds: []
    }
  },
  computed: {
    pendingList() {
      return (this.list || []).filter(item => item.status === 1)
    },
    selectedPending() {
      return this.pendingList.filter(item => this.selectedIds.includes(item.id))
    },
    pendingCount() {
      return this.pendingList.length
    }
  },

  watch: {
    list() {
      this.selectedIds = []
    }
  },
  created() {
    this.getList()
    if (this.autoApproveEnabled) {
      this.startAutoApproveDaemon()
    }
  },
  beforeUnmount() {
    this.stopAutoApproveDaemon()
  },
  methods: {
    ...createCrudListMethods({
      fetchList: listReg,
      download: {
        headers: ['ID', '姓名', '呼号', '状态'],
        fields: ['id', 'name', 'callsign', 'status'],
        filename: 'register-list',
        transformRow(row) {
          return { ...row, status: this.statusFilter(row.status) }
        }
      }
    }),
    statusFilter(status) {
      const statusMap = {
        1: '未审核',
        2: '审核通过'
      }
      return statusMap[status] || '未知'
    },
    statusClass(status) {
      if (status === 2) return 'status-approved'
      if (status === 1) return 'status-pending'
      return 'status-neutral'
    },
    showcertificateFullScreenImage() {
      this.showcertificateFullScreen = true
    },
    closecertificateFullScreen() {
      this.showcertificateFullScreen = false
    },
    showlicenseFullScreenImage() {
      this.showlicenseFullScreen = true
    },
    closelicenseFullScreen() {
      this.showlicenseFullScreen = false
    },
    resetTemp() {
      this.temp = {
        id: undefined,
        name: '',
        phone: '',
        roles: [],
        password: '',
        address: '',
        mail: '',
        note: '',
        status: 1
      }
    },
    handleUpdate(row) {
      this.temp = Object.assign({}, row)
      this.dialogStatus = 'update'

      if (row.license_path) {
        getImage({ path: row.license_path }).then(response => {
          this.license = `data:image/jpeg;base64,${response.data}`
          this.originallicenseImage = this.license
        }).catch(() => {
          this.license = ''
          this.originallicenseImage = ''
          ElMessage.warning('证书图片加载失败')
        })
      } else {
        this.license = ''
        this.originallicenseImage = ''
      }

      this.dialogFormVisible = true

      this.$nextTick(() => {
        this.$refs.dataForm.clearValidate()
      })
    },
    updateData() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          const tempData = Object.assign({}, this.temp)
          updateReg(tempData).then(response => {
            if (reportMutationError(response)) return
            this.getList()
            this.dialogFormVisible = false
            ElMessage.success(response?.data?.message || '更新成功')
          }).catch(() => {})
        }
      })
    },
    auditData() {
      this.$refs.dataForm.validate(valid => {
        if (valid) {
          const tempData = Object.assign({}, this.temp)
          addReg(tempData).then(response => {
            if (reportMutationError(response)) return
            this.getList()
            this.dialogFormVisible = false
            ElMessage.success(response?.data?.message || '操作完成')
          }).catch(() => {})
        }
      })
    },
    handleDelete(row) {
      ElMessageBox.confirm(`此操作将删除:${row.name}-${row.callsign}, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
        .then(() => deleteReg(row))
        .then(response => {
          if (reportMutationError(response)) return
          ElMessage.success(response?.data?.message || '操作完成')
          this.getList()
        })
        .catch(action => {
          if (action === 'cancel') ElMessage.info('已取消删除')
        })
    },
    selectRow(row, checked) {
      this.selectedIds = checked
        ? [...this.selectedIds, row.id]
        : this.selectedIds.filter(id => id !== row.id)
    },
    // 并发提交一批审批请求，返回成功数（取代逐条串行 await，避免 N+1 慢请求）
    async approveBatch(targets) {
      const results = await Promise.allSettled(targets.map(item => addReg(item)))
      return results.filter(r => r.status === 'fulfilled' && r.value && r.value.code === 20000).length
    },
    async handleQuickApprove(row) {
      try {
        const res = await addReg(row)
        if (res && res.code === 20000) {
          ElMessage.success(`呼号 ${row.callsign || row.name} 审核通过`)
          this.getList()
        } else {
          ElMessage.warning(res?.data?.message || '审核操作完成')
          this.getList()
        }
      } catch (err) {
        console.error('Quick approve failed:', err)
        ElMessage.error('审批请求异常，请稍后重试')
      }
    },
    async handleBatchApproveSelected() {
      const targets = this.selectedPending
      if (targets.length === 0) {
        ElMessage.warning('请勾选需要审核的待审用户')
        return
      }

      try {
        await ElMessageBox.confirm(`确认批量审批通过选中的 ${targets.length} 位待审用户？`, '批量审批确认', {
          confirmButtonText: '确定审批',
          cancelButtonText: '取消',
          type: 'success'
        })
      } catch (e) {
        return
      }

      this.batchApproving = true
      const successCount = await this.approveBatch(targets)
      this.batchApproving = false
      ElMessage.success(`批量审批完成：成功审批 ${successCount} / ${targets.length} 人`)
      this.getList()
    },
    async handleBatchApproveAll() {
      const targets = this.pendingList
      if (targets.length === 0) {
        ElMessage.info('当前没有待审核的申请')
        return
      }

      try {
        await ElMessageBox.confirm(`确认一键审批通过当前全部 ${targets.length} 位待审用户？`, '一键全部审批确认', {
          confirmButtonText: '一键全部通过',
          cancelButtonText: '取消',
          type: 'warning'
        })
      } catch (e) {
        return
      }

      this.batchApproving = true
      const successCount = await this.approveBatch(targets)
      this.batchApproving = false
      ElMessage.success(`一键审批完成：成功自动审批 ${successCount} 位用户`)
      this.getList()
    },
    toggleAutoApprove() {
      this.autoApproveEnabled = !this.autoApproveEnabled
      localStorage.setItem('reg_auto_approve_enabled', this.autoApproveEnabled ? '1' : '0')

      if (this.autoApproveEnabled) {
        ElMessage.success('已开启自动审批模式：系统将自动轮询并自动审批新注册用户')
        this.startAutoApproveDaemon()
      } else {
        ElMessage.info('已暂停自动审批模式')
        this.stopAutoApproveDaemon()
      }
    },
    startAutoApproveDaemon() {
      this.stopAutoApproveDaemon()
      this.runAutoApproveCheck()
      this.autoApproveTimer = window.setInterval(() => {
        this.runAutoApproveCheck()
      }, 12000)
    },
    stopAutoApproveDaemon() {
      if (this.autoApproveTimer) {
        clearInterval(this.autoApproveTimer)
        this.autoApproveTimer = null
      }
    },
    async runAutoApproveCheck() {
      if (!this.autoApproveEnabled) return
      if (document.hidden) return // 页面不可见时暂停，回到可见后由下一个轮询周期自动恢复
      try {
        const response = await listReg({ ...this.listQuery, page: 1, limit: 50 })
        const items = response?.data?.items || []
        const pendings = items.filter(i => i.status === 1)

        if (pendings.length > 0) {
          const newlyApproved = await this.approveBatch(pendings)
          this.autoApprovedCount += newlyApproved

          if (newlyApproved > 0) {
            ElMessage.success(`【自动审批】已自动审批通过 ${newlyApproved} 位新注册用户`)
            this.getList()
          }
        }
      } catch (err) {
        console.error('Auto approve check error:', err)
      }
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

.setup-register-page {
  .primary-cell {
    color: var(--platform-ink);
    font-weight: 700;
  }

  .callsign-tag {
    color: var(--action-at-text, #9effea) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.28)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(14, 77, 78, 0.26) 0%, rgba(12, 42, 67, 0.22) 100%)) !important;
  }

  .mail-cell,
  .note-cell {
    color: var(--platform-note-text, rgba(228, 239, 255, 0.74));
    line-height: 1.5;
    word-break: break-word;
    padding: 0 4px;
  }

  .register-status-tag {
    min-width: 82px;
    justify-content: center;
    font-weight: 700;
  }

  .status-approved {
    color: var(--action-at-text, #9effea) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.34)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(17, 89, 80, 0.42) 0%, rgba(12, 48, 71, 0.32) 100%)) !important;
  }

  .status-pending {
    color: var(--action-change-text, #ffd88c) !important;
    border-color: var(--action-change-border, rgba(255, 194, 86, 0.36)) !important;
    background: var(--action-change-bg, linear-gradient(135deg, rgba(96, 68, 23, 0.34) 0%, rgba(62, 42, 16, 0.24) 100%)) !important;
  }

  .status-neutral {
    color: var(--platform-chip-text, rgba(228, 239, 255, 0.82)) !important;
    border-color: var(--platform-chip-border, rgba(104, 176, 255, 0.2)) !important;
    background: var(--platform-chip-bg, rgba(12, 31, 58, 0.72)) !important;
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

  .audit-btn {
    color: var(--action-at-text, #96ffe7) !important;
    border-color: var(--action-at-border, rgba(54, 240, 203, 0.4)) !important;
    background: var(--action-at-bg, linear-gradient(135deg, rgba(15, 87, 79, 0.34) 0%, rgba(13, 54, 77, 0.26) 100%)) !important;
  }

  .quick-approve-btn {
    background: #10b981 !important;
    border-color: #10b981 !important;
    color: #ffffff !important;
    font-weight: 600;

    &:hover {
      background: #059669 !important;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.35);
    }
  }

  .auto-approve-capsule {
    &.is-active {
      border-color: #10b981 !important;
      background: rgba(16, 185, 129, 0.14) !important;
      color: var(--platform-ink) !important;
    }

    .is-pulsing {
      animation: pulseGreen 1.2s infinite ease-in-out;
    }

    .auto-count-tag {
      font-size: 11px;
      padding: 1px 6px;
      border-radius: 999px;
      background: #10b981;
      color: #ffffff;
      font-weight: 700;
    }
  }

  @keyframes pulseGreen {
    0%, 100% {
      transform: scale(1);
      box-shadow: 0 0 0 rgba(16, 185, 129, 0.4);
    }
    50% {
      transform: scale(1.3);
      box-shadow: 0 0 10px rgba(16, 185, 129, 0.8);
    }
  }

  .delete-btn {
    color: var(--action-delete-text, #ffb3bf) !important;
    border-color: var(--action-delete-border, rgba(255, 116, 145, 0.4)) !important;
    background: var(--action-delete-bg, linear-gradient(135deg, rgba(82, 24, 42, 0.34) 0%, rgba(56, 18, 34, 0.26) 100%)) !important;
  }

  :deep(.el-table td.el-table__cell) {
    padding: 12px 0;
  }

  :deep(.el-table th.el-table__cell) {
    height: 56px;
    font-weight: 700;
  }
}

.setup-register-form {
  width: min(100%, 620px);
  margin: 0 auto;
}

.register-card-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap:18px; padding:10px; }
.register-card { border-radius:24px; border:1px solid var(--platform-border-light); background:var(--platform-shell); box-shadow:0 18px 44px rgba(15,23,42,.08); padding:18px; display:flex; flex-direction:column; gap:16px; }
.register-card__header { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
.register-card__headline { min-width:0; display:flex; align-items:center; gap:10px; }
.register-card__headline h3 { margin:0 0 6px; font-size:18px; line-height:1.35; color:var(--platform-ink); word-break:break-word; }
.register-id-tag { color:var(--platform-id-text, #9cccff) !important; border-color:var(--platform-id-border, rgba(88,184,255,.34)) !important; background:var(--platform-id-bg, rgba(20,48,84,.72)) !important; }
.register-card__body { display:flex; flex-direction:column; gap:12px; }
.register-card__row { display:grid; grid-template-columns:minmax(84px, 96px) minmax(0, 1fr); align-items:center; gap:12px; padding:12px 14px; border-radius:16px; background:var(--platform-surface-xlight); border:1px solid var(--platform-border-light); }
.register-card__row--stack { align-items:flex-start; flex-direction:column; }
.register-card__label { color:var(--platform-note-text, rgba(228,239,255,.54)); font-size:12px; letter-spacing:.02em; }
.register-card__value, .register-card__note { color:var(--platform-ink); line-height:1.55; text-align:left; word-break:break-word; min-width:0; }
.register-card__note { width:100%; margin:0; text-align:left; color:var(--platform-note-text, rgba(228,239,255,.78)); }
.register-card__actions { display:flex; flex-wrap:wrap; justify-content:flex-end; gap:10px; }

.license-preview-panel {
  margin-top: 12px;
  padding: 18px;
  border-radius: 20px;
  border: 1px solid var(--platform-border-light);
  background: var(--platform-surface-light);
}

.license-preview-title {
  margin-bottom: 14px;
  color: var(--platform-ink);
  font-size: 16px;
  font-weight: 700;
}

.license-preview-shell {
  display: inline-flex;
  max-width: 100%;
  padding: 10px;
  border-radius: 18px;
  border: 1px solid rgba(104, 176, 255, 0.14);
  background: rgba(8, 23, 45, 0.72);
}

.license-preview-image {
  max-width: min(100%, 360px);
  border-radius: 12px;
  cursor: zoom-in;
}

.image-empty-state {
  color: var(--platform-empty-text, rgba(228, 239, 255, 0.52));
}

.fullscreen-overlay {
  position: fixed;
  inset: 0;
  background: rgba(3, 8, 18, 0.88);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.fullscreen-image {
  max-width: 90%;
  max-height: 90%;
  border: 1px solid rgba(104, 176, 255, 0.18);
  border-radius: 16px;
  box-shadow: 0 24px 56px rgba(0, 0, 0, 0.45);
}

.close-button {
  position: absolute;
  top: 20px;
  right: 20px;
  background: linear-gradient(135deg, rgba(82, 24, 42, 0.84) 0%, rgba(56, 18, 34, 0.92) 100%);
  color: #fff;
  border: 1px solid rgba(255, 116, 145, 0.36);
  padding: 10px 15px;
  border-radius: 12px;
  font-size: 14px;
  cursor: pointer;
}

.close-button:hover {
  filter: brightness(1.08);
}

@media (max-width: 767px) {

  .setup-register-page {
    .compact-btn {
      min-width: 72px;
      margin: 4px !important;
    }
  }

  .register-card-grid { grid-template-columns: 1fr; gap: 14px; padding: 6px 0 0; }
  .register-card { padding: 14px; border-radius: 18px; gap: 14px; }
  .register-card__header { flex-direction: column; align-items: stretch; gap: 10px; }
  .register-card__headline { width: 100%; align-items: flex-start; }
  .register-card__headline h3 { font-size: 17px; }
  .register-card__row { grid-template-columns: 80px minmax(0, 1fr); gap: 10px; padding: 10px 12px; }
  .register-card__row--stack { display: flex; flex-direction: column; align-items: flex-start; }
  .register-card__actions { justify-content: stretch; flex-direction: column; gap: 8px; }
  .register-card__actions .compact-btn { width: 100%; margin: 0 !important; }
}
.table-responsive { width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }

/* ==================================================================
   Endfield Industrial 主题覆盖（仅 html[data-theme='endfield'] 生效）
   ================================================================== */
[data-theme='endfield'] {
  .setup-register-page {
    .admin-list-toolbar {
      position: relative;
      padding: 26px 0 12px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--ef-line, #383838);

      &::before {
        content: 'SEC // 05';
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

    .admin-list-actions :deep(.el-button--success:not(.is-plain)) {
      color: var(--ef-on-signal, #191919);
      background: #00d872;
      border-color: #00d872;
    }

    .admin-list-actions :deep(.el-button--success.is-plain) {
      color: #00d872;
      background: rgba(0, 216, 114, 0.08);
      border-color: rgba(0, 216, 114, 0.45);
    }

    .action-btn-secondary {
      color: var(--ef-ink-dim, #b3b3b3) !important;
      background: transparent !important;
      border-color: rgba(255, 255, 255, 0.18) !important;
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

    .auto-approve-capsule {
      &.is-active {
        border-color: var(--ef-signal, #fffa00) !important;
        background: rgba(255, 250, 0, 0.08) !important;
        color: var(--ef-signal, #fffa00) !important;
      }

      .is-pulsing {
        box-shadow: none;
        animation: ef-register-blink 1400ms steps(2, end) infinite;
      }

      .auto-count-tag {
        border-radius: 2px;
        background: var(--ef-signal, #fffa00);
        color: var(--ef-on-signal, #191919);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        letter-spacing: 0.08em;
      }
    }

    .table-shell {
      position: relative;
      padding-top: 16px;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10px;
        right: 10px;
        height: 3px;
        pointer-events: none;
        background-color: #191919;
        background-image: repeating-linear-gradient(-45deg, #fffa00 0 6px, transparent 6px 12px);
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

    .primary-cell {
      color: var(--ef-ink, #fafafa);
    }

    .callsign-tag {
      border-radius: 2px !important;
      color: var(--ef-signal, #fffa00) !important;
      border-color: rgba(255, 250, 0, 0.35) !important;
      background: rgba(255, 250, 0, 0.08) !important;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      letter-spacing: 0.08em;
    }

    .register-id-tag {
      border-radius: 2px !important;
      color: var(--ef-ink-muted, #626262) !important;
      border-color: var(--ef-line, #383838) !important;
      background: rgba(255, 255, 255, 0.03) !important;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
    }

    .register-status-tag {
      border-radius: 2px;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.08em;
    }

    .status-approved {
      color: #00d872 !important;
      border-color: rgba(0, 216, 114, 0.45) !important;
      background: rgba(0, 216, 114, 0.1) !important;
    }

    .status-pending {
      color: #fc6c00 !important;
      border-color: rgba(252, 108, 0, 0.45) !important;
      background: rgba(252, 108, 0, 0.1) !important;
    }

    .status-neutral {
      color: var(--ef-ink-dim, #b3b3b3) !important;
      border-color: var(--ef-line, #383838) !important;
      background: rgba(255, 255, 255, 0.04) !important;
    }

    .mail-cell,
    .note-cell {
      color: var(--ef-ink-dim, #b3b3b3);
    }

    .compact-btn {
      border-radius: 2px;
      box-shadow: none;

      &:hover {
        transform: none;
        box-shadow: none;
      }
    }

    .quick-approve-btn {
      color: var(--ef-on-signal, #191919) !important;
      background: var(--ef-signal, #fffa00) !important;
      border-color: var(--ef-signal, #fffa00) !important;
      font-weight: 700;

      &:hover {
        color: var(--ef-signal, #fffa00) !important;
        background: var(--ef-on-signal, #191919) !important;
        box-shadow: none;
      }
    }

    .audit-btn {
      color: #00d872 !important;
      border-color: rgba(0, 216, 114, 0.45) !important;
      background: rgba(0, 216, 114, 0.08) !important;
      box-shadow: none !important;
    }

    .delete-btn {
      color: #f74040 !important;
      border-color: rgba(247, 64, 64, 0.5) !important;
      background: rgba(247, 64, 64, 0.08) !important;
      box-shadow: none !important;

      &:hover {
        color: #141414 !important;
        background: #f74040 !important;
      }
    }

    .register-card-grid {
      counter-reset: ef-card;
      gap: 16px;
    }

    .register-card {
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

    .register-card:first-child::before {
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

    .register-card__headline h3 {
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

    .register-card__row {
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 0;
      background: var(--ef-surface-raised, #1f1f1f);
    }

    .register-card__label {
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .register-card__note {
      color: var(--ef-ink-dim, #b3b3b3);
    }

    .license-preview-panel {
      border: 1px solid var(--ef-line, #383838);
      border-radius: 0;
      background: var(--ef-surface-raised, #1f1f1f);
    }

    .license-preview-title {
      padding-bottom: 10px;
      margin-bottom: 14px;
      border-bottom: 1px solid var(--ef-line, #383838);
      color: var(--ef-ink, #fafafa);
      font-size: 15px;
      font-weight: 800;
      letter-spacing: -0.02em;

      &::before {
        content: '02';
        margin-right: 10px;
        padding-right: 10px;
        border-right: 1px solid rgba(255, 250, 0, 0.3);
        color: var(--ef-signal, #fffa00);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        font-size: 12px;
        letter-spacing: 0.12em;
      }
    }

    .license-preview-shell {
      padding: 6px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 0;
      background: #0a0a0a;
    }

    .license-preview-image {
      border-radius: 0;
    }

    .image-empty-state {
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.08em;
    }

    .fullscreen-overlay {
      background: rgba(0, 0, 0, 0.94);
      backdrop-filter: none;
    }

    .fullscreen-image {
      border: 1px solid var(--ef-line-strong, #626262);
      border-radius: 0;
      box-shadow: 0 0 0 1px #000000;
    }

    .close-button {
      border: 1px solid rgba(247, 64, 64, 0.5);
      border-radius: 2px;
      background: rgba(247, 64, 64, 0.12);
      color: #f74040;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      letter-spacing: 0.08em;

      &:hover {
        filter: none;
        background: #f74040;
        color: #141414;
      }
    }
  }

  /* 弹窗内表单：.setup-register-form 渲染在 body 下，靠 html[data-theme] 约束主题 */
  .setup-register-form {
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

    &.el-button--success {
      color: #00d872;
      background: rgba(0, 216, 114, 0.08);
      border-color: rgba(0, 216, 114, 0.45);
    }
  }
}

@keyframes ef-register-blink {
  50% {
    opacity: 0.25;
  }
}
</style>
