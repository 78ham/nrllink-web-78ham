<template>
  <div class="app-container platform-theme-page site-settings-page">
    <div class="page-heading">
      <div>
        <h2>{{ $t('siteSettings.title') }}</h2>
        <p>{{ $t('siteSettings.description') }}</p>
      </div>
      <div class="heading-actions">
        <el-button type="warning" plain :loading="backingUp" @click="handleBackup">
          下载数据库快照 (.sqlite3)
        </el-button>
        <el-button type="primary" :loading="saving" @click="saveSettings">
          {{ $t('siteSettings.save') }}
        </el-button>
      </div>
    </div>

    <el-form
      ref="settingsForm"
      v-loading="loading"
      :model="form"
      label-position="top"
      class="settings-form"
    >
      <div class="settings-grid">
        <el-form-item v-for="field in fields" :key="field.key" :label="$t(field.label)">
          <el-select v-if="field.key === 'language'" v-model="form[field.key]" style="width: 100%">
            <el-option label="简体中文" value="zh" />
            <el-option label="English" value="en" />
          </el-select>
          <el-input
            v-else
            v-model="form[field.key]"
            :type="field.multiline ? 'textarea' : 'text'"
            :rows="field.multiline ? 3 : undefined"
            clearable
          />
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>

<script>
import { reportMutationError } from '@/composables/useCrudList'
import { fetchSiteSettings, updateSiteSettings } from '@/api/platform'
import { backupDatabase } from '@/api/auth-security'
import { ElMessage } from 'element-plus'

const emptyForm = {
  platform_name: '', logo_url: '', icp: '', tech_support: '', copyright: '',
  login_slogan: '', contact_mail: '', contact_callsign: '', language: '', cs_qr_url: ''
}

