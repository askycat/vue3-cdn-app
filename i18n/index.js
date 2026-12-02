const STORAGE_KEY = 'lang'
const DEFAULT_LOCALE = 'zh-CN'

const response = await fetch('./i18n/lang.20260805230635.json', { cache: 'force-cache' })
const resource = await response.json()

const i18n = VueI18n.createI18n({
  legacy: false,
  locale: localStorage.getItem(STORAGE_KEY) || DEFAULT_LOCALE,
  fallbackLocale: DEFAULT_LOCALE,
  messages: resource.messages || {}
})

Vue.watch(i18n.global.locale, code => {
  localStorage.setItem(STORAGE_KEY, code)
})

export function initLanguage(languages) {
  if (!languages || !languages.length) return
  const primary = languages.find(item => item.isDefault)
  const savedCode = localStorage.getItem(STORAGE_KEY)
  const language = languages.find(item => item.code === savedCode) || primary

  i18n.global.fallbackLocale.value = primary.code
  i18n.global.locale.value = language.code
}

export default i18n
