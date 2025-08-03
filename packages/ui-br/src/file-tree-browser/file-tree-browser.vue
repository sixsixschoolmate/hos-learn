<script setup lang="ts">

import IDir from '~icons/octicon/file-directory-open-fill-24'
import IFile from '~icons/ph/file-bold'
import INewDir from '~icons/codicon/new-folder'
import IEdit from '~icons/akar-icons/edit'
import IDownload from '~icons/tdesign/download'
import IDel from '~icons/material-symbols/delete-outline-rounded'
import ICopy from '~icons/ep/document-copy'
import IMove from '~icons/system-uicons/move'

import { NInput, NScrollbar, NDivider, NCheckbox, NUpload, type UploadFileInfo } from 'naive-ui'
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import type { DirNode, FileNode, FileTreeNode } from './types'
import { computedRef } from '@bios/utils/vue'
import { BrTime } from '../time'

// useWsStore
//@ts-ignore
const wsStore = BIOS.useFileWebsocketStore()
//@ts-ignore
const themeStore = BIOS.useThemeStore()

const props = defineProps<{ dir?: DirNode; permissions?: Record<string, boolean> }>()
const emit = defineEmits(['enterDir', 'rename', 'delete', 'download', 'createDir', 'copy', 'move'])

const primaryColor = computed(() => themeStore.themeOverrides.common?.primaryColor)

const dirs = computedRef<DirNode[]>(() => (props.dir ? [props.dir] : [])) // 导航栏
const currentDir = computed(() => dirs.value[dirs.value.length - 1]) // 当前目录

const enterDir = (dir: DirNode) => {
  dirs.value.push(dir)
  isAllChecked.value = false
  indeterminate.value = false
  selectedNodes.value = []
  emit('enterDir', dir)
}
const changeDir = (dir: DirNode) => {
  const index = dirs.value.findIndex(v => v.path === dir.path)
  dirs.value.splice(index + 1)
  isAllChecked.value = false
  indeterminate.value = false
  selectedNodes.value = []
}

const actionType = computed(() => {
  if (selectedNodes.value.length === 0 && clickedNode.value === undefined) return 'none'
  else if (clickedNode.value) return clickedNode.value.type === 'file' ? 'singleFile' : 'singleDir'
  else if (selectedNodes.value.length === 1) return selectedNodes.value[0].type === 'file' ? 'singleFile' : 'singleDir'
  else return 'multiple'
})

const RENAME = {
  icon: IEdit,
  text: '重命名',
  disabled: props.permissions && !props.permissions.can_edit,
  handler: async () => {
    renamingNode.value = selectedNodes.value[0] || clickedNode.value
    newName.value = renamingNode.value.name
    await nextTick()
    renameInput.value?.[0].focus()
  },
}
const COPY = {
  icon: ICopy,
  text: '复制',
  disabled: props.permissions && !props.permissions.can_add,
  handler: () => {
    const nodes = clickedNode.value ? [clickedNode.value] : selectedNodes.value
    emit('copy', currentDir.value, nodes)
  },
}
const MOVE = {
  icon: IMove,
  text: '移动',
  disabled: props.permissions && !props.permissions.can_add,
  handler: () => {
    const nodes = clickedNode.value ? [clickedNode.value] : selectedNodes.value
    emit('move', currentDir.value, nodes)
  },
}
const DOWNLOAD = {
  icon: IDownload,
  text: '下载',
  disabled: props.permissions && !props.permissions.can_view,
  handler: () => download(),
}
const DELETE = {
  icon: IDel,
  text: '删除',
  disabled: props.permissions && !props.permissions.can_delete,
  handler: () => deleteFile(),
}
const actionMap = computed(() => ({
  none: [
    {
      icon: INewDir,
      text: '新建文件夹',
      disabled: props.permissions && !props.permissions.can_add,
      handler: () => createDir(),
    },
  ],
  singleFile: [RENAME, COPY, MOVE, DOWNLOAD, DELETE],
  singleDir: [RENAME, COPY, MOVE, DELETE],
  multiple: [COPY, MOVE, DELETE],
}))

