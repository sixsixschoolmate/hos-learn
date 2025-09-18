import type { BrMenuOption } from '@bios/ui-br'
import { IModule, IChart, IChartComponent, IChartPreload, IChartInputAdapter, IPipeline, ITask } from '@bios/ui-br/iconset1'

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

export const menuOptions = [
  // gen('summary', ISummary),
  divider,
  // gen('projects', IProject),
  // gen('modules', IModule, [gen('moduleimages', IDocker), gen('quickmodule', IModule), gen('fileformats', IFileformat)]),
  gen('MODULE', IModule, [gen('CHART_INPUT_ADAPTER', IChartInputAdapter)]),
  gen('CHART', IChart, [gen('CHART_PRELOAD', IChartPreload), gen('CHART_COMPONENT', IChartComponent)]),
  gen('PIPELINE', IPipeline),
  divider,
  gen('TASK', ITask),
  divider,
  gen('SERVER', IModule),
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
