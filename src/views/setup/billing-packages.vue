<template>
  <div class="app-container platform-theme-page billing-packages-page">
    <div class="filter-container platform-theme-toolbar">
      <el-button type="primary" @click="handleCreate">新增套餐</el-button>
    </div>

    <responsive-table :data="list" :columns="packageColumns" :loading="loading" title-key="name" @refresh="getList">
      <template #table>
        <el-table v-loading="loading" :data="list" border fit>
          <el-table-column label="序号" prop="id" min-width="80" align="center" />
          <el-table-column label="套餐名称" prop="name" min-width="160" />
          <el-table-column label="月份" prop="months" min-width="100" align="center" />
          <el-table-column label="月单价" min-width="120" align="center">
            <template #default="{ row }">{{ formatMoney(row.unit_price_cents) }}</template>
          </el-table-column>
          <el-table-column label="套餐价格" min-width="150" align="center" class-name="package-price-cell">
            <template #default="{ row }">
              <span class="package-price">{{ formatMoney(row.price_cents) }}</span>
              <span v-if="row.status === 1 && Number(row.months) >= 12" class="package-recommend">推荐</span>
            </template>
          </el-table-column>
          <el-table-column label="状态" min-width="100" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="备注" prop="note" min-width="180" />
          <el-table-column label="动作" width="150" fixed="right" align="center">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="handleUpdate(row)">编辑</el-button>
              <el-button size="small" type="danger" plain :disabled="row.status !== 1" @click="handleDelete(row)">停用</el-button>
            </template>
          </el-table-column>
        </el-table>
      </template>
      <template #badge="{ row }">
        <el-tag :type="row.status === 1 ? 'success' : 'info'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
      </template>
      <template #actions="{ row }">
        <el-button type="primary" plain @click="handleUpdate(row)">编辑</el-button>
        <el-button type="danger" plain :disabled="row.status !== 1" @click="handleDelete(row)">停用</el-button>
      </template>
    </responsive-table>

    <el-dialog v-model="dialogVisible" :title="dialogStatus === 'create' ? '新增套餐' : '编辑套餐'" class="platform-theme-dialog">
      <el-form ref="dataForm" class="billing-package-form" :model="temp" :rules="rules" label-width="120px">
        <el-form-item label="套餐名称" prop="name">
          <el-input v-model="temp.name" />
        </el-form-item>
        <el-form-item label="月份" prop="months">
          <el-input-number v-model="temp.months" :min="1" :step="1" />
        </el-form-item>
        <el-form-item label="月单价/分" prop="unit_price_cents">
          <el-input-number v-model="temp.unit_price_cents" :min="1" :step="100" />
        </el-form-item>
        <el-form-item label="套餐价格">
          <strong>{{ formatMoney(packagePrice) }}</strong>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="temp.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">停用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注" prop="note">
          <el-input v-model="temp.note" type="textarea" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button class="billing-dialog-cancel" @click="dialogVisible = false">取消</el-button>
        <el-button class="billing-dialog-confirm" type="primary" @click="submit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { reportMutationError } from '@/composables/useCrudList'
import ResponsiveTable from '@/components/ResponsiveTable/index.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  fetchBillingPackages,
  createBillingPackage,
  updateBillingPackage,
  deleteBillingPackage
} from '@/api/billing'

export default {
  name: 'BillingPackagesPage',
  components: { ResponsiveTable },
  data() {
    return {
      loading: false,
      list: [],
      packageColumns: [
        { prop: 'id', label: '序号' },
        { prop: 'months', label: '月份' },
        { prop: 'unit_price_cents', label: '月单价', formatter: row => this.formatMoney(row.unit_price_cents) },
        { prop: 'price_cents', label: '套餐价格', formatter: row => this.formatMoney(row.price_cents) },
        { prop: 'note', label: '备注' }
      ],
      dialogVisible: false,
      dialogStatus: 'create',
      temp: this.emptyPackage(),
      rules: {
        name: [{ required: true, message: '请输入套餐名称', trigger: 'blur' }],
        months: [{ required: true, message: '请输入月份', trigger: 'change' }],
        unit_price_cents: [{ required: true, message: '请输入月单价', trigger: 'change' }]
      }
    }
  },
  computed: {
    packagePrice() {
      return (Number(this.temp.months) || 0) * (Number(this.temp.unit_price_cents) || 0)
    }
  },
  created() {
    this.getList()
  },
  methods: {
    emptyPackage() {
      return {
        id: undefined,
        name: '',
        months: 3,
        unit_price_cents: 1000,
        price_cents: 3000,
        status: 1,
        note: ''
      }
    },
    async getList() {
      this.loading = true
      try {
        const res = await fetchBillingPackages()
        this.list = res?.data?.items || []
      } finally {
        this.loading = false
      }
    },
    formatMoney(cents) {
      return `¥${((Number(cents) || 0) / 100).toFixed(2)}`
    },
    handleCreate() {
      this.temp = this.emptyPackage()
      this.dialogStatus = 'create'
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.dataForm.clearValidate())
    },
    handleUpdate(row) {
      this.temp = Object.assign({}, row)
      this.dialogStatus = 'update'
      this.dialogVisible = true
      this.$nextTick(() => this.$refs.dataForm.clearValidate())
    },
    submit() {
      this.$refs.dataForm.validate(async valid => {
        if (!valid) return
        const payload = Object.assign({}, this.temp, { price_cents: this.packagePrice })
        const response = this.dialogStatus === 'create'
          ? await createBillingPackage(payload)
          : await updateBillingPackage(payload)
        if (reportMutationError(response)) return
        ElMessage.success('操作成功')
        this.dialogVisible = false
        this.getList()
      })
    },
    handleDelete(row) {
      ElMessageBox.confirm(`确认停用套餐：${row.name}？`, '提示', {
        type: 'warning'
      }).then(async() => {
        const response = await deleteBillingPackage(row)
        if (reportMutationError(response)) return
        ElMessage.success('已停用')
        this.getList()
      }).catch(() => {})
    }
  }
}
</script>