const newName = ref('')
const renamingNode = ref<FileTreeNode>() // 需要重命名的节点
const renameInput = ref<InstanceType<typeof NInput>[]>()

const validateNodeName = async () => {
  const node = renamingNode.value
  if (!node) return
  if (currentDir.value!.children.filter(v => v.name === newName.value).length > 0 && newName.value !== node.name) {
    // @ts-ignore
    BIOS.$message.warning(`${node.type === 'dir' ? '文件夹' : '文件'}名称重复`)
    return
  }
  if (newName.value !== node.name) emit('rename', node, newName.value)
  newName.value = ''
  renamingNode.value = undefined
}

const createDir = async () => {
  if (!currentDir.value) return
  let index = 1
  let name = '新建文件夹'
  while (currentDir.value.children.find(v => v.name === name)) {
    name = `新建文件夹${index}`
    index++
  }
  emit('createDir', currentDir.value, name)
}

const clickedNode = ref<FileTreeNode>()
const selectedNodes = ref<FileTreeNode[]>([])
const isAllChecked = ref(false)
const indeterminate = ref(false)

const checkFile = (checked: boolean, node: FileTreeNode) => {
  clickedNode.value = undefined
  if (checked) {
    selectedNodes.value.push(node)
  } else {
    selectedNodes.value.splice(selectedNodes.value.indexOf(node), 1)
  }
  const allChecked = selectedNodes.value.length === currentDir.value.children.length
  isAllChecked.value = allChecked
  indeterminate.value = !allChecked && selectedNodes.value.length > 0
}
const checkAll = (checked: boolean) => {
  if (indeterminate.value) {
    isAllChecked.value = true
    indeterminate.value = false
    selectedNodes.value = currentDir.value.children
    return
  }
  if (checked) {
    selectedNodes.value = currentDir.value.children
  } else {
    selectedNodes.value = []
  }
}

const uploadFileList = ref<UploadFileInfo[]>([])
const uploadFile = () => {
  const relativePath = currentDir.value.path.includes(':') ? currentDir.value.path.split(':')[1] : currentDir.value.path
  uploadFileList.value.forEach(v => wsStore.startUpload(v, undefined, `${relativePath}/${v.name}`))
  uploadFileList.value = []
}
const download = () => {
  const nodes = clickedNode.value ? [clickedNode.value] : selectedNodes.value
  emit('download', nodes as FileNode[])
}
const deleteFile = () => {
  const paths = selectedNodes.value.map(node => node.path)
  if (clickedNode.value) paths.push(clickedNode.value.path)
  emit('delete', currentDir.value, paths)
}

const clickNode = (e: MouseEvent, node: FileTreeNode) => {
  e.stopPropagation()
  if (clickedNode.value === node) clickedNode.value = undefined
  else clickedNode.value = node
  selectedNodes.value = []
  isAllChecked.value = false
  indeterminate.value = false
}
const clickBlank = (e: MouseEvent) => {
  if (
    (e.target as HTMLElement).classList.contains('not-validate') ||
    (e.target as HTMLElement).parentElement?.classList.contains('not-validate') ||
    renameInput.value?.[0]?.$el.contains(e.target)
  )
    return
  validateNodeName()
}

onMounted(() => {
  document.addEventListener('click', clickBlank)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', clickBlank)
})

const clearSelectedAndClickedNodes = () => {
  selectedNodes.value = []
  clickedNode.value = undefined
  isAllChecked.value = false
  indeterminate.value = false
}

