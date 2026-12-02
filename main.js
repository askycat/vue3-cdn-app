const { createApp, nextTick } = Vue
const { createPinia } = Pinia

const pinia = createPinia()
pinia.use(piniaPluginPersistedstate.default)
import router from './router/index.js'
import { loadComponents } from './components/index.js'
import { loadPlugins } from './plugins/index.js'
import { loadDirectives } from './directives/index.js'
import { initLanguage } from './i18n/index.js'

try {
  const [App] = await Promise.all([
    loadVueModule('./App.vue'),
    (async () => {
      for (const url of SITE_CONFIG.cssUrls) await loadRemCss(url)
    })()
  ])
  async function revealApp() {
   // await nextTick()
    await document.fonts.ready
    // 先完成一帧布局和组件尺寸测量，下一帧再展示首屏。
    //await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    document.getElementById('app-preloader').remove()
  }
  const app = createApp(App)
  app.use(pinia)
  await loadComponents(app)
  loadPlugins(app)
  loadDirectives(app)
  // 首屏依赖的登录状态先就绪，避免异步组件挂载中途被替换。
  const appStore = useAppStore()
  //await appStore.loadAppInfo()

  initLanguage(appStore.appInfo.languages || [])

 // if (appStore.isLoggedIn) await appStore.loadUserInfo()
  app.use(router)
  await router.isReady()
  app.mount('#app')
  window.vueApp = app
  await revealApp()
} catch (error) {
  console.error('页面初始化失败', error)
  document.querySelector('.app-preloader__text').textContent = '加载失败，请刷新重试'
}