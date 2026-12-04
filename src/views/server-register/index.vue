<template>
  <div class="app-container platform-theme-page server-register-page">
    <div class="page-heading">
      <h2>{{ $t('serverRegistration.title') }}</h2>
      <p>{{ $t('serverRegistration.description') }}</p>
    </div>
    <el-form ref="registerForm" :model="form" :rules="rules" label-position="top" class="register-form">
      <div class="form-grid">
        <el-form-item :label="$t('server.server_name')" prop="name">
          <el-input v-model="form.name" maxlength="80" clearable />
        </el-form-item>
        <el-form-item :label="$t('server.server_type')" prop="server_type">
          <el-select v-model="form.server_type" style="width:100%" placeholder="请选择">
            <el-option :label="'专用服务器'" :value="1" />
            <el-option :label="'普通PC'" :value="2" />
            <el-option :label="'小主机'" :value="3" />
            <el-option :label="'树莓派等开发板'" :value="4" />
            <el-option :label="'自建虚拟机'" :value="5" />
            <el-option :label="'阿里云'" :value="6" />
            <el-option :label="'腾讯云'" :value="7" />
            <el-option :label="'华为云'" :value="8" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('server.ip_addr')" prop="ip_addr">
          <el-input v-model="form.ip_addr" clearable />
        </el-form-item>
        <el-form-item :label="$t('server.dns_name')" prop="dns_name">
          <el-input v-model="form.dns_name" clearable />
        </el-form-item>
        <el-form-item :label="$t('server.udp_port')" prop="udp_port">
          <el-input v-model="form.udp_port" inputmode="numeric" clearable />
        </el-form-item>
        <el-form-item :label="$t('server.note')" class="full-width">
          <el-input v-model="form.note" type="textarea" :rows="4" maxlength="500" show-word-limit />
        </el-form-item>
      </div>
      <div class="form-actions">
        <el-button type="primary" :loading="submitting" @click="submit">{{ $t('serverRegistration.submit') }}</el-button>
      </div>
    </el-form>
  </div>
</template>

<script>
import { registerServer } from '@/api/server'
import { ElMessage } from 'element-plus'

const initialForm = () => ({ name: '', server_type: '', ip_addr: '', dns_name: '', udp_port: '60051', note: '' })

