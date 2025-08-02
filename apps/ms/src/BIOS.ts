import type { BiosConfType } from '@bios/ui/default-layout'

const data = {
  breadcrumb: {
    confdata: {
      MODULE: { label: '模块', key: 'modules', skey: 'module', ckey: 'modules' },
      MODULE_CONTAINER: { label: '模块镜像', key: 'module-containers', skey: 'module-container', ckey: 'module-containers' },
      CHART: { label: '可视化', key: 'charts', skey: 'chart', ckey: 'charts' },
      CHART_PRELOAD: { label: '可视化脚本', key: 'chart-preloads', skey: 'chart-preload', ckey: 'chart-preloads' },
      CHART_COMPONENT: { label: '可视化组件', key: 'chart-components', skey: 'chart-component', ckey: 'chart-components' },
      // summary: { label: '资源统计', key: 'summary' },
      // projects: { label: '我的项目', key: 'projects' },
      // modules: { label: '模块', key: 'modules' },
      // pipelines: { label: '流程', key: 'pipelines' },
      // graphs: { label: '任务', key: 'graphs' },
      // charts: { label: '可视化', key: 'charts' },
      // chartPreloads: { label: '可视化脚本', key: 'chart-preloads' },
      // chartComponents: { label: '可视化组件', key: 'chart-components' },
      // chartInputAdapters: { label: '可视化输入转换插件', key: 'chart-input-adapters' },
      // moduleContainers: { label: '模块镜像', key: 'module-containers' },
      // servers: { label: '分析服务器', key: 'servers' },
      // serverVolumes: { label: '我的文件', key: 'server-volumes' },
      // reports: { label: '任务报告模板', key: 'reports' },
      // // quickmodule: { label: '轻模块(测试)', key: 'quick-modules' },
      // // fileformats: { label: '文件格式(测试)', key: 'fileformats' },
      // // docs: { label: '平台文档(弃用)', key: 'docs' },
      // subtasks: { label: '子任务', key: 'subtasks' },
      // taskReports: { label: '任务报告', key: 'task-reports' },
      // linkBugs: { label: '问题反馈', key: 'links/bugs' },
      // linkMore: { label: '其它应用', key: 'links/more' },
      // admin: { label: '管理员', key: 'admin' },
      // authUsers: { label: '平台用户', key: 'auth/users' },
      // authRoles: { label: '全局角色', key: 'auth/roles' },
      // authOrganizations: { label: '用户组织', key: 'auth/organizations' },
      // adminSettings: { label: '站点设置', key: 'admin/settings' },
    },
  },
  ui: {
    showOrgInfo: true,
  },
  site: {
    defaultTarget: '_self',
  },
}

declare global {
  type BreadCrumbKey = keyof typeof data.breadcrumb.confdata
  type BreadCrumbData = {
    label: string
    /** 单数形式，一般用于缓存键 */
    skey: string
    /** 复数形式，一般用于路由键 */
    ckey: string
  }
}

export default data as BiosConfType
