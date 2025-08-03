import type { ChartBrowserOptions } from './types'

export const getBrowserOptions = (data?: Partial<ChartBrowserOptions>) => {
  return Object.assign(
    // global defaults
    {
      scene: 'DEFAULT',
      toolboxPosition: 'outer',
      toolboxOuterOffset: 50,
    } as ChartBrowserOptions,
    data ?? {}
  ) as Required<ChartBrowserOptions>
}
