<template>
  <div class="navbar">
    <hamburger
      id="hamburger-container"
      :is-active="sidebar.opened"
      :aria-label="$t('navbar.navigation')"
      :aria-expanded="sidebar.opened"
      class="hamburger-container"
      @toggle-click="toggleSideBar"
    />

    <span v-if="device === 'mobile'" class="mobile-page-title">{{ $t('route.' + $route.meta.title) }}</span>
    <breadcrumb v-else id="breadcrumb-container" class="breadcrumb-container" />

    <div class="right-menu">
      <button
        v-if="billingEnabled && device !== 'mobile'"
        class="expire-toggle right-menu-item hover-effect"
        :class="`expire-toggle--${expireLevel}`"
        :title="$t('navbar.renew')"
        @click="goRenew"
      >
        {{ expireText }}
      </button>

      <button class="lang-toggle right-menu-item hover-effect" @click="toggleLanguage">
        {{ language === 'zh' ? 'EN' : '中' }}
      </button>

      <el-dropdown class="theme-picker-container right-menu-item hover-effect" trigger="click" popper-class="platform-theme-user-dropdown">
        <div class="theme-trigger" :class="{ 'is-endfield': platformThemeKey === 'endfield' }" :aria-label="$t('navbar.theme')">
          <span class="theme-icon">{{ currentTheme.icon }}</span>
          <span class="theme-name">{{ currentTheme.name }}</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item v-for="(theme, key) in themes" :key="key" @click="switchTheme(key)">
              <span class="theme-option">
                <span class="theme-option-icon">{{ theme.icon }}</span>
                <span class="theme-option-name">{{ theme.name }}</span>
                <el-icon v-if="platformThemeKey === key" class="theme-check"><Check /></el-icon>
              </span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <el-dropdown class="avatar-container right-menu-item hover-effect" trigger="click" popper-class="platform-theme-user-dropdown">
        <div class="avatar-wrapper" :aria-label="$t('navbar.profile')">
          <el-avatar :size="32" :src="avatar || undefined" class="user-avatar">
            <svg-icon icon-class="user" />
          </el-avatar>
          <el-icon class="el-icon-caret-bottom">
            <CaretBottom />
          </el-icon>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <router-link to="/profile/index">
              <el-dropdown-item>{{ $t('navbar.profile') }}</el-dropdown-item>
            </router-link>
            <router-link to="/dashboard">
              <el-dropdown-item>{{ $t('navbar.dashboard') }}</el-dropdown-item>
            </router-link>

            <el-dropdown-item v-if="billingEnabled && device === 'mobile'" @click="goRenew">{{ $t('navbar.renew') }}</el-dropdown-item>
            <el-dropdown-item divided @click="logout">{{ $t('navbar.logOut') }}</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script>
import { pinia } from '@/store'
import { useAppStore } from '@/store/modules/app'
import { useUserStore } from '@/store/modules/user'
import { useSettingsStore } from '@/store/modules/settings'
import { themes } from '@/styles/themes'
import { setPlatformTheme } from '@/utils/theme'
import Breadcrumb from '@/components/Breadcrumb/index.vue'
import Hamburger from '@/components/Hamburger/index.vue'
import { computed } from 'vue'
import { setI18nLanguage } from '@/lang'
import router from '@/router'
import { Check, CaretBottom } from '@element-plus/icons-vue'

export default {
  components: {
    Breadcrumb,
    Hamburger,
    Check,
    CaretBottom
  },
  setup() {
    const appStore = useAppStore(pinia)
    const userStore = useUserStore(pinia)
    const settingsStore = useSettingsStore(pinia)

    const sidebar = computed(() => appStore.sidebar)
    const device = computed(() => appStore.device)
    const language = computed(() => appStore.language)
    const avatar = computed(() => userStore.avatar)
    const billingEnabled = computed(() => userStore.billing_enabled)
    const expireText = computed(() => {
      const v = userStore.expire_time
      if (!v) return '--'
      const m = String(v).match(/^\d{4}-\d{2}-\d{2}/)
      return m ? m[0] : String(v)
    })
    // 距到期 <= 1 周或已过期：红色(danger)；<= 1 个月：黄色(warning)；其余：正常(ok)
    const expireLevel = computed(() => {
      const v = userStore.expire_time
      if (!v) return 'ok'
      const t = new Date(String(v).replace(' ', 'T')).getTime()
      if (Number.isNaN(t)) return 'ok'
      const days = (t - Date.now()) / 86400000
      if (days <= 7) return 'danger'
      if (days <= 30) return 'warning'
      return 'ok'
    })
    const platformThemeKey = computed(() => settingsStore.platformThemeKey)
    const currentTheme = computed(() => themes[platformThemeKey.value] || themes.default)

    const toggleSideBar = () => {
      appStore.toggleSideBar()
    }

    const toggleLanguage = () => {
      const locale = language.value === 'zh' ? 'en' : 'zh'
      setI18nLanguage(locale)
      appStore.setLanguage(locale)
    }

    const switchTheme = (key) => {
      settingsStore.setPlatformTheme(key)
      setPlatformTheme(key)
    }

    const logout = async() => {
      try {
        await userStore.logout()
      } catch (e) {
        console.warn('logout api error, clearing local session anyway:', e)
      }
      router.push({ path: '/login', query: { redirect: router.currentRoute.value.fullPath }})
    }

    const goRenew = () => {
      router.push('/renew/index')
    }

    return {
      sidebar,
      device,
      language,
      avatar,
      billingEnabled,
      expireText,
      expireLevel,
      platformThemeKey,
      currentTheme,
      toggleSideBar,
      toggleLanguage,
      switchTheme,
      logout,
      goRenew
    }
  },
  data() {
    return {
      themes
    }
  }
}
</script>

