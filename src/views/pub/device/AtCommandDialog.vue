<template>
  <el-dialog
    v-model="visible"
    width="min(52rem, calc(100% - 2rem))"
    class="platform-theme-dialog device-at-dialog"
    :title="title"
    :center="device === 'mobile'"
    :fullscreen="device === 'mobile'"
  >
    <el-form
      :rules="rules"
      :model="tempat"
      :label-position="device === 'mobile' ? 'top' : 'right'"
      :label-width="device === 'mobile' ? 'auto' : '120px'"
      class="device-at-form"
    >
      <el-form-item :label="$t('device.deviceInfoLabel')" prop="version">
        <span class="device-at-version">{{ tempat.version || '--' }}</span>
      </el-form-item>

      <el-collapse v-model="atActiveCollapse" class="device-at-collapse">
        <el-collapse-item title="常用网络与系统参数" name="basic">
          <template v-for="(v, k) in tempat.atmap" :key="k">
            <el-form-item
              v-if="isBasicAtKey(k)"
              :label="k + '='"
              :prop="k"
              class="at-form-item"
            >
              <div class="at-control-row">
                <el-select
                  v-if="k === 'AT+D_IP'"
                  v-model="tempat.atmap[k]"
                  popper-class="platform-theme-select-dropdown"
                  filterable
                  allow-create
                  default-first-option
                  :placeholder="$t('device.selectServer')"
                >
                  <el-option
                    v-for="item in platformOptions"
                    :key="item.id"
                    :label="item.host + '-' + item.name + '-' + '-' + $t('device.online') + ':' +
                      item.online + ',' + $t('device.peak') + ':' + item.total"
                    :value="item.host"
                  />
                </el-select>

                <el-select
                  v-else-if="['AT+APRS', 'AT+DHCP', 'AT+DUPLEX', 'AT+LOOP', 'AT+PTT_RES'].includes(k)"
                  v-model="tempat.atmap[k]"
                  popper-class="platform-theme-select-dropdown"
                  default-first-option
                >
                  <el-option v-for="(item, idx) in ['ON', 'OFF']" :key="idx" :label="item" :value="item" />
                </el-select>

                <el-select
                  v-else-if="k === 'AT+DCD'"
                  v-model="tempat.atmap[k]"
                  popper-class="platform-theme-select-dropdown"
                  default-first-option
                >
                  <el-option
                    v-for="(item, idx) in ['SQL_LO', 'VOX', 'MANUAL', 'DISABLE']"
                    :key="idx"
                    :label="item"
                    :value="item"
                  />
                </el-select>

                <el-select
                  v-else-if="k === 'AT+PTT_EN'"
                  v-model="tempat.atmap[k]"
                  popper-class="platform-theme-select-dropdown"
                  default-first-option
                >
                  <el-option v-for="(item, idx) in ['ENABLE', 'DISABLE']" :key="idx" :label="item" :value="item" />
                </el-select>

                <el-select
                  v-else-if="['AT+PW', 'AT+PTT_IO'].includes(k)"
                  v-model="tempat.atmap[k]"
                  popper-class="platform-theme-select-dropdown"
                  default-first-option
                >
                  <el-option v-for="(item, idx) in ['H', 'L']" :key="idx" :label="item" :value="item" />
                </el-select>

                <el-input v-else v-model="tempat.atmap[k]" class="at-val-input" />
                <el-button size="small" type="primary" plain class="at-exec-btn" @click="$emit('execute', tempat.callsign, tempat.ssid, k, tempat.atmap[k])">
                  {{ $t('device.execute') }}
                </el-button>
                <span v-if="atReadmeOptions[k]" class="at-readme-hint">{{ atReadmeOptions[k] }}</span>
              </div>
            </el-form-item>
          </template>
        </el-collapse-item>

        <el-collapse-item title="高级无线与硬件参数" name="advanced">
          <template v-for="(v, k) in tempat.atmap" :key="k">
            <el-form-item
              v-if="!isBasicAtKey(k)"
              :label="k + '='"
              :prop="k"
              class="at-form-item"
            >
              <div class="at-control-row">
                <el-input v-model="tempat.atmap[k]" class="at-val-input" />
                <el-button size="small" type="primary" plain class="at-exec-btn" @click="$emit('execute', tempat.callsign, tempat.ssid, k, tempat.atmap[k])">
                  {{ $t('device.execute') }}
                </el-button>
                <span v-if="atReadmeOptions[k]" class="at-readme-hint">{{ atReadmeOptions[k] }}</span>
              </div>
            </el-form-item>
          </template>
        </el-collapse-item>

        <el-collapse-item title="自定义 AT 指令" name="custom">
          <el-form-item :label="$t('device.customAt')" class="custom-at-form-item">
            <div class="custom-at-row">
              <el-input v-model="customCommand" placeholder="如 AT+READ" class="custom-at-cmd" />
              <span class="custom-at-eq">=</span>
              <el-input v-model="customData" placeholder="参数值" class="custom-at-val" />
              <el-button type="primary" @click="$emit('execute', tempat.callsign, tempat.ssid, customCommand, customData)">
                {{ $t('device.execute') }}
              </el-button>
            </div>
          </el-form-item>
        </el-collapse-item>
      </el-collapse>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="visible = false">{{ $t('device.close') }}</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script>
