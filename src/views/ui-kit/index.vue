<template>
  <div class="ob-ui-kit">
    <!-- 主题提示：仅 arknights 主题下组件 token 才生效 -->
    <div v-if="!isArknights" class="ui-kit__theme-hint" role="alert">
      <span class="ui-kit__theme-hint-mark" aria-hidden="true">▲</span>
      当前主题未启用罗德机能组件，切换到罗德机能主题查看完整效果。
    </div>

    <!-- 00 / 顶部 -->
    <SectionHeader
      index="00"
      title="OBSIDIAN UI KIT"
      subtitle="COMPONENT VERIFICATION"
      divider
    />

    <div class="ui-kit__layout">
      <!-- 侧栏章节导航 -->
      <aside class="ui-kit__rail">
        <ChapterNav
          :items="chapterItems"
          :active-id="activeChapter"
          orientation="rail"
          label="UI Kit 章节"
          @change="onChapterChange"
        />
      </aside>

      <main class="ui-kit__content">
        <!-- 01 TacticalButton -->
        <section id="kit-button" class="ui-kit__section">
          <SectionHeader index="01" title="TACTICAL BUTTON" subtitle="variant × size × shape × state" />
          <div class="ui-kit__grid">
            <PanelFrame
              v-for="group in buttonGroups"
              :key="group.variant"
              variant="outline"
              padding="md"
              corners
              :title="group.variant.toUpperCase()"
              :code="'BTN/' + group.variant"
            >
              <div class="ui-kit__cluster">
                <TacticalButton
                  v-for="size in buttonSizes"
                  :key="size"
                  :variant="group.variant"
                  :size="size"
                >{{ size }} demo</TacticalButton>
              </div>
              <div class="ui-kit__cluster">
                <TacticalButton :variant="group.variant" shape="chamfer">chamfer</TacticalButton>
                <TacticalButton :variant="group.variant" loading>loading</TacticalButton>
                <TacticalButton :variant="group.variant" block>block</TacticalButton>
              </div>
            </PanelFrame>
          </div>
        </section>

        <!-- 02 TagBadge -->
        <section id="kit-tag" class="ui-kit__section">
          <SectionHeader index="02" title="TAG BADGE" subtitle="tone × variant × size" />
          <PanelFrame variant="solid" padding="md" ticks>
            <div
              v-for="variant in tagVariants"
              :key="variant"
              class="ui-kit__cluster"
            >
              <TagBadge
                v-for="tone in tagTones"
                :key="variant + tone"
                :tone="tone"
                :variant="variant"
                size="md"
              >{{ tone }}</TagBadge>
              <TagBadge :tone="tagTones[0]" :variant="variant" size="md" dot>dot</TagBadge>
              <TagBadge :tone="tagTones[1]" :variant="variant" size="md" square>square</TagBadge>
              <TagBadge :tone="tagTones[0]" :variant="variant" size="sm">sm</TagBadge>
              <TagBadge :tone="tagTones[2]" :variant="variant" size="xs">xs</TagBadge>
            </div>
          </PanelFrame>
        </section>

        <!-- 03 StatusIndicator -->
        <section id="kit-status" class="ui-kit__section">
          <SectionHeader index="03" title="STATUS INDICATOR" subtitle="all states" />
          <PanelFrame variant="solid" padding="md" grid>
            <div class="ui-kit__cluster">
              <StatusIndicator
                v-for="state in statusStates"
                :key="state"
                :state="state"
                :label="state.toUpperCase()"
                detail="SYS/NOMINAL"
              />
              <StatusIndicator state="active" label="PULSED" pulse />
              <StatusIndicator state="online" label="SMALL" size="sm" />
            </div>
          </PanelFrame>
        </section>

        <!-- 04 PanelFrame -->
        <section id="kit-panel" class="ui-kit__section">
          <SectionHeader index="04" title="PANEL FRAME" subtitle="variant × texture" />
          <div class="ui-kit__grid ui-kit__grid--wide">
            <PanelFrame
              v-for="variant in panelVariants"
              :key="variant"
              :variant="variant"
              padding="md"
              corners
              ticks
              :grid="variant === 'sunken'"
              :scanlines="variant === 'glass'"
              chamfer
              :title="variant.toUpperCase()"
              :code="'PNL/' + variant"
            >
              <p class="ui-kit__note">variant: {{ variant }} / corners + ticks + chamfer</p>
            </PanelFrame>
          </div>
        </section>

        <!-- 05 DividerRule -->
        <section id="kit-divider" class="ui-kit__section">
          <SectionHeader index="05" title="DIVIDER RULE" subtitle="solid / dashed / double" />
          <PanelFrame variant="outline" padding="lg">
            <DividerRule variant="solid" label="SOLID RULE" meta="01" ticks accent />
            <DividerRule variant="dashed" label="DASHED RULE" meta="02" />
            <DividerRule variant="double" label="DOUBLE RULE" meta="03" />
          </PanelFrame>
        </section>

        <!-- 06 ChapterNav rail -->
        <section id="kit-nav" class="ui-kit__section">
          <SectionHeader index="06" title="CHAPTER NAV" subtitle="rail orientation" />
          <PanelFrame variant="solid" padding="md" corners>
            <p class="ui-kit__note">右侧常驻 rail 即为实例，可点击切换章节高亮。</p>
          </PanelFrame>
        </section>

        <!-- 07 MediaShowcase -->
        <section id="kit-media" class="ui-kit__section">
          <SectionHeader index="07" title="MEDIA SHOWCASE" subtitle="placeholder data-uri assets" />
          <MediaShowcase :items="mediaItems" show-thumbs @index-change="onMediaChange" />
        </section>

        <!-- 08 NewsFeedCard -->
        <section id="kit-news" class="ui-kit__section">
          <SectionHeader index="08" title="NEWS FEED CARD" subtitle="2 entries" />
          <div class="ui-kit__stack">
            <NewsFeedCard
              category="ANNOUNCEMENT"
              date="2026-12-04"
              title="UI KIT 验收页上线"
              excerpt="用于验证罗德机能组件在 arknights 主题下的渲染与交互。"
              :index="1"
              pinned
              tone="cyan"
            />
            <NewsFeedCard
              category="REPORT"
              date="2026-12-03"
              title="组件回归记录"
              excerpt="TacticalButton / TagBadge / StatusIndicator 全组合通过。"
              :index="2"
              tone="warm"
            />
          </div>
        </section>

        <!-- 09 TimelineItem -->
        <section id="kit-timeline" class="ui-kit__section">
          <SectionHeader index="09" title="TIMELINE" subtitle="4 phases" />
          <ol class="ui-kit__timeline">
            <TimelineItem
              date="2026-12-01"
              title="设计对齐"
              description="token 与契约冻结。"
              tag="DONE"
              phase="done"
              meta="DOC/00"
            />
            <TimelineItem
              date="2026-12-02"
              title="组件移植"
              description="primitives → composites → decor。"
              tag="IN PROGRESS"
              phase="current"
              meta="PORT/01"
            />
            <TimelineItem
              date="2026-12-05"
              title="验收测试"
              description="本页面覆盖全部组合。"
              tag="PLANNED"
              phase="upcoming"
              meta="QA/02"
            />
            <TimelineItem
              date="2026-12-10"
              title="主题发布"
              description="arknights 主题合并。"
              tag="LOCKED"
              phase="locked"
              last
              meta="REL/03"
            />
          </ol>
        </section>

        <!-- 10 Overlays -->
        <section id="kit-overlay" class="ui-kit__section">
          <SectionHeader index="10" title="OVERLAYS" subtitle="modal / drawer — Esc & focus trap" />
          <PanelFrame variant="solid" padding="md" corners>
            <div class="ui-kit__cluster">
              <TacticalButton variant="primary" @click="modalOpen = true">OPEN MODAL</TacticalButton>
              <TacticalButton variant="secondary" @click="drawerOpen = true">OPEN DRAWER</TacticalButton>
            </div>
            <p class="ui-kit__note">打开后：Tab 循环锁定在弹层内，Esc 关闭，焦点归还触发按钮。</p>
          </PanelFrame>
        </section>

        <!-- 11 Decor -->
        <section id="kit-decor" class="ui-kit__section">
          <SectionHeader index="11" title="DECOR" subtitle="crosshair / corners / grid / ticks" />
          <div class="ui-kit__grid ui-kit__grid--wide">
            <PanelFrame variant="outline" padding="md" corners title="CROSSHAIR" code="DCR/01">
              <div class="ui-kit__decor-row">
                <Crosshair :size="64" label="AIM/01" />
                <Crosshair :size="48" label="AIM/02" />
              </div>
            </PanelFrame>
            <PanelFrame variant="outline" padding="md" corners title="TECH GRID" code="DCR/02">
              <TechGrid class="ui-kit__decor-block" :cell="24" fade />
            </PanelFrame>
            <PanelFrame variant="outline" padding="md" corners title="TICK RAIL" code="DCR/03">
              <div class="ui-kit__stack">
                <TickRail :count="24" :active="8" />
                <TickRail :count="16" orientation="vertical" class="ui-kit__decor-rail" />
              </div>
            </PanelFrame>
            <PanelFrame variant="outline" padding="md" title="CORNER MARKS" code="DCR/04">
              <div class="ui-kit__decor-rel">
                <CornerMarks inset="8px" />
                <span class="ui-kit__note">inset marks</span>
              </div>
            </PanelFrame>
          </div>
        </section>
      </main>
    </div>

    <!-- 弹层 -->
    <ModalDialog
      :open="modalOpen"
      title="MODAL DIALOG"
      eyebrow="UI KIT"
      code="MDL/01"
      @close="modalOpen = false"
    >
      <p class="ui-kit__note">Esc 关闭 / Tab 焦点陷阱 / 背景滚动锁定。</p>
      <template #footer>
        <TacticalButton variant="primary" @click="modalOpen = false">CONFIRM</TacticalButton>
        <TacticalButton variant="ghost" @click="modalOpen = false">CANCEL</TacticalButton>
      </template>
    </ModalDialog>

    <ArchiveDrawer
      :open="drawerOpen"
      title="ARCHIVE DRAWER"
      eyebrow="UI KIT"
      code="DRW/01"
      @close="drawerOpen = false"
    >
      <p class="ui-kit__note">侧滑抽屉：同样的 Esc / 焦点陷阱 / 滚动锁定行为。</p>
      <template #footer>
        <TacticalButton variant="secondary" @click="drawerOpen = false">CLOSE</TacticalButton>
      </template>
    </ArchiveDrawer>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useSettingsStore } from '@/store/modules/settings'

