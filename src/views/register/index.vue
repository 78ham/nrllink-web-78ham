<template>
  <div class="register-container" :class="{ embedded: isEmbedded }">
    <div class="content-wrapper">
      <div class="column form-column">
        <div class="login-form-card register-card">
          <div class="title-container">
            <img v-if="!isEmbedded" src="/images/logo.png" alt="Logo" class="logo">
            <h3 class="title">注册账号</h3>
            <p class="subtitle">提交后等待管理员审核</p>
            <router-link v-if="!isEmbedded" class="back-link" to="/login">返回登录</router-link>
          </div>

          <el-form
            ref="registerForm"
            :model="registerForm"
            :rules="registerRules"
            class="register-form"
            label-position="top"
          >
            <div class="form-grid">
              <el-form-item prop="callsign" label="呼号">
                <el-input
                  v-model="registerForm.callsign"
                  placeholder="例如：BA4XXX"
                  maxlength="6"
                  @input="handleCallsignInput"
                />
              </el-form-item>

              <el-form-item prop="name" label="姓名">
                <el-input v-model="registerForm.name" placeholder="请输入姓名" />
              </el-form-item>

              <el-form-item prop="phone" label="手机号">
                <el-input v-model="registerForm.phone" placeholder="11位以上数字" />
              </el-form-item>

              <el-form-item prop="password" label="密码">
                <el-input
                  v-model="registerForm.password"
                  placeholder="至少6位"
                  show-password
                  type="password"
                />
              </el-form-item>
            </div>

            <el-form-item prop="mail" label="邮箱">
              <el-input v-model="registerForm.mail" placeholder="name@example.com" />
            </el-form-item>

            <el-form-item prop="address" label="地址">
              <el-input
                v-model="registerForm.address"
                placeholder="详细地址"
                type="textarea"
                :rows="2"
              />
            </el-form-item>

            <el-form-item prop="license" label="操作证和电台执照合影">
              <el-upload
                class="upload-box"
                action="#"
                :show-file-list="false"
                :auto-upload="false"
                :before-upload="handleBeforeUpload"
                :on-change="handleFileChange"
                accept="image/*"
              >
                <div class="upload-inner">
                  <div class="upload-title">上传证件照片</div>
                  <div class="upload-meta">
                    {{ licenseName ? `已选择：${licenseName}` : '支持 JPG/PNG，需清晰可读' }}
                  </div>
                  <el-button class="upload-button" plain>选择文件</el-button>
                </div>
              </el-upload>
            </el-form-item>

            <el-button
              :loading="loading || fileProcessing"
              type="primary"
              class="login-button register-button"
              @click.prevent="handleSubmit"
            >
              提交注册
            </el-button>
          </el-form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import { createRegUpload } from '@/api/register'

const MAX_LICENSE_BYTES = 800 * 1024