const BASIC_AT_KEYS = ['AT+D_IP', 'AT+DHCP', 'AT+APRS', 'AT+DUPLEX', 'AT+LOOP', 'AT+PTT_EN', 'AT+PTT_RES', 'AT+PW', 'AT+PTT_IO', 'AT+DCD']

// 设备页 AT 指令控制台：展示/编辑常用与高级 AT 参数、执行自定义指令。
// tempat 由父级持有（打开时通过 handleOpenAT 加载），执行结果经 execute 事件回传父级调用 API。
export default {
  name: 'AtCommandDialog',
  props: {
    modelValue: {
      type: Boolean,
      default: false
    },
    title: {
      type: String,
      default: ''
    },
    tempat: {
      type: Object,
      required: true
    },
    rules: {
      type: Object,
      default: () => ({})
    },
    platformOptions: {
      type: Array,
      default: () => []
    },
    atReadmeOptions: {
      type: Object,
      default: () => ({})
    },
    device: {
      type: String,
      default: 'desktop'
    }
  },
  emits: ['update:modelValue', 'execute'],
  data() {
    return {
      atActiveCollapse: ['basic'],
      customCommand: '',
      customData: ''
    }
  },
  computed: {
    visible: {
      get() {
        return this.modelValue
      },
      set(value) {
        this.$emit('update:modelValue', value)
      }
    }
  },
  methods: {
    isBasicAtKey(k) {
      return BASIC_AT_KEYS.includes(k)
    }
  }
}
</script>

<style lang="scss" scoped>
.device-at-dialog {
  .device-at-version {
    font-weight: 600;
    color: var(--color-text-primary, #303133);
  }

  .at-control-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 6px 10px;
    width: 100%;

    .at-readme-hint {
      font-size: 12px;
      color: var(--color-text-secondary, #909399);
      grid-column: 1 / -1;
      overflow-wrap: anywhere;
    }
  }

  .custom-at-row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    width: 100%;

    .custom-at-cmd {
      flex: 1 1 120px;
    }
    .custom-at-eq {
      font-weight: bold;
      color: var(--color-text-secondary, #909399);
    }
    .custom-at-val {
      flex: 2 1 160px;
    }
  }
}

/* ==========================================================================
   Endfield 终末地工业主题 —— AT 指令终端
   仅 [data-theme='endfield'] 生效；不改动指令逻辑与校验。
   ========================================================================== */

$ef-mono-at: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);

