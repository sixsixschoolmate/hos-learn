import saveAs from 'file-saver'
import type { AxiosResponse } from 'axios'

export const parseFileResponse = (
  response: AxiosResponse,
  options?: {
    saveAs?: string | boolean
  }
) => {
  let filename = /filename="(.*)"/.exec(response.headers['content-disposition'])![1]
  if (options?.saveAs) {
    if (typeof options.saveAs === 'string') {
      filename = options.saveAs
    }
    saveAs(response.data, filename)
  }
  return { data: response.data as Blob, filename }
}