export default {
  name: 'RegisterView',
  props: {
    embedded: {
      type: Boolean,
      default: false
    }
  },
  data() {
    const validateCallsign = (rule, value, callback) => {
      if (!value || !/^[A-Z0-9]{5,6}$/.test(value)) {
        callback(new Error('呼号需为5-6位大写字母或数字'))
        return
      }
      callback()
    }
    const validatePhone = (rule, value, callback) => {
      if (!value || !/^\d{11,}$/.test(value)) {
        callback(new Error('请输入11位以上数字手机号'))
        return
      }
      callback()
    }
    const validateMail = (rule, value, callback) => {
      if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        callback(new Error('请输入有效邮箱地址'))
        return
      }
      callback()
    }
    const validateLicense = (rule, value, callback) => {
      if (!this.licenseFile) {
        callback(new Error('请上传操作证和电台执照'))
        return
      }
      callback()
    }

    return {
      registerForm: {
        callsign: '',
        name: '',
        phone: '',
        password: '',
        address: '',
        mail: '',
        license: ''
      },
      registerRules: {
        callsign: [{ required: true, trigger: 'blur', validator: validateCallsign }],
        name: [{ required: true, trigger: 'blur', message: '请输入姓名' }],
        phone: [{ required: true, trigger: 'blur', validator: validatePhone }],
        mail: [{ required: true, trigger: 'blur', validator: validateMail }],
        password: [{ required: true, trigger: 'blur', message: '请输入密码' }],
        address: [{ required: true, trigger: 'blur', message: '请输入地址' }],
        license: [{ required: true, trigger: 'change', validator: validateLicense }]
      },
      licenseFile: null,
      licenseName: '',
      loading: false,
      fileProcessing: false
    }
  },
  computed: {
    isEmbedded() {
      if (this.embedded) {
        return true
      }
      const queryValue = this.$route?.query?.embed
      if (queryValue === '1' || queryValue === 'true') {
        return true
      }
      if (typeof window === 'undefined') {
        return false
      }
      return window.self !== window.top
    }
  },
  methods: {
    handleCallsignInput(value) {
      this.registerForm.callsign = String(value || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
    },
    handleBeforeUpload() {
      return false
    },
    formatSize(size) {
      if (!Number.isFinite(size) || size <= 0) return '0KB'
      const units = ['B', 'KB', 'MB']
      let value = size
      let index = 0
      while (value >= 1024 && index < units.length - 1) {
        value /= 1024
        index += 1
      }
      return `${value.toFixed(value < 10 && index > 0 ? 1 : 0)}${units[index]}`
    },
    replaceFileExt(name, ext) {
      const baseName = String(name || 'license').replace(/\.[^.]+$/, '')
      return `${baseName}.${ext}`
    },
    readFileAsDataURL(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('读取图片失败'))
        reader.readAsDataURL(file)
      })
    },
    loadImage(src) {
      return new Promise((resolve, reject) => {
        const img = new Image()
        img.onload = () => resolve(img)
        img.onerror = () => reject(new Error('加载图片失败'))
        img.src = src
      })
    },
    canvasToBlob(canvas, type, quality) {
      return new Promise((resolve, reject) => {
        canvas.toBlob(blob => {
          if (blob) resolve(blob)
          else reject(new Error('图片压缩失败'))
        }, type, quality)
      })
    },
    async compressImageToLimit(file, maxBytes) {
      const dataUrl = await this.readFileAsDataURL(file)
      const img = await this.loadImage(dataUrl)
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('无法创建画布')

      let width = img.naturalWidth || img.width
      let height = img.naturalHeight || img.height
      const maxSide = 2200
      if (Math.max(width, height) > maxSide) {
        const ratio = maxSide / Math.max(width, height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }

      let quality = 0.9
      let scale = 1
      let blob = null
      const type = file.type === 'image/png' ? 'image/jpeg' : (file.type || 'image/jpeg')

      for (let i = 0; i < 8; i += 1) {
        canvas.width = Math.max(1, Math.round(width * scale))
        canvas.height = Math.max(1, Math.round(height * scale))
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)

        blob = await this.canvasToBlob(canvas, type, quality)
        if (blob.size <= maxBytes) break

        if (quality > 0.55) {
          quality -= 0.1
        } else {
          scale *= 0.85
          quality = 0.85
        }
      }

      if (!blob) throw new Error('图片压缩失败')
      if (blob.size > maxBytes) {
        throw new Error('图片压缩后仍超过800KB，请更换清晰但更小的图片')
      }

      const ext = type === 'image/png' ? 'png' : 'jpg'
      const outputName = this.replaceFileExt(file.name, ext)
      return new File([blob], outputName, { type, lastModified: Date.now() })
    },
    async handleFileChange(file) {
      const rawFile = file.raw || file
      if (!rawFile || !String(rawFile.type || '').startsWith('image/')) {
        ElMessage.error('请上传图片格式文件')
        return
      }

      this.fileProcessing = true
      try {
        let finalFile = rawFile
        let compressed = false

        if (rawFile.size > MAX_LICENSE_BYTES) {
          finalFile = await this.compressImageToLimit(rawFile, MAX_LICENSE_BYTES)
          compressed = true
          ElMessage.success(`图片已压缩：${this.formatSize(rawFile.size)} -> ${this.formatSize(finalFile.size)}`)
        }

        this.licenseFile = finalFile
        this.licenseName = `${finalFile.name} (${this.formatSize(finalFile.size)})${compressed ? '，已压缩' : ''}`
        this.registerForm.license = this.licenseName
      } catch (error) {
        this.licenseFile = null
        this.licenseName = ''
        this.registerForm.license = ''
        ElMessage.error(error?.message || '图片处理失败，请更换图片后重试')
      } finally {
        this.fileProcessing = false
        this.$nextTick(() => {
          if (this.$refs.registerForm) {
            this.$refs.registerForm.validateField('license')
          }
        })
      }
    },
    handleSubmit() {
      if (!this.$refs.registerForm) return
      if (this.fileProcessing) {
        ElMessage.warning('图片处理中，请稍后再提交')
        return
      }
      this.$refs.registerForm.validate(valid => {
        if (!valid) return
        if (!this.licenseFile) {
          this.$refs.registerForm.validateField('license')
          return
        }
        const formData = new FormData()
        formData.append('callsign', this.registerForm.callsign)
        formData.append('name', this.registerForm.name)
        formData.append('phone', this.registerForm.phone)
        formData.append('password', this.registerForm.password)
        formData.append('address', this.registerForm.address)
        formData.append('mail', this.registerForm.mail)
        formData.append('license', this.licenseFile)

        this.loading = true
        createRegUpload(formData)
          .then(response => {
            if (response?.code !== 20000) {
              ElMessage.error(response?.message || '注册失败，请稍后重试')
              return
            }
            return ElMessageBox.alert(
              '注册成功，请等待管理员审核，一般48小时内完成。',
              '注册成功',
              { confirmButtonText: '返回登录' }
            ).then(() => {
              this.$router.push('/login')
            })
          })
          .catch(error => {
            if (error?.message) ElMessage.error(error.message)
          })
          .finally(() => {
            this.loading = false
          })
      })
    }
  }
}
</script>