// 对话框外壳（el-dialog 元素不在本组件作用域内，用 :global + 主题祖先约束）
:global([data-theme='endfield'] .device-at-dialog.el-dialog) {
  background: #000000 !important;
  border: 1px solid var(--ef-line, #383838);
  border-radius: 0;
  clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
}

:global([data-theme='endfield'] .device-at-dialog .el-dialog__header) {
  border-bottom: 1px solid var(--ef-line, #383838);
  margin-right: 0;
  padding-bottom: 14px;
}

:global([data-theme='endfield'] .device-at-dialog .el-dialog__title) {
  color: var(--ef-signal, #fffa00) !important;
  font-family: #{$ef-mono-at};
  font-size: 13px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.14em;
}

:global([data-theme='endfield'] .device-at-dialog .el-dialog__headerbtn .el-dialog__close) {
  color: var(--ef-ink-muted, #626262);

  &:hover {
    color: var(--ef-signal, #fffa00);
  }
}

:global([data-theme='endfield'] .device-at-dialog .el-dialog__footer) {
  border-top: 1px solid var(--ef-line, #383838);
}

:global([data-theme='endfield'] .device-at-dialog .dialog-footer .el-button) {
  border-radius: 0;
  font-family: #{$ef-mono-at};
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

[data-theme='endfield'] {
  $ef-signal: var(--ef-signal, #fffa00);
  $ef-signal-pressed: var(--ef-signal-pressed, #eeea00);
  $ef-on-signal: var(--ef-on-signal, #191919);
  $ef-ink: var(--ef-ink, #fafafa);
  $ef-ink-dim: var(--ef-ink-dim, #b3b3b3);
  $ef-ink-muted: var(--ef-ink-muted, #626262);
  $ef-line: var(--ef-line, #383838);
  $ef-line-strong: var(--ef-line-strong, #626262);
  $ef-mono: $ef-mono-at;
  $ef-green: #00d872;
  $ef-header: #0f0f0f;

  .device-at-form {
    position: relative;
    font-family: #{$ef-mono};
    counter-reset: ef-at-line;

    // 表单标签：等宽大写命令风格
    :deep(.el-form-item__label) {
      font-family: #{$ef-mono};
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: #{$ef-signal};
    }

    // 输入读数：等宽绿字（终端回显）
    :deep(.el-input__wrapper),
    :deep(.el-select__wrapper) {
      border-radius: 0;
      background: #0a0a0a;
      box-shadow: 0 0 0 1px #{$ef-line} inset;
    }

    :deep(.el-input__inner) {
      font-family: #{$ef-mono};
      font-variant-numeric: tabular-nums;
      color: #{$ef-green};
      letter-spacing: 0.02em;
    }

    :deep(.el-select__selected-item),
    :deep(.el-select__placeholder) {
      font-family: #{$ef-mono};
      color: #{$ef-green};
    }

    :deep(.el-input__inner::placeholder) {
      color: #{$ef-ink-muted};
    }
  }

  // 系统版本行：终端提示符
  .device-at-version {
    display: inline-flex;
    align-items: center;
    font-family: #{$ef-mono};
    font-variant-numeric: tabular-nums;
    color: #{$ef-green};
    letter-spacing: 0.02em;

    &::before {
      content: 'SYS>';
      margin-right: 8px;
      color: #{$ef-signal};
      font-weight: 700;
    }
  }

  // 折叠面板：等宽大写分区
  .device-at-collapse {
    border-top: 1px solid #{$ef-line};
    border-bottom: 1px solid #{$ef-line};

    :deep(.el-collapse-item__header) {
      background: #{$ef-header};
      border-bottom: 1px solid #{$ef-line};
      border-top: 1px solid #{$ef-line};
      color: #{$ef-ink-dim};
      font-family: #{$ef-mono};
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    :deep(.el-collapse-item__header.is-active) {
      color: #{$ef-signal};
      box-shadow: inset 2px 0 0 0 #{$ef-signal};
    }

    :deep(.el-collapse-item__wrap) {
      background: transparent;
      border-bottom: 1px solid #{$ef-line};
    }
  }

  // 指令行号：CSS 计数器，纯展示
  .device-at-form .at-form-item {
    counter-increment: ef-at-line;

    &::before {
      content: counter(ef-at-line, decimal-leading-zero);
      min-width: 26px;
      padding-top: 6px;
      font-family: #{$ef-mono};
      font-size: 11px;
      font-variant-numeric: tabular-nums;
      color: #{$ef-ink-muted};
      flex-shrink: 0;
    }
  }

  .at-control-row .at-exec-btn {
    border-radius: 0;
    background: #{$ef-signal} !important;
    border-color: #{$ef-signal} !important;
    color: #{$ef-on-signal} !important;
    font-family: #{$ef-mono};
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;

    &:hover,
    &:focus {
      background: #{$ef-signal-pressed} !important;
      border-color: #{$ef-signal-pressed} !important;
      color: #{$ef-on-signal} !important;
    }
  }

  .at-readme-hint {
    font-family: #{$ef-mono};
    color: #{$ef-ink-muted};
  }

  // 自定义指令行：黄色 > 提示符
  .custom-at-row {
    &::before {
      content: '>';
      color: #{$ef-signal};
      font-family: #{$ef-mono};
      font-size: 16px;
      font-weight: 700;
      line-height: 1;
    }

    .custom-at-eq {
      font-family: #{$ef-mono};
      color: #{$ef-ink-dim};
    }
  }

  .custom-at-row .el-button {
    border-radius: 0;
    background: #{$ef-signal} !important;
    border-color: #{$ef-signal} !important;
    color: #{$ef-on-signal} !important;
    font-family: #{$ef-mono};
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;

    &:hover,
    &:focus {
      background: #{$ef-signal-pressed} !important;
      border-color: #{$ef-signal-pressed} !important;
      color: #{$ef-on-signal} !important;
    }
  }
}
</style>
