import type { ApiSetInfo } from '@bios/interfaces/apiset'
import {
  useOperationColumn,
  usePosterButton,
  useDetailButton,
  useEditButton,
  useExportButton,
  useDestroyButton,
  useRunningButton,
} from '../../data-table'

export const useOperationColumnEx = <T extends BModule>(options: { apiSet: ApiSetInfo<T>; obpm: boolean; routeKey: string; detail: boolean }) => {
  const { obpm, routeKey, apiSet, detail } = options
  const { config: configPoster } = usePosterButton<T>(true, obpm)
  const { config: configedit } = useEditButton(true, obpm, { routeKey })
  const { config: configExport } = useExportButton(true, obpm, { confirm: r => apiSet.export(r.id) })
  const { config: configDestroy } = useDestroyButton(true, obpm, { confirm: r => apiSet.destroy(r.id) })
  const { config: configRunning } = useRunningButton(true, obpm, { routeKey })

  const items = [configPoster(), configedit(), configExport(), configRunning(), configDestroy()]
  if (detail) {
    const { config: configDetail } = useDetailButton(true, obpm, { routeKey })
    items.splice(1, 0, configDetail())
  }
  return useOperationColumn({ checkable: true, items })
}