export default {
  name: 'SiteSettingsPage',
  data() {
    return {
      loading: false,
      saving: false,
      backingUp: false,
      form: { ...emptyForm },
      fields: [
        { key: 'platform_name', label: 'siteSettings.platformName' },
        { key: 'logo_url', label: 'siteSettings.logoUrl' },
        { key: 'icp', label: 'siteSettings.icp' },
        { key: 'language', label: 'siteSettings.language' },
        { key: 'login_slogan', label: 'siteSettings.loginSlogan' },
        { key: 'tech_support', label: 'siteSettings.techSupport', multiline: true },
        { key: 'copyright', label: 'siteSettings.copyright', multiline: true },
        { key: 'contact_mail', label: 'siteSettings.contactMail' },
        { key: 'contact_callsign', label: 'siteSettings.contactCallsign' },
        { key: 'cs_qr_url', label: 'siteSettings.qrUrl' }
      ]
    }
  },
  created() {
    this.loadSettings()
  },
  methods: {
    async loadSettings() {
      this.loading = true
      try {
        const response = await fetchSiteSettings()
        const items = Array.isArray(response?.data?.items) ? response.data.items : Object.values(response?.data?.items || {})
        this.form = { ...emptyForm }
        items.forEach(item => {
          if (Object.prototype.hasOwnProperty.call(this.form, item.key)) this.form[item.key] = item.value || ''
        })
      } finally {
        this.loading = false
      }
    },
    async saveSettings() {
      this.saving = true
      try {
        const response = await updateSiteSettings({ settings: { ...this.form }})
        if (reportMutationError(response)) return
        ElMessage.success(this.$t('siteSettings.saved'))
        await this.loadSettings()
      } finally {
        this.saving = false
      }
    },
    async handleBackup() {
      this.backingUp = true
      try {
        const blob = await backupDatabase()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
        a.download = `nrllink_backup_${timestamp}.sqlite3`
        document.body.appendChild(a)
        a.click()
        a.remove()
        window.URL.revokeObjectURL(url)
        ElMessage.success('数据库快照已下载')
      } catch (err) {
        ElMessage.error(err.message || '备份下载失败')
      } finally {
        this.backingUp = false
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.site-settings-page { max-width: 1120px; margin: 0 auto; }
.page-heading { display:flex; align-items:flex-start; justify-content:space-between; gap:24px; margin-bottom:24px; }
.heading-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.heading-actions .el-button {
  margin: 0;
}
.page-heading h2 { margin:0 0 8px; color:var(--platform-ink); font-size:24px; }
.page-heading p { margin:0; color:var(--platform-note-text); line-height:1.6; }
.settings-form { padding:24px; border:1px solid var(--platform-border-light); border-radius:16px; background:var(--platform-surface-light); }
.settings-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px 24px; }
@media (max-width: 768px) {
 .site-settings-page { padding:16px; }
 .page-heading { flex-direction:column; }
 .heading-actions { width: 100%; }
 .heading-actions .el-button { flex: 1 1 auto; }
 .settings-form { padding:16px; }
 .settings-grid { grid-template-columns:1fr; }
}

/* ==================================================================
   Endfield Industrial 主题覆盖（仅 html[data-theme='endfield'] 生效）
   ================================================================== */
[data-theme='endfield'] {
  .site-settings-page {
    .page-heading {
      padding-bottom: 18px;
      margin-bottom: 24px;
      border-bottom: 1px solid var(--ef-line, #383838);
    }

    .page-heading h2 {
      display: flex;
      align-items: baseline;
      gap: 4px;
      margin: 0 0 8px;
      color: var(--ef-ink, #fafafa);
      font-size: 26px;
      font-weight: 800;
      line-height: 1.15;
      letter-spacing: -0.03em;

      &::before {
        content: '01';
        margin-right: 10px;
        padding-right: 10px;
        border-right: 1px solid rgba(255, 250, 0, 0.3);
        color: var(--ef-signal, #fffa00);
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.14em;
      }
    }

    .page-heading p {
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.04em;
    }

    .heading-actions :deep(.el-button) {
      border-radius: 2px;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.08em;
      box-shadow: none;
    }

    .heading-actions :deep(.el-button--primary) {
      color: var(--ef-on-signal, #191919);
      background: var(--ef-signal, #fffa00);
      border-color: var(--ef-signal, #fffa00);
      font-weight: 700;
    }

    .heading-actions :deep(.el-button--primary:hover) {
      color: var(--ef-signal, #fffa00);
      background: var(--ef-on-signal, #191919);
      border-color: var(--ef-signal, #fffa00);
    }

    .heading-actions :deep(.el-button--warning.is-plain) {
      color: var(--ef-signal, #fffa00);
      background: rgba(255, 250, 0, 0.06);
      border-color: rgba(255, 250, 0, 0.45);
    }

    .settings-form {
      position: relative;
      padding: 30px 24px 24px;
      border: 1px solid var(--ef-line, #383838);
      border-radius: 0;
      background: var(--ef-surface, #141414);
      box-shadow: none;
      clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);

      &::before {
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
    }

    .settings-form :deep(.el-form-item) {
      margin-bottom: 18px;
    }

    .settings-form :deep(.el-form-item__label) {
      padding-bottom: 6px;
      color: var(--ef-ink-muted, #626262);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 11px;
      font-weight: 500;
      line-height: 1.4;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .settings-form :deep(.el-input__wrapper),
    .settings-form :deep(.el-textarea__inner),
    .settings-form :deep(.el-select__wrapper) {
      border-radius: 0;
      background: var(--ef-surface-raised, #1f1f1f);
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.18);
    }

    .settings-form :deep(.el-input__wrapper.is-focus),
    .settings-form :deep(.el-select__wrapper.is-focused),
    .settings-form :deep(.el-textarea__inner:focus) {
      box-shadow: inset 0 0 0 1px var(--ef-signal, #fffa00);
    }

    .settings-form :deep(.el-input__inner),
    .settings-form :deep(.el-textarea__inner) {
      color: var(--ef-ink, #fafafa);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 13px;
      letter-spacing: 0.02em;
    }
  }
}
</style>