<style lang="scss">
.platform-theme-user-dropdown {
  border: 1px solid var(--platform-border) !important;
  border-radius: 14px !important;
  background: var(--platform-surface) !important;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.45) !important;
  overflow: hidden;

  .el-dropdown-menu {
    padding: 6px;
    background: transparent !important;
  }

  .el-dropdown-menu__item {
    min-width: 136px;
    margin: 2px 0;
    padding: 8px 12px;
    border-radius: 8px;
    color: var(--platform-ink-dim) !important;
    font-size: 13px;
    font-weight: 500;
    transition: background 0.15s ease, color 0.15s ease, transform 0.15s ease;
  }

  .el-dropdown-menu__item:not(.is-disabled):hover,
  .el-dropdown-menu__item:not(.is-disabled):focus {
    background: var(--platform-surface-soft) !important;
    color: var(--platform-ink) !important;
    transform: translateX(2px);
  }

  .el-dropdown-menu__item--divided {
    border-top: 1px solid var(--platform-border) !important;
    margin-top: 4px;
    padding-top: 8px;
  }

  .el-dropdown-menu__item--divided:before {
    display: none;
  }

  .el-popper__arrow::before {
    background: var(--platform-surface) !important;
    border-color: var(--platform-border) !important;
  }

  a {
    text-decoration: none;
  }
}

// Endfield industrial theme — teleported dropdowns (theme + avatar)
[data-theme='endfield'] .platform-theme-user-dropdown {
  border: 1px solid #383838 !important;
  border-radius: 0 !important;
  background: #141414 !important;
  clip-path: polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 0 100%);
  box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.6) !important;

  .el-dropdown-menu {
    padding: 4px;
  }

  .el-dropdown-menu__item {
    border-radius: 0;
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #b3b3b3 !important;

    &:not(.is-disabled):hover,
    &:not(.is-disabled):focus {
      background: rgba(255, 250, 0, 0.1) !important;
      color: #fffa00 !important;
      transform: none;
      box-shadow: inset 2px 0 0 #fffa00;
    }
  }

  .el-dropdown-menu__item--divided {
    border-top: 1px solid #383838 !important;
  }

  .el-popper__arrow::before {
    background: #141414 !important;
    border-color: #383838 !important;
  }
}
</style>