import TacticalButton from '@/ui/components/primitives/TacticalButton.vue'
import PanelFrame from '@/ui/components/primitives/PanelFrame.vue'
import TagBadge from '@/ui/components/primitives/TagBadge.vue'
import StatusIndicator from '@/ui/components/primitives/StatusIndicator.vue'
import SectionHeader from '@/ui/components/primitives/SectionHeader.vue'
import DividerRule from '@/ui/components/primitives/DividerRule.vue'
import ChapterNav from '@/ui/components/composites/ChapterNav.vue'
import MediaShowcase from '@/ui/components/composites/MediaShowcase.vue'
import ArchiveDrawer from '@/ui/components/composites/ArchiveDrawer.vue'
import ModalDialog from '@/ui/components/composites/ModalDialog.vue'
import NewsFeedCard from '@/ui/components/composites/NewsFeedCard.vue'
import TimelineItem from '@/ui/components/composites/TimelineItem.vue'
import Crosshair from '@/ui/components/decor/Crosshair.vue'
import CornerMarks from '@/ui/components/decor/CornerMarks.vue'
import TechGrid from '@/ui/components/decor/TechGrid.vue'
import TickRail from '@/ui/components/decor/TickRail.vue'

defineOptions({ name: 'UiKit' })

const settingsStore = useSettingsStore()
// 仅 arknights（罗德机能）主题渲染组件；其他主题提示切换
const isArknights = computed(() => settingsStore.platformThemeKey === 'arknights')

