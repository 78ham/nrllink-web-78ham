import type { App } from 'vue'

// @obsidian/ui — Vue 3 移植层入口
// 样式顺序即层叠顺序：token → base → utilities → 组件局部 → 主题覆盖。
import './styles/tokens.scoped.css'
import './styles/base.scoped.css'
import './styles/utilities.css'

// primitives
import './components/primitives/TacticalButton.css'
import './components/primitives/PanelFrame.css'
import './components/primitives/TagBadge.css'
import './components/primitives/StatusIndicator.css'
import './components/primitives/SectionHeader.css'
import './components/primitives/DividerRule.css'

// composites
import './components/composites/ChapterNav.css'
import './components/composites/MediaShowcase.css'
import './components/composites/ArchiveDrawer.css'
import './components/composites/ModalDialog.css'
import './components/composites/NewsFeedCard.css'
import './components/composites/TimelineItem.css'

// decor
import './components/decor/decor.css'

// 项目语义 token 覆盖（必须最后加载）
import '../styles/theme.css'

import TacticalButton from './components/primitives/TacticalButton.vue'
import PanelFrame from './components/primitives/PanelFrame.vue'
import TagBadge from './components/primitives/TagBadge.vue'
import StatusIndicator from './components/primitives/StatusIndicator.vue'
import SectionHeader from './components/primitives/SectionHeader.vue'
import DividerRule from './components/primitives/DividerRule.vue'

import ChapterNav from './components/composites/ChapterNav.vue'
import MediaShowcase from './components/composites/MediaShowcase.vue'
import ArchiveDrawer from './components/composites/ArchiveDrawer.vue'
import ModalDialog from './components/composites/ModalDialog.vue'
import NewsFeedCard from './components/composites/NewsFeedCard.vue'
import TimelineItem from './components/composites/TimelineItem.vue'

import Crosshair from './components/decor/Crosshair.vue'
import CornerMarks from './components/decor/CornerMarks.vue'
import TechGrid from './components/decor/TechGrid.vue'
import TickRail from './components/decor/TickRail.vue'

export {
  TacticalButton,
  PanelFrame,
  TagBadge,
  StatusIndicator,
  SectionHeader,
  DividerRule,
  ChapterNav,
  MediaShowcase,
  ArchiveDrawer,
  ModalDialog,
  NewsFeedCard,
  TimelineItem,
  Crosshair,
  CornerMarks,
  TechGrid,
  TickRail
}

const components = {
  TacticalButton,
  PanelFrame,
  TagBadge,
  StatusIndicator,
  SectionHeader,
  DividerRule,
  ChapterNav,
  MediaShowcase,
  ArchiveDrawer,
  ModalDialog,
  NewsFeedCard,
  TimelineItem,
  Crosshair,
  CornerMarks,
  TechGrid,
  TickRail
}

export default {
  install(app: App) {
    Object.entries(components).forEach(([name, component]) => {
      app.component(name, component)
    })
  }
}
