<template>
  <div class="drawer-container">
    <div>
      <h3 class="drawer-title"><span aria-hidden="true" class="ef-drawer-index">01</span>{{ $t('settings.title') }}</h3>

      <div class="drawer-item">
        <span>{{ $t('settings.theme') }}</span>
        <theme-picker style="float: right;height: 26px;margin: -3px 8px 0 0;" @change="themeChange" />
      </div>

      <div class="drawer-item">
        <span>{{ $t('settings.tagsView') }}</span>
        <el-switch v-model="tagsView" class="drawer-switch" />
      </div>

      <div class="drawer-item">
        <span>{{ $t('settings.fixedHeader') }}</span>
        <el-switch v-model="fixedHeader" class="drawer-switch" />
      </div>

      <div class="drawer-item">
        <span>{{ $t('settings.sidebarLogo') }}</span>
        <el-switch v-model="sidebarLogo" class="drawer-switch" />
      </div>

    </div>
  </div>
</template>

<script>
import ThemePicker from '@/components/ThemePicker/index.vue'
import { useSettingsStore } from '@/store/modules/settings'

export default {
  components: { ThemePicker },
  data() {
    return {
    }
  },
  computed: {
    settingsStore() {
      return useSettingsStore()
    },
    title: {
      get() {
        return this.settingsStore.title
      },
      set(val) {
        this.settingsStore.changeSetting({
          key: 'title',
          value: val
        })
      }
    },
    fixedHeader: {
      get() {
        return this.settingsStore.fixedHeader
      },
      set(val) {
        this.settingsStore.changeSetting({
          key: 'fixedHeader',
          value: val
        })
      }
    },
    tagsView: {
      get() {
        return this.settingsStore.tagsView
      },
      set(val) {
        this.settingsStore.changeSetting({
          key: 'tagsView',
          value: val
        })
      }
    },
    sidebarLogo: {
      get() {
        return this.settingsStore.sidebarLogo
      },
      set(val) {
        this.settingsStore.changeSetting({
          key: 'sidebarLogo',
          value: val
        })
      }
    }
  },
  methods: {
    themeChange(val) {
      this.settingsStore.changeSetting({
        key: 'theme',
        value: val
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.drawer-container {
  padding: 24px;
  font-size: 14px;
  line-height: 1.5;
  word-wrap: break-word;

  .drawer-title {
    margin-bottom: 12px;
    color: rgba(0, 0, 0, .85);
    font-size: 14px;
    line-height: 22px;
  }

  .drawer-item {
    color: rgba(0, 0, 0, .65);
    font-size: 14px;
    padding: 12px 0;
  }

  .drawer-switch {
    float: right
  }
}

// Endfield industrial theme — dark settings drawer
[data-theme='endfield'] {
  .drawer-container {
    min-height: 100%;
    background: #141414;
    color: #b3b3b3;

    .drawer-title {
      position: relative;
      display: flex;
      align-items: baseline;
      margin-bottom: 16px;
      padding-bottom: 12px;
      color: #fafafa;
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 13px;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;

      .ef-drawer-index {
        margin-right: 8px;
        color: #fffa00;
        font-size: 11px;
        font-weight: 700;
      }

      // hazard rule under the numbered title
      &::after {
        content: '';
        position: absolute;
        left: 0;
        right: 0;
        bottom: 0;
        height: 3px;
        background: repeating-linear-gradient(135deg, #fffa00 0 5px, #1f1f1f 5px 10px);
        opacity: 0.85;
      }
    }

    .drawer-item {
      color: #b3b3b3;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
    }
  }
}
</style>
