export type { BrFileTreeSelectProps } from '@bios/ui-br'

export type FileRow = {
  [key: string]: string
  Repeat: string
  Feed: string
  FilePath: string
}

export type FeedInfo = {
  name: string
  type: 'repeat' | 'merge'
}

export type FileRowGroup = {
  repeat: string
  data: {
    feed: string
    rows: FileRow[]
  }[]
}
