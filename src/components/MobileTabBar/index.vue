<template>
  <nav v-if="isMobile" class="mobile-tabbar">
    <router-link
      v-for="tab in tabs"
      :key="tab.path"
      :to="tab.path"
      class="tabbar-item"
      :class="{ active: isActive(tab.path) }"
      :aria-current="isActive(tab.path) ? 'page' : null"
    >
      <svg-icon :icon-class="tab.iconClass" class="tabbar-icon" />
      <span class="tabbar-label">{{ $t(tab.label) || tab.fallback }}</span>
    </router-link>
  </nav>
</template>

<script>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppStore } from '@/store/modules/app'

export default {
  name: 'MobileTabBar',
  setup() {
    const route = useRoute()
    const router = useRouter()
    const appStore = useAppStore()

    const isMobile = computed(() => appStore.device === 'mobile')

    const tabs = computed(() => [
      { name: 'Dashboard', path: '/dashboard', iconClass: 'dashboard', label: 'route.dashboard', fallback: '首页' },
      { name: 'totaldevices', path: '/public/totaldevices', iconClass: 'table', label: 'route.totaldevices', fallback: '设备' },
      { name: 'grouproom', path: '/public/groups', iconClass: 'peoples', label: 'route.grouproom', fallback: '群组' },
      { name: 'relay', path: '/public/relay', iconClass: 'international', label: 'route.relay', fallback: '中继' },
      { name: 'Profile', path: '/profile/index', iconClass: 'user', label: 'route.profile', fallback: '我的' }
    ].filter(tab => router.hasRoute(tab.name)))

    const isActive = (path) => {
      return route.path === path || route.path.startsWith(path + '/')
    }

    return { isMobile, tabs, isActive }
  }
}
</script>

<style lang="scss" scoped>
.mobile-tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 10;
  display: flex;
  align-items: stretch;
  justify-content: space-around;
  height: 56px;
  height: calc(56px + var(--sab, 0px));
  padding: 0 var(--sar) var(--sab) var(--sal);
  background: var(--platform-deep-98, rgba(10, 23, 41, 0.98));
  border-top: 1px solid var(--platform-border, rgba(104, 176, 255, 0.14));
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  box-shadow: 0 -4px 24px rgba(0, 0, 0, 0.3);
  user-select: none;
  -webkit-user-select: none;
}

.tabbar-item {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  text-decoration: none;
  color: var(--platform-ink-dim, rgba(228, 239, 255, 0.56));
  transition: color 0.2s, transform 0.15s;
  -webkit-tap-highlight-color: transparent;
  position: relative;
  min-height: 48px;

  &.active {
    color: var(--platform-accent, #8ff9de);

    .tabbar-icon {
      transform: scale(1.15);
    }

    &::after {
      content: '';
      position: absolute;
      top: 0;
      left: 25%;
      right: 25%;
      height: 2px;
      background: linear-gradient(90deg, var(--platform-accent, #8ff9de), var(--platform-accent-2, #3f8dff));
      border-radius: 0 0 4px 4px;
    }
  }

  &:active {
    transform: scale(0.92);
  }
}

.tabbar-icon {
  width: 20px;
  height: 20px;
  font-size: 20px;
  fill: currentColor;
  transition: transform 0.2s;
}

.tabbar-label {
  max-width: 100%;
  padding: 0 2px;
  text-align: center;
  overflow-wrap: anywhere;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.02em;
}

// Endfield industrial theme — square bottom command rail
[data-theme='endfield'] {
  .mobile-tabbar {
    background: #000000;
    border-top: 1px solid #383838;
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
    box-shadow: 0 -4px 0 rgba(0, 0, 0, 0.6);

    // 3px hazard rule riding the top edge
    &::before {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 3px;
      background: repeating-linear-gradient(135deg, #fffa00 0 5px, #1f1f1f 5px 10px);
      opacity: 0.85;
      pointer-events: none;
    }
  }

  .tabbar-item {
    color: #626262;

    &:active {
      transform: none;
    }

    &.active {
      color: #fffa00;

      .tabbar-icon {
        transform: none;
      }

      &::after {
        left: 0;
        right: 0;
        height: 2px;
        border-radius: 0;
        background: #fffa00;
        box-shadow: none;
      }
    }
  }

  .tabbar-label {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', ui-monospace, monospace);
    font-size: 10px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
  }
}
</style>