/* ---- TacticalButton ---- */
const buttonVariants = ['primary', 'secondary', 'ghost', 'danger', 'warm']
const buttonSizes = ['sm', 'md', 'lg']
const buttonGroups = buttonVariants.map((variant) => ({ variant }))

/* ---- TagBadge ---- */
const tagTones = ['cyan', 'warm', 'danger', 'info', 'neutral', 'success', 'locked']
const tagVariants = ['solid', 'outline', 'subtle']

/* ---- StatusIndicator ---- */
const statusStates = ['online', 'active', 'pending', 'ended', 'locked', 'danger']

/* ---- PanelFrame ---- */
const panelVariants = ['solid', 'outline', 'sunken', 'glass']

/* ---- ChapterNav ---- */
const chapterItems = [
  { id: 'kit-button', index: '01', label: 'Button' },
  { id: 'kit-tag', index: '02', label: 'Tag' },
  { id: 'kit-status', index: '03', label: 'Status' },
  { id: 'kit-panel', index: '04', label: 'Panel' },
  { id: 'kit-divider', index: '05', label: 'Divider' },
  { id: 'kit-media', index: '07', label: 'Media' },
  { id: 'kit-news', index: '08', label: 'News' },
  { id: 'kit-timeline', index: '09', label: 'Timeline' },
  { id: 'kit-overlay', index: '10', label: 'Overlays' },
  { id: 'kit-decor', index: '11', label: 'Decor' }
]
const activeChapter = ref('kit-button')
function onChapterChange(id) {
  activeChapter.value = id
  const target = document.getElementById(id)
  if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

/* ---- MediaShowcase：占位 SVG data URI，均有 alt ---- */
function makeSvgDataUri(bg, fg, text) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540"><rect width="960" height="540" fill="${bg}"/><g stroke="${fg}" stroke-width="1" opacity="0.35"><path d="M0 135h960M0 270h960M0 405h960M240 0v540M480 0v540M720 0v540"/></g><rect x="24" y="24" width="912" height="492" fill="none" stroke="${fg}" stroke-width="2"/><text x="480" y="284" fill="${fg}" font-family="monospace" font-size="64" text-anchor="middle" letter-spacing="8">${text}</text></svg>`
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
}
const mediaItems = [
  {
    id: 'media-1',
    type: 'image',
    src: makeSvgDataUri('#101418', '#33e0ff', 'SECTOR 01'),
    alt: '占位图：科技网格背景上的 SECTOR 01 字样'
  },
  {
    id: 'media-2',
    type: 'image',
    src: makeSvgDataUri('#1a1410', '#ffb648', 'SECTOR 02'),
    alt: '占位图：琥珀色边框的 SECTOR 02 占位图'
  },
  {
    id: 'media-3',
    type: 'image',
    src: makeSvgDataUri('#12101a', '#c9d2e0', 'SECTOR 03'),
    alt: '占位图：冷灰底色的 SECTOR 03 占位图'
  }
]
function onMediaChange(index) {
  // index-change 事件仅记录，验证发射
  activeChapter.value = chapterItems[Math.min(index, chapterItems.length - 1)]?.id || activeChapter.value
}

