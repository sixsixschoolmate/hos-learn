import type { AxiosInstance } from 'axios'
import { DirNode, FileNode, FileTreeNode } from './types'

const BASE_URL = 'userfiles/fs/'

export default (axios: AxiosInstance) => ({
  async getUserFiles(path: (string | { source: string; depth: number })[]) {
    const rd = await axios.post(BASE_URL, { targets: path, action: 'list' })
    const data = rd.data as { success: boolean; data: FileTreeNode }[]
    data.map(v => {
      if (!v.data) return
      if (v.success && v.data.type === 'dir') {
        v.data.children.map(c => c.type === 'dir' && c.children === undefined && (c.children = []))
      }
    })
    return rd.data as { success: boolean; data: FileTreeNode }[]
  },
  async renameUserFiles(targets: { source: string; dest: string }[]) {
    await axios.post(BASE_URL, { targets, action: 'rename' })
  },
  async createUserFSDir(targets: { type: 'dir' | 'file'; source: string }[]) {
    const rd = await axios.post(BASE_URL, { targets, action: 'create' })
    return rd.data as { success: boolean; message?: string; data: DirNode }[]
  },
  async deleteUserFiles(targets: string[]) {
    const rd = await axios.post(BASE_URL, { targets, action: 'delete' })
    return rd.data as { success: boolean }[]
  },
  async moveUserFiles(targets: { source: string; dest: string }[]) {
    const rd = await axios.post(BASE_URL, { targets, action: 'move' })
    return rd.data as { success: boolean; message?: string; data: FileTreeNode }[]
  },
  async copyUserFiles(targets: { source: string; dest: string }[]) {
    const rd = await axios.post(BASE_URL, { targets, action: 'copy' })
    return rd.data as { success: boolean; message?: string; data: FileTreeNode }[]
  },
  async mountVolume(server: number, volume: number) {
    await axios.post(`/servers/${server}/volumes/${volume}/`, {}, { params: { action: 'set_used' } })
  },
  async unmountVolume(server: number, volume: number) {
    await axios.post(`/servers/${server}/volumes/${volume}/`, {}, { params: { action: 'cancel_used' } })
  },
  async downloadVolumeFile(volume: number, path: string, range?: string) {
    const rd = await axios.get(`/volumes/${volume}/download/?relpath=${path}`, { headers: { Range: range }, responseType: 'blob' })
    return rd.data as Blob
  },
  async uploadInitiate(volumeId: number, relativePath: string, totalSize: number) {
    const rd = await axios.post(`/volumes/${volumeId}/upload/initiate/`, { relpath: relativePath, total_size: totalSize })
    return rd.data as {
      filename: string
      relpath: string
      abspath: string
      total_size: number
      status: string
      upload_id: string
      uploaded_size: number
    }
  },
  async uploadFile(volumeId: number, uploadId: string, index: number, chunk: Blob) {
    const rd = await axios.put(`/volumes/${volumeId}/upload/${uploadId}/${index}/`, chunk, {
      headers: { 'Content-Type': 'application/octet-stream' },
    })
    return rd.data as { part_number: number; etag: string }
  },
  async uploadComplete(volumeId: number, uploadId: string, parts: { part_number: number; etag: string }[]) {
    const rd = await axios.post(`/volumes/${volumeId}/upload/${uploadId}/complete/`, { parts })
    return rd.data as FileNode
  },
})
