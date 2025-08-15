import { computed, ref } from 'vue'
import { useLocalStorage } from '@vueuse/core'
import { largeStorageRef } from '@bios/utils/vue'
//@ts-ignore
import { v4 as uuid } from 'uuid'
import { defineStore } from 'pinia'
import { keys } from 'lodash'
import { saveAs } from 'file-saver'
import { UploadFileInfo } from 'naive-ui'
import { useWebSocket } from './use-ws'
import { fileSplite } from './utils'
import { eventEmitter } from './event'
import TaskScheduler from './scheduler'
import getUserFileApi from './user-file-api'

const MB = 1024 * 1024
const CHUNK_SIZE = 1024 * 1024 * 10 // 10MB
const UPLOAD_URL = `ws/userfiles/upload/`

//@ts-ignore
const globalAxios = window.BIOS.bioflowAxios
//@ts-ignore
const useUserStore = window.BIOS.useCurrentUserStore

const userFileApi = getUserFileApi(globalAxios)

type T_1 = {
  filename: string
  saveAs: string
  progress: number
  nextIndex: number
  destServer: 'api' | 'tgrpc'
  parts: { part_number: number; etag: string }[]
  tgrpcServerId?: number
  volumeId?: number
  uploadId?: string
}

const uploadingFiles = useLocalStorage<Record<string, Record<string, T_1>>>('uploadingFiles', {})

type T_2 = {
  filename: string
  filePath: string
  fileSize: number
  progress: number
  chunks: Blob[]
  volumeId: number
  successedChunks: number[]
}

const downloadingFiles = largeStorageRef<Record<string, Record<string, T_2>>>({}, 'downloadingFiles', { watch: { immediate: true } })