/* ---- Overlays ---- */
const modalOpen = ref(false)
const drawerOpen = ref(false)
</script>

<style scoped>
/* 页面自身只用 token / color-mix，不写死颜色 */
.ob-ui-kit {
  min-height: 100%;
  padding: var(--space-8) var(--space-6);
  background-color: var(--bg-base);
  color: var(--text-primary);
}

.ui-kit__theme-hint {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-4) var(--space-5);
  margin-block-end: var(--space-6);
  border: var(--bw-hairline) solid var(--status-warning, var(--border-strong));
  background-color: color-mix(in srgb, var(--accent-warm) 12%, transparent);
  color: var(--text-primary);
  font-size: var(--fs-sm);
  letter-spacing: var(--ls-wide);
}

.ui-kit__theme-hint-mark {
  color: var(--accent-warm, var(--text-accent));
}

.ui-kit__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: var(--space-8);
  align-items: start;
  margin-block-start: var(--space-8);
}

.ui-kit__rail {
  order: 2;
  position: sticky;
  top: var(--space-8);
}

.ui-kit__content {
  order: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-10);
}

.ui-kit__section {
  scroll-margin-block-start: var(--space-8);
}

.ui-kit__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: var(--space-5);
  margin-block-start: var(--space-5);
}

.ui-kit__grid--wide {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.ui-kit__cluster {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);
}

.ui-kit__cluster + .ui-kit__cluster {
  margin-block-start: var(--space-4);
}

.ui-kit__stack {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  margin-block-start: var(--space-5);
}

.ui-kit__timeline {
  margin: var(--space-5) 0 0;
  padding: 0;
  list-style: none;
}

.ui-kit__note {
  margin: 0;
  color: var(--text-muted);
  font-size: var(--fs-sm);
}

.ui-kit__decor-row {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.ui-kit__decor-block {
  block-size: 160px;
}

.ui-kit__decor-rail {
  block-size: 120px;
}

.ui-kit__decor-rel {
  position: relative;
  min-block-size: 96px;
  display: flex;
  align-items: center;
}

@media (max-width: 900px) {
  .ui-kit__layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .ui-kit__rail {
    order: 0;
    position: static;
  }
}
</style>