<style lang="scss" scoped>
.navbar {
  height: 54px;
  overflow: hidden;
  position: relative;
  background: var(--platform-surface) !important;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--platform-border);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  padding: 0 16px;
  box-sizing: border-box;

  .hamburger-container {
    line-height: 54px;
    flex: 0 0 auto;
    height: 100%;
    cursor: pointer;
    transition: background 0.2s;
    -webkit-tap-highlight-color: transparent;
    display: flex;
    align-items: center;
    padding: 0 8px;
    border-radius: 8px;

    &:hover {
      background: var(--platform-surface-soft);
    }
  }

  .breadcrumb-container {
    flex: 1 1 auto;
    min-width: 0;
    overflow: hidden;
    margin-left: 8px;
  }

  .right-menu {
    margin-left: auto;
    flex: 0 0 auto;
    min-width: 0;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 8px;

    &:focus {
      outline: none;
    }

    .lang-toggle {
      appearance: none;
      border: 1px solid var(--platform-border);
      border-radius: 9999px;
      background: var(--platform-surface-soft);
      color: var(--platform-ink-dim);
      cursor: pointer;
      font-size: 12.5px;
      font-weight: 600;
      padding: 0 10px;
      height: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--platform-border-strong);
        color: var(--platform-ink);
        background: var(--platform-surface-light);
      }
    }

    .expire-toggle {
      appearance: none;
      border: 1px solid var(--platform-border);
      border-radius: 9999px;
      background: var(--platform-surface-soft);
      color: var(--platform-ink-dim);
      cursor: pointer;
      font-size: 12px;
      font-weight: 600;
      padding: 0 12px;
      height: 32px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--platform-border-strong);
        color: var(--platform-ink);
      }

      &.expire-toggle--warning {
        color: #f59e0b;
        border-color: rgba(245, 158, 11, 0.4);
        background: rgba(245, 158, 11, 0.12);
      }

      &.expire-toggle--danger {
        color: #ef4444;
        border-color: rgba(239, 68, 68, 0.4);
        background: rgba(239, 68, 68, 0.12);
      }
    }

    .theme-picker-container {
      .theme-trigger {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;
        height: 32px;
        border: 1px solid var(--platform-border);
        border-radius: 9999px;
        background: var(--platform-surface-soft);
        cursor: pointer;
        transition: all 0.2s ease;

        &:hover {
          border-color: var(--platform-border-strong);
          background: var(--platform-surface-light);
        }

        .theme-icon {
          font-size: 14px;
        }

        .theme-name {
          font-size: 12.5px;
          font-weight: 500;
          color: var(--platform-ink-dim);
        }
      }
    }

    .avatar-container {
      height: 100%;
      display: inline-flex;
      align-items: center;
      cursor: pointer;

      .avatar-wrapper {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 4px;

        .user-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: 1.5px solid var(--platform-border);
          object-fit: cover;
          transition: border-color 0.2s ease;
        }

        &:hover .user-avatar {
          border-color: var(--platform-accent);
        }

        .el-icon-caret-bottom {
          font-size: 12px;
          color: var(--platform-ink-dim);
        }
      }
    }

  }
}

@media (max-width: 767px) {
  .navbar {
    padding: var(--sat) 8px 0;
    height: calc(48px + var(--sat));
    gap: 6px;

    .hamburger-container {
      min-width: 44px;
      justify-content: center;
    }

    .mobile-page-title {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--platform-ink);
      font-size: 15px;
      font-weight: 600;
    }

    .right-menu {
      gap: 2px;

      .lang-toggle,
      .theme-trigger,
      .avatar-wrapper {
        min-width: 40px;
        min-height: 40px;
        justify-content: center;
      }

      .theme-name,
      .el-icon-caret-bottom {
        display: none;
      }
    }
  }
}

// Endfield industrial theme — top command bar
[data-theme='endfield'] {
  .navbar {
    background: #0a0a0a !important;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    border-bottom: 1px solid #383838;
    box-shadow: none;

    // 3px diagonal hazard strip along the bottom edge
    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      height: 3px;
      background: repeating-linear-gradient(135deg, #fffa00 0 5px, #1f1f1f 5px 10px);
      opacity: 0.85;
      pointer-events: none;
    }

    .hamburger-container {
      border-radius: 2px;
      border: 1px solid #383838;
      align-self: center;
      height: 34px;
      margin: 0 2px;

      &:hover {
        background: rgba(255, 250, 0, 0.08);
        border-color: rgba(255, 250, 0, 0.55);
      }
    }

    .right-menu {
      .lang-toggle,
      .expire-toggle,
      .theme-picker-container .theme-trigger {
        border-radius: 2px;
        border: 1px solid #383838;
        background: #141414;
        font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
        letter-spacing: 0.08em;
        text-transform: uppercase;

        &:hover {
          border-color: rgba(255, 250, 0, 0.55);
          color: #fffa00;
          background: rgba(255, 250, 0, 0.08);
        }
      }

      .expire-toggle {
        &.expire-toggle--warning {
          color: #fc6c00;
          border-color: rgba(252, 108, 0, 0.5);
          background: rgba(252, 108, 0, 0.12);
        }

        &.expire-toggle--danger {
          color: #f74040;
          border-color: rgba(247, 64, 64, 0.5);
          background: rgba(247, 64, 64, 0.12);
        }
      }

      .theme-picker-container .theme-trigger {
        .theme-name {
          font-size: 12px;
        }

        // active endfield trigger: signal yellow
        &.is-endfield {
          border-color: rgba(255, 250, 0, 0.55);
          background: rgba(255, 250, 0, 0.1);

          .theme-icon,
          .theme-name {
            color: #fffa00;
          }
        }
      }

      .avatar-container .avatar-wrapper .user-avatar {
        border-radius: 2px;
        border: 1px solid #383838;

        &:hover {
          border-color: #fffa00;
        }
      }
    }
  }

  .mobile-page-title {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: #fffa00;
  }
}
</style>
