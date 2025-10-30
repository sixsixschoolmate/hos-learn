<script setup lang="ts">
import { NTree, type TreeOption } from 'naive-ui'
import { NDropdown, type DropdownOption } from 'naive-ui'
import type { FileNode } from './typing'
import { getNodeIconEmoji, NODE_DROPDOWN_OPTIONS } from './utils'
import FileNodeSuffix from './FileNodeSuffix.vue'

type BrTreeOption = TreeOption & { fnode?: FileNode }
type BrTreeOptions = BrTreeOption[]

interface Props {
  onLoad: (relpath: string) => Promise<FileNode>
  onDownload?: (relpath: string) => Promise<void>
}
const props = defineProps<Props>()

const loadAsync = async (relpath: string) => {
  const fnode = await props.onLoad(relpath)
  const tree: BrTreeOption = {
    key: fnode.relpath,
    label: fnode.name,
    isLeaf: fnode.ftype !== 'S_IFDIR',
    fnode,
  }
  if (fnode.children) {
    tree.children = fnode.children
      .map<BrTreeOption>(d => ({
        fnode: d,
        key: d.relpath,
        label: d.name,
        isLeaf: d.ftype !== 'S_IFDIR',
        prefix: () => getNodeIconEmoji(d),
        suffix: () => h(FileNodeSuffix, { fnode: d }),
      }))
      .sort((a, b) => {
        // 目录优先
        if (a.isLeaf !== b.isLeaf) {
          return a.isLeaf ? 1 : -1
        }
        return a.label!.localeCompare(b.label!)
      })
  }
  return tree
}

const expandedKeysRef = ref<string[]>([])
const cascade = ref(false)

const treeData = ref<BrTreeOptions>()
loadAsync('').then(res => {
  treeData.value = res.children
})

const handleLoad = async (target: BrTreeOption) => {
  const resp = await loadAsync(target.fnode!.relpath)
  target.children = resp.children
  target.fnode!.children = resp.fnode!.children
}

const dropdownShownRef = ref(false)
const dropdownFileNodeRef = ref<FileNode>()
const dropdownOptionsRef = ref<DropdownOption[]>([])
const dropdownXRef = ref(0)
const dropdownYRef = ref(0)
const nodeProps = (payload: { option: BrTreeOption }) => {
  const onClick = () => {
    console.log('clicked node:', payload.option)
  }
  const onContextmenu = (e: MouseEvent) => {
    dropdownFileNodeRef.value = payload.option.fnode!
    dropdownOptionsRef.value = NODE_DROPDOWN_OPTIONS[payload.option.fnode!.ftype]
    dropdownShownRef.value = true
    dropdownXRef.value = e.clientX
    dropdownYRef.value = e.clientY
    e.preventDefault()
  }
  return { onClick, onContextmenu }
}
const onNodeDropdownSelect = (key: string) => {
  dropdownShownRef.value = false
  const fnode = dropdownFileNodeRef.value!
  if (key === 'DOWNLOAD_FILE') {
    if (props.onDownload) props.onDownload(fnode.relpath)
  }
}
</script>

<template>
  <div v-if="treeData">
    <n-tree
      block-line
      :data="treeData"
      :on-load="handleLoad"
      expand-on-click
      v-model:expanded-keys="expandedKeysRef"
      :cascade="cascade"
      :node-props="nodeProps"
    />
    <n-dropdown
      trigger="manual"
      placement="bottom-start"
      :show="dropdownShownRef"
      :options="dropdownOptionsRef"
      :x="dropdownXRef"
      :y="dropdownYRef"
      @select="onNodeDropdownSelect"
      @clickoutside="dropdownShownRef = false"
    />
  </div>
</template>
