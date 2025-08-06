import { default as dataTags } from './data-tags'
import { default as modules } from './modules'
import { default as moduleContainers } from './module-containers'
import { default as charts } from './charts'
import { default as chartPreloads } from './chart-preloads'
import { default as chartComponents } from './chart-components'
import { default as chartInputAdapters } from './chart-input-adapters'

export default [...dataTags, ...modules, ...charts, ...moduleContainers, ...chartPreloads, ...chartComponents, ...chartInputAdapters]
