import type { BiosConfType } from '@bios/ui/default-layout'

export default {
  breadcrumb: {
    confdata: {
      summary: { label: '资源统计', urlpath: 'summary' },
      projects: { label: '我的项目', urlpath: 'projects' },
      modules: { label: '模块', urlpath: 'modules' },
      pipelines: { label: '流程', urlpath: 'pipelines' },
      tasks: { label: '任务', urlpath: 'graphs' },
      charts: { label: '可视化', urlpath: 'charts' },
      chartpreloads: { label: '可视化脚本', urlpath: 'chart-preloads' },
      chartcomponents: { label: '可视化组件', urlpath: 'chart-components' },
      vdplugins: { label: '可视化输入转换插件', urlpath: 'chart-input-adapters' },
      moduleimages: { label: '模块镜像', urlpath: 'module-containers' },
      servers: { label: '分析服务器', urlpath: 'servers' },
      files: { label: '我的文件', urlpath: 'server-volumes' },

      reports: { label: '任务报告模板', urlpath: 'reports' },
      // quickmodule: { label: '轻模块(测试)', urlpath: 'quick-modules' },
      // fileformats: { label: '文件格式(测试)', urlpath: 'fileformats' },
      // docs: { label: '平台文档(弃用)', urlpath: 'docs' },
      subtasks: { label: '子任务', urlpath: 'subtasks' },
      taskreports: { label: '任务报告', urlpath: 'task-reports' },
      links_bugs: { label: '问题反馈', urlpath: 'links/bugs' },
      links_more: { label: '其它应用', urlpath: 'links/more' },
      admin: { label: '管理员', urlpath: 'admin' },
      users: { label: '平台用户', urlpath: 'auth/users' },
      roles: { label: '全局角色', urlpath: 'auth/roles' },
      organizations: { label: '用户组织', urlpath: 'auth/organizations' },
      settings: { label: '站点设置', urlpath: 'admin/settings' },
    },
  },
  ui: {
    showOrgInfo: true,
  },
  site: {
    defaultTarget: '_self',
  },
} as BiosConfType
