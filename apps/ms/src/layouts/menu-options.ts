import ISummary from '~icons/lets-icons/stat'
import IModule from '~icons/bx/unite'
import IPipeline from '~icons/ph/tree-structure-thin'
import ITask from '~icons/arcticons/carreport'
// import IFileformat from '~icons/material-symbols/drive-file-rename-outline-outline-sharp'
// import IHelpDoc from '~icons/mdi/cast-tutorial'
import IChart from '~icons/material-symbols/pie-chart'
import IChartcomponent from '~icons/fluent-mdl2/web-components'
import IChartpreload from '~icons/akar-icons/javascript-fill'
import IMore from '~icons/mingcute/more-1-line'
import IVdplugin from '~icons/octicon/workflow-24'
import MdiCloudOutline from '~icons/mdi/cloud-outline'
// import IBug from '~icons/ph/bug-thin'
import IReport from '~icons/carbon/report'
import IDocker from '~icons/fa6-brands/docker'
import IProject from '~icons/arcticons/projectm'
import type { BrMenuOption } from '@bios/ui/br'

const confdata = window.biosConf.breadcrumb.confdata as Record<string, { label: string; urlpath: string }>
const divider = { type: 'divider', attrs: { style: { 'background-color': '#d9d2d2' } } }

type MenuItem = {
  key: string
  icon: any
  label: string
  goto: string
  children?: MenuItem[]
}

const gen = (key: string, icon: any, children?: MenuItem[]): MenuItem => {
  return {
    key,
    icon,
    label: confdata[key].label,
    goto: `/${confdata[key].urlpath}`,
    children,
  }
}

export const dataMenuOptions = [
  gen('summary', ISummary),
  divider,
  gen('projects', IProject),
  // gen('modules', IModule, [gen('moduleimages', IDocker), gen('quickmodule', IModule), gen('fileformats', IFileformat)]),
  gen('modules', IModule, [gen('moduleimages', IDocker)]),
  gen('pipelines', IPipeline),
  gen('charts', IChart, [gen('chartpreloads', IChartpreload), gen('chartcomponents', IChartcomponent), gen('vdplugins', IVdplugin)]),
  divider,
  gen('tasks', ITask, [gen('reports', IReport)]),
  divider,
  gen('files', MdiCloudOutline),
  divider,
  {
    key: 'else',
    icon: IMore,
    label: '其他',
    // children: [gen('docs', IDocker), gen('links_more', IMore)],
    children: [gen('links_more', IMore)],
  },
] as BrMenuOption[]