<style scoped lang="scss">
.billing-packages-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-container {
  display: flex;
  justify-content: flex-end;
}

/* ==================================================================
   Endfield Industrial 主题覆盖（仅 html[data-theme='endfield'] 生效）
   ================================================================== */
[data-theme='endfield'] {
  .billing-packages-page {
    .filter-container.platform-theme-toolbar {
      position: relative;
      justify-content: space-between;
      padding: 26px 0 12px;
      margin-bottom: 6px;
      border-bottom: 1px solid var(--ef-line, #383838);

      &::before {
        content: 'SEC // 06 · BILLING';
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

    .filter-container :deep(.el-button) {
      border-radius: 2px;
      box-shadow: none;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.08em;
    }

    .filter-container :deep(.el-button--primary) {
      color: var(--ef-on-signal, #191919);
      background: var(--ef-signal, #fffa00);
      border-color: var(--ef-signal, #fffa00);
      font-weight: 700;
    }

    .filter-container :deep(.el-button--primary:hover) {
      color: var(--ef-signal, #fffa00);
      background: var(--ef-on-signal, #191919);
      border-color: var(--ef-signal, #fffa00);
    }

    :deep(.el-table) {
      --el-table-border-color: rgba(255, 255, 255, 0.08);
      --el-table-bg-color: transparent;
      --el-table-tr-bg-color: transparent;
      --el-table-header-bg-color: #101010;
      --el-table-row-hover-bg-color: rgba(255, 250, 0, 0.06);
      --el-table-text-color: var(--ef-ink, #fafafa);
      --el-table-header-text-color: var(--ef-ink-dim, #b3b3b3);
      border-radius: 0;
    }

    :deep(.el-table th.el-table__cell) {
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

    :deep(.el-table td.el-table__cell) {
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    :deep(.el-table .el-tag) {
      border-radius: 2px;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.08em;
    }

    :deep(.el-table .el-button) {
      border-radius: 2px;
      box-shadow: none;
    }

    :deep(.el-table .el-button--primary.is-plain) {
      color: var(--ef-signal, #fffa00);
      border-color: rgba(255, 250, 0, 0.45);
      background: rgba(255, 250, 0, 0.08);
    }

    :deep(.el-table .el-button--danger.is-plain) {
      color: #f74040;
      border-color: rgba(247, 64, 64, 0.5);
      background: rgba(247, 64, 64, 0.08);
    }

    /* 价格：等宽黄字 + 推荐角标 */
    :deep(.package-price-cell) {
      position: relative;
    }

    :deep(.package-price-cell .cell) {
      position: relative;
      padding-right: 30px;
    }

    .package-price {
      color: var(--ef-signal, #fffa00);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 30px;
      font-weight: 700;
      line-height: 1.1;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
    }

    .package-recommend {
      position: absolute;
      top: 6px;
      right: 6px;
      padding: 2px 5px;
      border-radius: 0;
      background: var(--ef-signal, #fffa00);
      color: var(--ef-on-signal, #191919);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 9px;
      font-weight: 700;
      line-height: 1.4;
      letter-spacing: 0.08em;
    }

    /* 移动端套餐卡 */
    :deep(.rt-card) {
      position: relative;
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

    :deep(.rt-card:first-of-type::before) {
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

    :deep(.rt-card__title) {
      color: var(--ef-ink, #fafafa);
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.03em;
    }

    :deep(.rt-field) {
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    :deep(.rt-field dt) {
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    :deep(.rt-card__actions .el-button) {
      border-radius: 2px;
      box-shadow: none;
    }
  }

  /* 弹窗内表单：.billing-package-form 渲染在 body 下，靠 html[data-theme] 约束主题 */
  .billing-package-form {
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
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
    }

    :deep(.el-input-number) {
      width: 100%;
    }

    :deep(.el-form-item strong) {
      color: var(--ef-signal, #fffa00);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 28px;
      font-weight: 700;
      letter-spacing: -0.02em;
    }

    :deep(.el-radio__label) {
      color: var(--ef-ink-dim, #b3b3b3);
    }
  }

  .billing-dialog-confirm {
    border-radius: 2px;
    color: var(--ef-on-signal, #191919);
    background: var(--ef-signal, #fffa00);
    border-color: var(--ef-signal, #fffa00);
    font-weight: 700;
    box-shadow: none;
  }

  .billing-dialog-cancel {
    border-radius: 2px;
    color: var(--ef-ink-dim, #b3b3b3);
    background: transparent;
    border-color: rgba(255, 255, 255, 0.18);
    box-shadow: none;
  }
}
</style>
