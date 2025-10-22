import axios, { type AxiosRequestHeaders } from 'axios'

export type GetAxiosInstanceOptions = {
  isLoggedIn: () => boolean
  getUserToken: () => string | void
  getSystemToken: () => string | void
  baseURL?: string
}

export const getAxiosInstance = (options: GetAxiosInstanceOptions) => {
  const instance = axios.create({ baseURL: options.baseURL || '/api' })

  // 请求拦截
  instance.interceptors.request.use(async config => {
    if (!config.headers) {
      config.headers = {} as AxiosRequestHeaders
    }
    if (options.isLoggedIn()) {
      config.headers.Authorization = `Token ${options.getUserToken()}`
      const usrToken = options.getUserToken() || ''
      if (usrToken) config.headers['X-User-Token'] = usrToken
    }
    const sysToken = options.getSystemToken() || ''
    if (sysToken) config.headers['X-System-Token'] = sysToken
    return config
  })

  // 错误消息会显示很长时间，用户可以手动关闭消息框
  const showErrorMessage = (msg: string) => {
    BIOS.$message.error(msg, { duration: 100000, closable: true })
  }

  // 响应拦截
  instance.interceptors.response.use(
    response => {
      const integral = Math.trunc(response.status / 100)
      if (integral === 2) {
        return Promise.resolve(response)
      }
      return Promise.reject(response)
    },
    async error => {
      const contentType: string | undefined = error.response.headers['content-type']
      let responseData = error.response.data
      if (contentType?.includes('application/json')) {
        // 部分文件流请求返回的异常消息可能存储在 Blob 对象中
        if (responseData instanceof Blob) {
          responseData = await responseData.text()
          responseData = JSON.parse(responseData)
        }

        const { message, detail } = responseData as {
          message: string
          detail: string | any
        }
        if (message) {
          showErrorMessage(message)
        }
        if (detail) {
          if (typeof detail === 'string') {
            showErrorMessage(detail)
          } else {
            showErrorMessage(JSON.stringify(detail))
          }
        }

        if (!message && !detail) {
          if (Array.isArray(responseData)) {
            responseData.forEach(err => showErrorMessage(err))
          } else {
            showErrorMessage(JSON.stringify(responseData))
          }
        }
      } else {
        const div = document.createElement('div')
        div.innerHTML = responseData
        const preElement = div.querySelector('pre')
        const content = preElement?.textContent
        if (content) showErrorMessage(content)
      }
      return Promise.reject(undefined)
    }
  )
  return instance
}
