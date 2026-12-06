import { createApp } from 'vue'
import 'normalize.css/normalize.css' // a modern alternative to CSS resets
import 'element-plus/dist/index.css'

import 'virtual:svg-icons-register'
import './styles/element-variables.scss'
import '@/styles/ba-tokens.css'
import '@/styles/ba-element.scoped.css'
import {
  CaretBottom,
  Clock,
  Close,
  Delete,
  Document,
  Download,
  Edit,
  Search,
  Setting,
  Share,
  Upload
} from '@element-plus/icons-vue'

// unplugin-vue-components does not resolve @element-plus/icons-vue,
// so the icons used in templates are registered globally here.
const globalIcons = {
  CaretBottom,
  Clock,
  Close,
  Delete,
  Document,
  Download,
  Edit,
  Search,
  Setting,
  Share,
  Upload
}

import '@/styles/index.scss'
import '@/styles/ba-overrides.css'
import '@/fonts/manrope.css' // local Manrope font
// global css

import App from './App.vue'
import router from './router'
import { setupStore, pinia } from './store'
import { useSettingsStore } from '@/store/modules/settings'

import i18n from './lang' // internationalization
import ObsidianUI from '@/ui' // @obsidian/ui Vue port
import { setupIcons } from './icons' // icon
import './permission' // permission control
import { setupErrorLog } from './utils/error-log' // error log
import { setElementPlusTheme, setPlatformTheme } from './utils/theme'
import { initPerfMonitoring } from './utils/perf'

import * as filters from './filters' // global filters

initPerfMonitoring()

const app = createApp(App)

Object.entries(globalIcons).forEach(([name, component]) => {
  app.component(name, component)
})

setupStore(app)
setupIcons(app)
app.use(router)
app.use(i18n)
app.use(ObsidianUI)
setupErrorLog(app)

const settingsStore = useSettingsStore(pinia)
setElementPlusTheme(settingsStore.theme)
setPlatformTheme(settingsStore.platformThemeKey)

// register global utility filters (Vue3 removes template filters, use $filters)
app.config.globalProperties.$filters = filters

app.mount('#app')
