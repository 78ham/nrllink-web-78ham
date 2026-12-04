<template>
  <section class="app-main">
    <router-view v-slot="{ Component }">
      <transition name="fade-transform" mode="out-in">
        <keep-alive :include="cachedViews">
          <component :is="Component" :key="key" />
        </keep-alive>
      </transition>
    </router-view>
  </section>
</template>

<script>
import { mapState } from 'pinia'
import { useTagsViewStore } from '@/store/modules/tagsView'

export default {
  name: 'AppMain',
  computed: {
    ...mapState(useTagsViewStore, ['cachedViews']),
    key() {
      return this.$route.fullPath
    }
  }
}
</script>

<style lang="scss" scoped>
.app-main {
  width: 100%;
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  background: var(--platform-deep-98);
  scrollbar-width: thin;
  scrollbar-color: var(--platform-border-strong) transparent;

  &::-webkit-scrollbar {
    width: 10px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: var(--platform-border-strong);
    border-radius: 999px;
    border: 2px solid transparent;
    background-clip: padding-box;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: var(--platform-ink-muted);
    background-clip: padding-box;
  }

  &::-webkit-scrollbar-corner {
    background: var(--platform-surface-soft);
  }
}

.hasTagsView {
  .app-main {
    flex: 1 1 auto;
    min-height: 0;
  }
}

// Endfield industrial theme — dot grid work area + corner bracket frame
[data-theme='endfield'] {
  .app-main {
    background-color: #0a0a0a;
    background-image: radial-gradient(rgba(255, 255, 255, 0.055) 1px, transparent 1.2px);
    background-size: 18px 18px;

    &::-webkit-scrollbar {
      width: 8px;
    }

    &::-webkit-scrollbar-thumb {
      border-radius: 0;
      background: rgba(255, 250, 0, 0.22);
      border: none;
      background-clip: padding-box;

      &:hover {
        background: rgba(255, 250, 0, 0.42);
        background-clip: padding-box;
      }
    }

    // fixed so the bracket frame stays pinned while the page scrolls
    &::after {
      content: '';
      position: fixed;
      z-index: 5;
      pointer-events: none;
      top: 64px;
      bottom: 10px;
      left: 220px;
      right: 10px;
      background:
        linear-gradient(#fffa00, #fffa00) left top / 14px 2px no-repeat,
        linear-gradient(#fffa00, #fffa00) left top / 2px 14px no-repeat,
        linear-gradient(#fffa00, #fffa00) right top / 14px 2px no-repeat,
        linear-gradient(#fffa00, #fffa00) right top / 2px 14px no-repeat,
        linear-gradient(#fffa00, #fffa00) left bottom / 14px 2px no-repeat,
        linear-gradient(#fffa00, #fffa00) left bottom / 2px 14px no-repeat,
        linear-gradient(#fffa00, #fffa00) right bottom / 14px 2px no-repeat,
        linear-gradient(#fffa00, #fffa00) right bottom / 2px 14px no-repeat;
    }
  }

  // tags view adds another 36px header row
  .hasTagsView .app-main::after {
    top: 100px;
  }

  // collapsed rail: 58px
  .hideSidebar .app-main::after {
    left: 68px;
  }

  // mobile: no rail, safe-area aware header and tab bar
  .mobile .app-main::after {
    top: calc(48px + var(--sat, 0px) + 10px);
    left: 10px;
    bottom: calc(56px + var(--sab, 0px) + 10px);
  }
}
</style>