export default {
  name: 'ServerRegistrationPage',
  data() {
    const endpointValidator = (rule, value, callback) => {
      if (!this.form.ip_addr.trim() && !this.form.dns_name.trim()) callback(new Error(this.$t('serverRegistration.endpointRequired')))
      else callback()
    }
    return {

      submitting: false,
      form: initialForm(),
      rules: {
        name: [{ required: true, message: this.$t('serverRegistration.nameRequired'), trigger: 'blur' }],
        server_type: [{ required: true, message: '请选择服务器类型', trigger: 'change' }],
        ip_addr: [{ validator: endpointValidator, trigger: 'blur' }],
        dns_name: [{ validator: endpointValidator, trigger: 'blur' }],
        udp_port: [
          { required: true, message: this.$t('serverRegistration.portRequired'), trigger: 'blur' },
          { pattern: /^\d{1,5}$/, message: this.$t('serverRegistration.portInvalid'), trigger: 'blur' }
        ]
      }
    }
  },
  methods: {
    submit() {
      this.$refs.registerForm.validate(async valid => {
        if (!valid) return
        const port = Number(this.form.udp_port)
        if (port < 1 || port > 65535) {
          ElMessage.warning(this.$t('serverRegistration.portInvalid'))
          return
        }
        this.submitting = true
        try {
          const response = await registerServer({ ...this.form, status: 2 })
          ElMessage.success(response?.data?.message || this.$t('serverRegistration.success'))
          this.form = initialForm()
          this.$nextTick(() => this.$refs.registerForm?.clearValidate())
        } finally {
          this.submitting = false
        }
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.server-register-page { max-width:900px; margin:0 auto; }
.page-heading { margin-bottom:24px; }
.page-heading h2 { margin:0 0 8px; color:var(--platform-ink); font-size:24px; }
.page-heading p { margin:0; color:var(--platform-note-text); line-height:1.6; }
.register-form { padding:24px; border:1px solid var(--platform-border-light); border-radius:16px; background:var(--platform-surface-light); }
.form-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:6px 24px; }
.full-width { grid-column:1 / -1; }
.form-actions { display:flex; justify-content:flex-end; margin-top:12px; }
@media (max-width: 768px) {
 .server-register-page { padding:16px; }
 .register-form { padding:16px; }
 .form-grid { grid-template-columns:1fr; }
 .full-width { grid-column:auto; }
 .form-actions .el-button { width:100%; }
}

/* ==========================================================================
   ENDFIELD INDUSTRIAL — 服务器注册（仅 [data-theme='endfield']，逻辑未改）
   ========================================================================== */
[data-theme='endfield'] .server-register-page {
 max-width:760px;

 .page-heading {
  position:relative;
  padding:0 0 16px 16px;
  margin-bottom:20px;
  border-bottom:1px solid var(--ef-line, #383838);

  &::before {
   content:'';
   position:absolute;
   left:0;
   top:2px;
   bottom:16px;
   width:3px;
   background:var(--ef-signal, #fffa00);
  }

  h2 {
   font-family:var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
   font-size:22px;
   font-weight:800;
   letter-spacing:-0.03em;
   text-transform:uppercase;
   color:var(--ef-ink, #fafafa);
  }

  /* 终端状态行（纯展示） */
  &::after {
   content:'STATUS: AWAITING INPUT';
   display:block;
   margin-top:8px;
   font-family:var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
   font-size:10px;
   letter-spacing:0.14em;
   color:var(--ef-signal, #fffa00);
  }

  p {
   font-family:var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
   font-size:12px;
   letter-spacing:0.02em;
   color:var(--ef-ink-dim, #b3b3b3);
  }
 }

 .register-form {
  position:relative;
  padding:24px;
  background:var(--ef-surface, #141414);
  border:1px solid var(--ef-line, #383838);
  border-radius:0;
  clip-path:polygon(0 0, calc(100% - var(--ef-cut-lg, 16px)) 0, 100% var(--ef-cut-lg, 16px), 100% 100%, var(--ef-cut-lg, 16px) 100%, 0 calc(100% - var(--ef-cut-lg, 16px)));

  &::before {
   content:'';
   position:absolute;
   top:0;
   left:0;
   right:0;
   height:3px;
   background:repeating-linear-gradient(135deg, var(--ef-signal, #fffa00) 0 8px, transparent 8px 16px);
   opacity:0.85;
  }
 }

 .form-grid { gap:10px 20px; }

 :deep(.el-form-item__label) {
  font-family:var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  font-size:10px;
  font-weight:800;
  letter-spacing:0.14em;
  text-transform:uppercase;
  color:var(--ef-ink-muted, #626262);
 }

 :deep(.el-input__wrapper),
 :deep(.el-textarea__inner) {
  background:var(--ef-surface-raised, #1f1f1f) !important;
  border:1px solid var(--ef-line, #383838) !important;
  border-radius:2px !important;
  box-shadow:none !important;
  caret-color:var(--ef-signal, #fffa00);
 }

 :deep(.el-input__inner),
 :deep(.el-textarea__inner) {
  font-family:var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  letter-spacing:0.02em;
 }

 :deep(.el-input__wrapper:hover),
 :deep(.el-textarea__inner:hover),
 :deep(.el-input__wrapper.is-focus),
 :deep(.el-textarea__inner:focus) {
  border-color:var(--ef-signal, #fffa00) !important;
 }

 .form-actions .el-button {
  border-radius:2px;
  font-family:var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  font-weight:800;
  letter-spacing:0.14em;
  text-transform:uppercase;
  background:var(--ef-signal, #fffa00);
  border-color:var(--ef-signal, #fffa00);
  color:var(--ef-on-signal, #191919);

  &:hover,
  &:focus {
   background:var(--ef-signal-pressed, #eeea00);
   border-color:var(--ef-signal-pressed, #eeea00);
   color:var(--ef-on-signal, #191919);
  }
 }
}
</style>