defineExpose({ clearSelectedAndClickedNodes })
</script>
<template>
  <div v-if="currentDir" class="relative">
    <div class="flex mb-4">
      <n-upload class="flex w-90px" v-model:file-list="uploadFileList" :show-file-list="false" multiple
        @update-file-list="uploadFile">
        <div class="h-34px fx-c gap-2 px-4 rounded-4px color-white"
          :style="{ cursor: permissions && !permissions.can_add ? 'not-allowed' : 'pointer', backgroundColor: `${primaryColor}` }"
          @click="e => permissions && !permissions.can_add && e.stopPropagation()">
          <i-tdesign-upload />
          上传
        </div>
      </n-upload>
      <div class="flex gap-2 px-4 rounded-4px color-white" :style="{ backgroundColor: `${primaryColor}` }">
        <div v-for="(item, index) in actionMap[actionType]" class="fx-c gap-1 not-validate"
          :style="{ cursor: item.disabled ? 'not-allowed' : 'pointer' }" :key="index"
          @click="() => !item.disabled && item.handler()">
          <n-divider v-if="index > 0" vertical />
          <component :is="item.icon" />
          {{ item.text }}
        </div>
      </div>
    </div>
    <div name="navigation" class="h-25px fx-l sx-2 mb-10px">
      <slot name="navigation"></slot>
      <template v-for="(dir, index) in dirs" :key="dir.path">
        <i-material-symbols-navigate-next v-if="index > 0" width="20" height="20" />
        <span :class="`navi-box ${currentDir?.path === dir.path ? 'navi-box-actived' : ''}`"
          @click="() => changeDir(dir)">
          {{ dir.name }}
        </span>
      </template>
    </div>

    <div class="file-container h-[calc(100%-85px)]">
      <div class="header">
        <n-checkbox class="w-40px h-10px" v-model:checked="isAllChecked" :indeterminate="indeterminate"
          @update:checked="checkAll" />
        <div class="flex-1">名称</div>
        <div class="w-100px text-center">权限</div>
        <div class="w-100px text-right">大小</div>
        <div class="w-150px text-center">创建时间</div>
        <div class="w-150px text-center">修改时间</div>
      </div>
      <div class="empty-info" v-if="currentDir.children.length === 0">文件夹为空</div>
      <div v-else style="height: calc(100% - 34px)">
        <n-scrollbar style="max-height: 100%">
          <div v-for="child in currentDir.children"
            :class="`file-item ${selectedNodes.includes(child) || clickedNode === child ? 'file-item-actived' : ''}`"
            :style="{ backgroundColor: selectedNodes.includes(child) || clickedNode === child ? primaryColor : undefined }"
            :key="child.path" @click="e => clickNode(e, child)"
            @dblclick="() => child.type === 'dir' && enterDir(child)">
            <div @click="e => e.stopPropagation()">
              <n-checkbox class="w-40px h-16px checkbox"
                :style="{ visibility: selectedNodes.includes(child) ? 'visible' : 'hidden' }"
                :checked="selectedNodes.includes(child)" @update:checked="v => checkFile(v, child)" />
            </div>
            <div class="flex-1 fx-l gap-2">
              <IDir v-if="child.type === 'dir'" color="#34bffc" />
              <IFile v-else />
              <n-input ref="renameInput" v-if="renamingNode?.path === child.path" class="flex-1" v-model:value="newName"
                size="small" autofocus round @click="e => e.stopPropagation()"
                @dblclick="(e: Event) => e.stopPropagation()" @keyup="e => e.key === 'Enter' && validateNodeName()" />
              <div v-else>{{ child.name }}</div>
            </div>
            <div class="w-100px text-center font-mono">{{ child.mod }}</div>
            <div class="w-100px text-right">{{ child.type === 'dir' ? '' : child.size }}</div>
            <div class="w-150px text-center">
              <BrTime :value="child.ctime" />
            </div>
            <div class="w-150px text-center">
              <BrTime :value="child.mtime" />
            </div>
          </div>
        </n-scrollbar>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
@import url(./index.scss);
</style>
