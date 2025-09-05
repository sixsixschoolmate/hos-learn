import IModule from '~icons/bx/unite'
import IChart from '~icons/material-symbols/pie-chart'
import IChartpreload from '~icons/akar-icons/javascript-fill'
import IChartcomponent from '~icons/fluent-mdl2/web-components'
import IChartInputAdapter from '~icons/octicon/workflow-24'
import IPipeline from '~icons/ph/tree-structure-thin'
import IGraph from '~icons/ph/graph-thin'
// import ISubtask from '~icons/material-symbols-light/add-task'
// import ISummary from '~icons/lets-icons/stat'
// import IFileformat from '~icons/material-symbols/drive-file-rename-outline-outline-sharp'
// import IHelpDoc from '~icons/mdi/cast-tutorial'
// import IMore from '~icons/mingcute/more-1-line'
// import MdiCloudOutline from '~icons/mdi/cloud-outline'
// import IBug from '~icons/ph/bug-thin'
// import IReport from '~icons/carbon/report'
// import IDocker from '~icons/fa6-brands/docker'
// import IProject from '~icons/arcticons/projectm'
import type { BrMenuOption } from '@bios/ui-br'

const confdata = BIOS.breadcrumb.confdata as Record<string, BreadCrumbData>
const divider = { type: 'divider', attrs: { style: { 'background-color': '#d9d2d2' } } }

type MenuItem = {
  key: BreadCrumbKey
  icon: any
  label: string
  goto: string
  children?: MenuItem[]
}

const gen = (key: BreadCrumbKey, icon: any, children?: MenuItem[]): MenuItem => {
  return {
    key,
    icon,
    label: confdata[key].label,
    goto: `/${confdata[key].ckey}`,
    children,
  }
}

export const dataMenuOptions = [
  // gen('summary', ISummary),
  divider,
  // gen('projects', IProject),
  // gen('modules', IModule, [gen('moduleimages', IDocker), gen('quickmodule', IModule), gen('fileformats', IFileformat)]),
  gen('MODULE', IModule, [gen('CHART_INPUT_ADAPTER', IChartInputAdapter)]),
  gen('CHART', IChart, [gen('CHART_PRELOAD', IChartpreload), gen('CHART_COMPONENT', IChartcomponent)]),
  gen('PIPELINE', IPipeline),
  divider,
  gen('GRAPH', IGraph),
  // divider,
  // gen('serverVolumes', MdiCloudOutline),
  // divider,
  // {
  //   key: 'else',
  //   icon: IMore,
  //   label: '其他',
  //   // children: [gen('docs', IDocker), gen('links_more', IMore)],
  //   children: [gen('linkMore', IMore)],
  // },
] as BrMenuOption[]