export default defineStore('site-file-system-websocket', () => {
  const userStore = useUserStore()
  const userId = computed(() => userStore.user?.id)

  const uploadingInfo = ref<Record<string, { ws?: WebSocket; chunks: Blob[]; nextIndex: number; uploadId?: string }>>({})
  const stopedIds = ref<string[]>([])
  const uploadingIds = computed(() => keys(uploadingInfo.value))

  const destServerInfo = ref<{
    destServer: 'api' | 'tgrpc'
    tgrpcServerId?: number
    volumeId?: number
  }>()

  const setDestServer = (serverType?: 'api' | 'tgrpc', tgrpcServerId?: number, volumeId?: number) => {
    if (!serverType) destServerInfo.value = undefined
    else destServerInfo.value = { destServer: serverType, tgrpcServerId, volumeId }
  }

  const startUpload = async (fileInfo: UploadFileInfo, oldId?: string, saveAs?: string) => {
    if ((!oldId && !destServerInfo.value) || !userId.value) return

    if (!uploadingFiles.value[userId.value]) uploadingFiles.value[userId.value] = {}
    const id = oldId ?? uuid()
    const path = saveAs ?? uploadingFiles.value[userId.value][id].saveAs
    if (!uploadingFiles.value[userId.value][id])
      uploadingFiles.value[userId.value][id] = {
        filename: fileInfo.name,
        saveAs: path,
        progress: 0,
        nextIndex: 0,
        parts: [],
        ...destServerInfo.value!,
      }

    const uploadingFile = uploadingFiles.value[userId.value!][id]
    const { destServer, tgrpcServerId, volumeId } = uploadingFile
    const chunks = fileSplite(fileInfo.file!, volumeId ? 1 * MB : CHUNK_SIZE)
    if (!volumeId) {
      // 用户空间文件上传
      const websocket = useWebSocket(UPLOAD_URL, { autoClose: false })
      uploadingInfo.value[id] = { ws: websocket, chunks, nextIndex: 0 }
      websocket.onopen = () => {
        websocket.send(
          JSON.stringify({
            action: 'create',
            data: {
              id,
              chunked: true,
              fileSize: fileInfo.file!.size,
              chunkSize: CHUNK_SIZE,
              totalChunks: chunks.length,
              saveAs: path,
              userToken: userStore.token,
              destServer,
              tgrpcServerId,
            },
          })
        )
      }
      websocket.onmessage = (e: MessageEvent) => {
        const data = JSON.parse(e.data)
        if (data.data?.nextIndex !== undefined) {
          const nextIndex = data.data.nextIndex
          uploadingInfo.value[id].nextIndex = nextIndex

          uploadingFile.nextIndex = nextIndex
          const percent = (nextIndex / chunks.length) * 10000
          uploadingFile.progress = Math.round(percent) / 100

          if (isStoped(id)) return
          if (data.complete) {
            // websocket.send(JSON.stringify({ action: 'check' }))
            eventEmitter.emit('filews:upload-success', data.nodeInfo, destServer, tgrpcServerId)
            websocket.close()
            delete uploadingInfo.value[id]
          } else {
            websocket.send(new Blob([JSON.stringify({ fileId: id, index: nextIndex, userId: userStore.userId }), '\0', chunks[nextIndex]]))
          }
        }
      }
    } else {
      // 数据卷文件上传
      if (!uploadingFile.uploadId) {
        const rd = await userFileApi.uploadInitiate(volumeId, path, fileInfo.file!.size)
        uploadingFile.uploadId = rd.upload_id
      }
      uploadingInfo.value[id] = { chunks, nextIndex: 0, uploadId: uploadingFile.uploadId }
      const scheduler = new TaskScheduler(2)
      schedulerMap[id] = scheduler
      for (let i = 0; i < chunks.length; i++) {
        if (uploadingFile.parts[i]) continue
        const task = () => userFileApi.uploadFile(volumeId, uploadingFile.uploadId!, i, chunks[i])
        scheduler.addTask(task).then(async (res: any) => {
          uploadingFile.parts[i] = { part_number: i, etag: res.etag }
          const percent = (uploadingFile.parts.length / chunks.length) * 10000
          uploadingFile.progress = Math.round(percent) / 100
          if (uploadingFile.parts.length === chunks.length) {
            const fileNode = await userFileApi.uploadComplete(volumeId, uploadingFile.uploadId!, uploadingFile.parts)
            delete uploadingInfo.value[id]
            eventEmitter.emit('filews:upload-success', fileNode, destServer, tgrpcServerId, volumeId)
          }
        })
      }
    }
  }

  const stopUpload = (id: string) => {
    stopedIds.value.push(id)
    schedulerMap[id].pause()
  }
  const continueUpload = (id: string) => {
    const index = stopedIds.value.indexOf(id)
    if (index === -1) return
    stopedIds.value.splice(index, 1)
    if (!uploadingInfo.value[id].uploadId) {
      if (uploadingInfo.value[id].nextIndex === uploadingInfo.value[id].chunks.length) {
        uploadingInfo.value[id].ws!.send(JSON.stringify({ action: 'check' }))
      } else {
        uploadingInfo.value[id].ws!.send(
          new Blob([
            JSON.stringify({ fileId: id, index: uploadingInfo.value[id].nextIndex, userId: userStore.userId }),
            '\0',
            uploadingInfo.value[id].chunks[uploadingInfo.value[id].nextIndex],
          ])
        )
      }
    } else schedulerMap[id].resume()
  }
  const cancelUpload = (id: string) => {
    if (uploadingInfo.value[id]) {
      uploadingInfo.value[id].ws?.close()
      delete uploadingInfo.value[id]
    }
    userId.value && delete uploadingFiles.value[userId.value][id]
  }

  const isStoped = (id: string) => stopedIds.value.includes(id)

  const downloadingIds = ref<string[]>([])
  const stopedDownloadingIds = ref<string[]>([])
  const schedulerMap: Record<string, TaskScheduler> = {}

  const startDownload = (volumeId: number, filename: string, filePath: string, fileSize: number) => {
    if (!userId.value) return
    if (!downloadingFiles.value[userId.value]) downloadingFiles.value[userId.value] = {}
    const chunkSize = 1 * MB
    const chunksLength = Math.ceil(fileSize / chunkSize)
    const id = uuid()
    downloadingIds.value.push(id)
    downloadingFiles.value[userId.value][id] = {
      volumeId,
      filename,
      filePath,
      fileSize,
      chunks: new Array<Blob>(chunksLength),
      progress: 0,
      successedChunks: [],
    }
    const scheduler = new TaskScheduler(2)
    schedulerMap[id] = scheduler
    for (let i = 0; i < chunksLength; i++) {
      const task = () => userFileApi.downloadVolumeFile(volumeId, filePath, `bytes=${i * chunkSize}-${(i + 1) * chunkSize - 1}`)
      scheduler.addTask(task).then(data => {
        downloadingFiles.value[userId.value!][id].chunks[i] = data as any
        downloadingFiles.value[userId.value!][id].successedChunks.push(i)
        const tmp = Math.round((downloadingFiles.value[userId.value!][id].successedChunks.length / chunksLength) * 10000)
        downloadingFiles.value[userId.value!][id].progress = tmp / 100
        if (downloadingFiles.value[userId.value!][id].successedChunks.length === chunksLength) {
          saveAs(new Blob(downloadingFiles.value[userId.value!][id].chunks), filename)
          downloadingFiles.value[userId.value!][id].chunks = new Array<Blob>(chunksLength)
        }
      })
    }
  }
  const cancelDownload = (id: string) => {
    if (downloadingIds.value.includes(id)) {
      downloadingIds.value = downloadingIds.value.filter(item => item !== id)
    }
    userId.value && delete downloadingFiles.value[userId.value][id]
  }
  const stopDownload = (id: string) => {
    schedulerMap[id].pause()
    stopedDownloadingIds.value.push(id)
  }
  const continueDownload = (id: string) => {
    if (schedulerMap[id]) schedulerMap[id].resume()
    else {
      const chunkSize = 1 * MB
      const { volumeId, fileSize, filename, filePath } = downloadingFiles.value[userId.value!][id]
      const chunksLength = Math.ceil(fileSize / chunkSize)
      const scheduler = new TaskScheduler(2)
      schedulerMap[id] = scheduler
      for (let i = 0; i < chunksLength; i++) {
        if (downloadingFiles.value[userId.value!][id].successedChunks.includes(i)) continue
        const task = () => userFileApi.downloadVolumeFile(volumeId, filePath, `bytes=${i * chunkSize}-${(i + 1) * chunkSize - 1}`)
        scheduler.addTask(task).then(data => {
          downloadingFiles.value[userId.value!][id].chunks[i] = data as any
          downloadingFiles.value[userId.value!][id].successedChunks.push(i)
          const tmp = Math.round((downloadingFiles.value[userId.value!][id].successedChunks.length / chunksLength) * 10000)
          downloadingFiles.value[userId.value!][id].progress = tmp / 100
          if (downloadingFiles.value[userId.value!][id].successedChunks.length === chunksLength) {
            saveAs(new Blob(downloadingFiles.value[userId.value!][id].chunks), filename)
            downloadingFiles.value[userId.value!][id].chunks = new Array<Blob>(chunksLength)
          }
        })
      }
    }
    stopedDownloadingIds.value = stopedDownloadingIds.value.filter(v => v !== id)
  }

  return {
    startUpload,
    stopUpload,
    continueUpload,
    isStoped,
    cancelUpload,
    setDestServer,
    uploadingIds,
    stopedIds,
    downloadingIds,
    stopedDownloadingIds,
    startDownload,
    stopDownload,
    cancelDownload,
    continueDownload,
  }
})
