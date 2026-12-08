window.useAppStore = Pinia.defineStore('app', {
  state: () => ({
    token: '',
    tokenExpiresAt: 0, // Token 过期时间戳
    appInfo: {}, 
    userInfo: null, // 用户信息
    permissions: [], // 拥有的权限列表，例如：['user-add', 'user-edit']
    menus: [],                 // 路由与 KeepAlive 组件名称映射
  }),
    persist: { pick: ['token', 'tokenExpiresAt','userInfo'] },

  getters: {
    isLoggedIn: (state) => !!state.token,
    // 检查是否拥有某项权限
    hasPermission: (state) => (permission) => {
      return state.permissions.includes(permission)
    },
    getRoutes(state) {
      const routes = []

      function addRoutes(nodes) {
        for (const node of nodes) {
          if (node.type === 1) {
            routes.push({
              path: node.path,
              name: `permission-${node.id}`,
              component: node.component,
              meta: {
                title: node.name,
                auth: true,
                layout: 'admin',
                keepAliveName: node.component.split('/').pop().replace(/\.vue$/i, '')
              }
            })
          }

          addRoutes(node.children)
        }
      }

      addRoutes(state.menus)
      return routes
    }
   },

  actions: {
    // 设置 Token
    setToken(token, expiresInHours = 12) {
      this.token = token
      this.tokenExpiresAt = token ? Date.now() + Number(expiresInHours) * 60 * 60 * 1000 : 0
    },
    // 设置用户信息
    setUserInfo(userInfo) {
       this.userInfo = userInfo
    },
    // 设置权限列表
    setPermissions(permissions) {
      this.permissions = permissions
    },
    // 获取用户端公共配置，路由继续由前端定义。
    loadAppInfo() {
      return
      return window.http.getAsync('/App/AppInfo', {}, { autoHandleError:false }).then(result => {
        if (result.code !== 0) throw new Error(result.msg)

        document.title = result.data.site.title
        const favicon = document.querySelector('link[rel="icon"]')
        if (favicon) {
          favicon.href = result.data.site.favicon || './favicon.ico'
          favicon.removeAttribute('type')
        }

        this.appInfo = result.data
        this.permissions = []

        const getMenus = nodes => {
          const menus = []

          for (const node of nodes) {
            if (node.type === 2) {
              this.permissions.push(node.code)
              continue
            }

            if (node.path !== '/dashboard') {
              menus.push({ ...node, children: getMenus(node.children) })
            }
          }

          return menus
        }

        this.menus = getMenus(data.menus)
        window.registerPermissionRoutes(this.getRoutes)
      })
    },
    loadUserInfo() {
      if (!this.token) return Promise.resolve()
      return window.http.getAsync('/Auth/Me', {}, { autoHandleError:false }).then(result => {
        if (result.code !== 0) throw new Error(result.msg)
        this.setUserInfo(result.data)
        return result.data
      })
    },
    // 清除登录状态
    logout() {
      this.token = ''
      this.tokenExpiresAt = 0
      this.appInfo = {}
      this.userInfo = null
      this.permissions = []
      window.resetPermissionRoutes?.()
    }
  }
})
