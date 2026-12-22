import { createApp } from 'vue'
import TDesign from 'tdesign-vue-next'
import App from './App.vue'
import { router } from './router'
import { hydrateLibrary } from './store'
import { initTheme } from './theme'
import { locale } from './i18n'
import './styles.css'

initTheme()
hydrateLibrary()
document.documentElement.lang = locale.value === 'zh' ? 'zh-CN' : 'en'

const app = createApp(App)
app.use(router)
app.use(TDesign)
app.mount('#app')
