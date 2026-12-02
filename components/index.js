/** 加载组件 */
export async function loadComponents(app) {
  const components = [
    { name: 'AppHeader', path: './components/AppHeader.vue' },
  ]

  await Promise.all(components.map(async item => {
    const component = item.preload ? await loadVueModule(item.path) : loadVue(item.path)
    app.component(item.name, component)
  }))
}