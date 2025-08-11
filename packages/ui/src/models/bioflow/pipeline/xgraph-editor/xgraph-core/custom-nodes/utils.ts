import { uuidv4 as uuid } from '@bios/utils/exjs'

export const VIRTUAL_IN_PORT: XPortMetadata = {
  id: uuid(),
  group: 'input',
  attrs: {
    circle: { magnet: false, fill: 'transparent', stroke: 'transparent' },
  },
  data: {},
}

export const VIRTUAL_OUT_PORT: XPortMetadata = {
  id: uuid(),
  group: 'output',
  attrs: { circle: { magnet: false, fill: 'transparent', stroke: 'transparent' } },
  data: {},
}

export const createXPort = (id: string, group: 'input' | 'output', data: XPortMetadata['data']): XPortMetadata => ({
  id,
  group,
  attrs: { text: { text: id } },
  position: {},
  data,
})