<style lang="scss">
@import url('@/styles/platform-theme.scss');

html,
body,
#app {
  min-height: 100%;
  background: var(--platform-surface);
}

.register-container {
  .el-input {
    display: inline-block;
    height: 47px;
    flex: 1;
    min-width: 0;

    input,
    .el-input__inner {
      box-sizing: border-box;
      background: transparent !important;
      border: 0px;
      -webkit-appearance: none;
      border-radius: 0px;
      padding: 12px 5px 12px 15px;
      color: var(--platform-ink) !important;
      height: 47px;
      caret-color: var(--platform-ink);
      font-size: 16px;

      &:-webkit-autofill {
        box-shadow: 0 0 0px 1000px var(--platform-surface) inset !important;
        -webkit-text-fill-color: var(--platform-ink) !important;
      }

      &::placeholder {
        color: var(--platform-ink-dim);
        opacity: 1;
      }
    }
  }

  .el-input__wrapper {
    width: 100%;
    background: transparent !important;
    box-shadow: none !important;
    border: 0px;
    padding: 0;
  }

  .el-input__wrapper.is-focus {
    box-shadow: none !important;
    background: transparent !important;
  }

  .el-input__wrapper:hover {
    background: transparent !important;
  }

  .el-form-item {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    background: var(--platform-surface) !important;
    border: 1px solid var(--platform-border) !important;
    border-radius: 12px !important;
    padding: 10px 12px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  .el-form-item:hover {
    border-color: var(--platform-border-strong) !important;
    box-shadow: 0 0 0 1px var(--platform-accent-10) inset;
  }

  .el-form-item__label {
    color: var(--platform-ink-dim);
    font-size: 12px;
    padding-bottom: 4px;
  }

  .el-textarea__inner {
    background: transparent !important;
    border: none !important;
    color: var(--platform-ink) !important;
    padding: 8px 5px 8px 15px;
    box-shadow: none !important;
    resize: none;
  }

  .el-button {
    border-radius: 12px;
  }
}

/* ENDFIELD INDUSTRIAL — 注册页全局覆盖（仅 [data-theme='endfield']） */
html[data-theme='endfield'],
html[data-theme='endfield'] body,
html[data-theme='endfield'] #app {
  background: var(--ef-surface, #141414);
}

html[data-theme='endfield'] .register-container {
  .el-form-item.el-form-item {
    border-radius: 2px !important;
    background: var(--ef-surface-raised, #1f1f1f) !important;
    border: 1px solid var(--ef-line, #383838) !important;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;

    &:hover {
      border-color: var(--ef-line-strong, #626262) !important;
      box-shadow: none;
    }

    &:focus-within {
      border-color: var(--ef-signal, #fffa00) !important;
      box-shadow: 0 0 0 1px rgba(255, 250, 0, 0.35) inset !important;
    }
  }

  &.embedded .el-form-item.el-form-item {
    border-radius: 2px !important;
  }

    .el-form-item__label {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 10px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ef-ink-muted, #626262);
    }

    .el-input__inner,
    .el-textarea__inner {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      letter-spacing: 0.02em;
      caret-color: var(--ef-signal, #fffa00);
    }

    .el-button {
      border-radius: 2px;
    }
}
</style>

<style lang="scss" scoped>
.register-container {
  min-height: 100vh;
  width: 100%;
  background: radial-gradient(980px 460px at 18% -14%, var(--platform-accent-2) 0%, var(--platform-surface) 56%, var(--platform-surface-soft) 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: var(--platform-ink);
  font-family: inherit;

  &::before {
    content: "";
    position: fixed;
    inset: -40% auto auto -20%;
    width: 640px;
    max-width: 100%;
    height: 640px;
    background: radial-gradient(circle, var(--platform-accent) 0%, var(--platform-accent) 0%, transparent 70%);
    filter: blur(4px);
    pointer-events: none;
  }

  &::after {
    content: "";
    position: fixed;
    right: -20%;
    bottom: -30%;
    width: 720px;
    max-width: 100%;
    height: 720px;
    background: radial-gradient(circle, var(--platform-accent-2) 0%, var(--platform-accent-2) 0%, transparent 70%);
    filter: blur(6px);
    pointer-events: none;
  }

  .content-wrapper {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    align-items: start;
    position: relative;
    z-index: 1;
    max-width: 1200px;
    margin: 0 auto;
    padding: clamp(16px, 3vw, 36px);
    width: 100%;
  }

  .form-column {
    width: 100%;
    max-width: 760px;
    justify-self: center;
  }

  .login-form-card {
    background: var(--platform-shell);
    border: 1px solid var(--platform-border);
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.38);
    border-radius: 20px;
    padding: 28px 28px 24px;
  }

  &.embedded {
    min-height: auto;
    background: var(--platform-shell);
    overflow: auto;

    &::before,
    &::after {
      display: none;
    }

    .content-wrapper {
      max-width: none;
      padding: 0;
    }

    .form-column {
      max-width: none;
    }

    .login-form-card {
      background: transparent;
      border: 0;
      box-shadow: none;
      border-radius: 0;
      padding: 4px 4px 0;
    }

    .title-container {
      text-align: left;
      margin-bottom: 8px;

      .title {
        display: none;
      }

      .subtitle {
        display: none;
      }
    }

    .form-grid,
    .register-form {
      gap: 10px;
    }

    .form-grid {
      margin-bottom: 8px;
    }

    .el-form-item {
      padding: 6px 10px;
      min-height: 62px;
      border-radius: 16px !important;
      display: flex;
      flex-direction: row !important;
      flex-wrap: nowrap;
      align-items: center;
      gap: 8px;
    }

    .el-form-item__label {
      font-size: 14px;
      padding-bottom: 0;
      line-height: 1.4;
      justify-content: flex-start;
      width: auto !important;
      min-width: 0;
      margin-right: 0;
      white-space: nowrap;
      flex: 0 0 auto;
    }

    .el-input,
    .el-input input,
    .el-input .el-input__inner {
      height: 38px;
      font-size: 15px;
    }

    .el-input input,
    .el-input .el-input__inner {
      padding: 8px 5px 8px 12px;
    }

    .el-textarea__inner {
      min-height: 52px !important;
      padding: 6px 5px 6px 12px;
      line-height: 1.5;
    }

    .el-form-item__content {
      min-width: 0;
      flex: 1;
      line-height: 1.4;
    }

    .upload-inner {
      min-height: 92px;
      padding: 12px 14px;
      justify-content: center;
      gap: 4px;
    }

    .upload-title {
      font-size: 14px;
    }

    .upload-meta {
      font-size: 12px;
    }

    .upload-button {
      min-height: 38px;
      padding: 0 16px;
    }

    .register-button {
      margin-top: 2px;
      height: 46px;
    }
  }

  .title-container {
    position: relative;
    text-align: center;
    margin-bottom: 16px;

    .title {
      font-size: 24px;
      letter-spacing: 0.6px;
      margin-bottom: 6px;
      color: var(--platform-ink);
      font-weight: 600;
    }

    .subtitle {
      font-size: 12px;
      letter-spacing: 1.8px;
      text-transform: uppercase;
      color: var(--platform-accent);
      opacity: 0.7;
      margin: 0;
    }

    .back-link {
      position: absolute;
      right: 0;
      top: 0;
      color: var(--platform-ink-dim);
      text-decoration: none;
      font-size: 13px;
      transition: color 0.3s ease;

      &:hover {
        color: var(--platform-accent);
      }
    }
  }

  .logo {
    width: 120px;
    height: auto;
    margin: 0 auto 10px;
    display: block;
    filter: drop-shadow(0 12px 18px rgba(0, 0, 0, 0.38));
  }

  .form-grid {
    display: grid;
    grid-template-columns: repeat(1, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 12px;
  }

  @media (min-width: 768px) {
    .form-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .register-form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .upload-box {
    width: 100%;
  }

  .upload-inner {
    width: 100%;
    padding: 14px;
    border-radius: 14px;
    border: 1px dashed var(--platform-border);
    background: var(--platform-surface);
    display: flex;
    flex-direction: column;
    gap: 6px;
    align-items: center;
    text-align: center;
  }

  .upload-title {
    font-size: 15px;
    font-weight: 600;
    color: var(--platform-ink);
  }

  .upload-meta {
    font-size: 12px;
    color: var(--platform-ink-dim);
  }

  .upload-button {
    border-radius: 12px;
    border: 1px solid var(--platform-border-strong);
    background: transparent;
    color: var(--platform-ink);
  }

  .register-button {
    width: 100%;
    margin-top: 6px;
    height: 44px;
    font-size: 15px;
    border-radius: 14px !important;
    background: linear-gradient(90deg, var(--platform-accent) 0%, var(--platform-accent-2) 100%) !important;
    border: none !important;
    box-shadow: 0 12px 30px var(--platform-accent-22);
    transition: all 0.3s ease;
    font-weight: 600;
    letter-spacing: 0.6px;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 16px 38px var(--platform-accent-25) !important;
    }
  }
}

@media (max-width: 768px) {
  .register-container {
    .content-wrapper {
      padding: 16px;
    }

    .login-form-card {
      padding: 22px 18px 20px;
      border-radius: 16px;
    }

    .title-container {
      margin-bottom: 12px;

      .title {
        font-size: 20px;
      }

      .subtitle {
        font-size: 11px;
      }
    }

    .logo {
      width: 96px;
      margin-bottom: 8px;
    }

    .form-grid {
      grid-template-columns: 1fr;
      gap: 10px;
    }

    .register-form {
      gap: 10px;
    }

    .upload-inner {
      padding: 12px;
    }

    .el-form-item {
      padding: 8px 10px;
    }

    .el-form-item__label {
      font-size: 11px;
    }

    .register-button {
      height: 42px;
    }

    &.embedded {
      .login-form-card {
        padding: 2px;
      }

      .title-container {
        .title {
          font-size: 28px;
        }

        .subtitle {
          font-size: 14px;
        }
      }
    }
  }
}

/* ==========================================================================
   ENDFIELD INDUSTRIAL — 注册页（仅 [data-theme='endfield']）
   ========================================================================== */

[data-theme='endfield'] .register-container {
  background:
    radial-gradient(circle at 1px 1px, rgba(255, 250, 0, 0.06) 1px, transparent 0) 0 0 / 28px 28px,
    linear-gradient(to right, rgba(255, 255, 255, 0.03) 1px, transparent 1px) 0 0 / 128px 128px,
    linear-gradient(to bottom, rgba(255, 255, 255, 0.03) 1px, transparent 1px) 0 0 / 128px 128px,
    var(--ef-surface, #141414);

  &::before,
  &::after {
    display: none;
  }

  .login-form-card {
    position: relative;
    border-radius: 0;
    background: var(--ef-surface, #141414);
    border: 1px solid var(--ef-line, #383838);
    box-shadow: 0 20px 48px rgba(0, 0, 0, 0.6);
    clip-path: polygon(0 0, calc(100% - var(--ef-cut-lg, 16px)) 0, 100% var(--ef-cut-lg, 16px), 100% 100%, var(--ef-cut-lg, 16px) 100%, 0 calc(100% - var(--ef-cut-lg, 16px)));

    /* 四角括号 */
    &::before {
      content: '';
      position: absolute;
      top: 6px;
      left: 6px;
      width: 14px;
      height: 14px;
      border-top: 2px solid var(--ef-signal, #fffa00);
      border-left: 2px solid var(--ef-signal, #fffa00);
      pointer-events: none;
    }
  }

  .title-container {
    text-align: left;
    padding-bottom: 14px;
    border-bottom: 1px solid var(--ef-line, #383838);
    margin-bottom: 18px;

    .title {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.03em;
      text-transform: uppercase;
      color: var(--ef-ink, #fafafa);

      /* 编号 */
      &::before {
        content: 'REG-01';
        display: block;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.14em;
        color: var(--ef-signal, #fffa00);
        margin-bottom: 6px;
      }
    }

    .subtitle {
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ef-ink-muted, #626262);
      opacity: 1;
    }

    .back-link {
      position: static;
      display: inline-block;
      margin-top: 10px;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ef-signal, #fffa00);
      border-bottom: 1px solid rgba(255, 250, 0, 0.4);
      padding-bottom: 2px;

      &:hover {
        color: var(--ef-ink, #fafafa);
        border-bottom-color: var(--ef-ink, #fafafa);
      }
    }
  }

  .register-form {
    counter-reset: ef-field;
  }

  /* 字段编号（纯 CSS，不改模板） */
  :deep(.register-form > .el-form-item .el-form-item__label)::before,
  :deep(.form-grid .el-form-item .el-form-item__label)::before {
    counter-increment: ef-field;
    content: counter(ef-field, decimal-leading-zero) ' / ';
    color: var(--ef-signal, #fffa00);
    letter-spacing: 0.14em;
  }

  .upload-inner {
    border-radius: 2px;
    border: 1px dashed var(--ef-line-strong, #626262);
    background: var(--ef-surface-raised, #1f1f1f);
    position: relative;
    overflow: hidden;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: repeating-linear-gradient(135deg, var(--ef-signal, #fffa00) 0 8px, transparent 8px 16px);
      opacity: 0.7;
    }
  }

  .upload-title {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }

  .upload-meta {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 11px;
    letter-spacing: 0.04em;
    color: var(--ef-ink-muted, #626262);
  }

  .upload-button {
    border-radius: 2px;
    border: 1px solid var(--ef-line-strong, #626262);
    background: transparent;
    color: var(--ef-ink, #fafafa);
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 11px;
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;

    &:hover {
      border-color: var(--ef-signal, #fffa00);
      background: var(--ef-signal, #fffa00);
      color: var(--ef-on-signal, #191919);
    }
  }

  .register-button {
    border-radius: 2px !important;
    background: var(--ef-signal, #fffa00) !important;
    color: var(--ef-on-signal, #191919) !important;
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-weight: 800;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    box-shadow: none !important;
    transition: background 0.2s ease, box-shadow 0.2s ease;

    &:hover {
      transform: none;
      background: var(--ef-signal-pressed, #eeea00) !important;
      box-shadow: 0 0 0 3px rgba(255, 250, 0, 0.2) !important;
    }
  }

  /* 内嵌（登录弹窗）模式 */
  &.embedded {
    background: transparent;

    .login-form-card {
      clip-path: none;

      &::before {
        display: none;
      }
    }

    .el-form-item {
      border-radius: 2px !important;
    }
  }
}
</style>
