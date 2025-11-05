import { getRestApiSet, type AxiosInstance } from '../utils'

export default (axios: AxiosInstance) => {
  const apiSet = getRestApiSet<BReportTemplate>(axios, 'report-templates')
  return {
    ...apiSet,
    /** 返回基于 demodata 的安全预览 HTML */
    preview: async (pk: number) => {
      const url = apiSet.getExtraUrl('preview', pk)
      const res = await axios.post(url)
      return res.data as { html: string }
    },
    /** 语法与结构校验 renderer */
    validateRenderer: async (pk: number, data: { renderer: string }) => {
      const url = apiSet.getExtraUrl('validate_renderer', pk)
      const res = await axios.post(url, data)
      return res.data as { ok: boolean; error?: string }
    },
    /** 根据成功任务生成报告 (参数: task_id) */
    generate: async (pk: number, data: { task_id: number }) => {
      const url = apiSet.getExtraUrl('generate', pk)
      const res = await axios.post(url, data)
      return res.data as BTaskReport & { error?: string }
    },
    /** 复制当前模板 */
    duplicate: async (pk: number) => {
      const url = apiSet.getExtraUrl('duplicate', pk)
      const res = await axios.post(url)
      return res.data as BReportTemplate
    },
    /** 返回 demo_data 渲染后的 HTML (与 preview 类似可用于前端快速查看) */
    getDemoHtml: async (pk: number) => {
      const url = apiSet.getExtraUrl('demo_html', pk)
      const res = await axios.get(url)
      return res.data as { html: string }
    },
  }
}
