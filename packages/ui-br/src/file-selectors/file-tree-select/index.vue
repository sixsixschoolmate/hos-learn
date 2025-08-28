<script setup lang="ts">
// 文件树选择器（对 NTreeSelect 组件的封装）
import type { TreeSelectOption } from 'naive-ui'
import type { BrFileTreeSelectProps } from './typing'

type VT = string | string[] | null | undefined
interface TreeNodeOption extends TreeSelectOption { data: BVolumeTreeNode; key: string }
interface Props extends BrFileTreeSelectProps { value: VT }

const props = defineProps<Props>()
const emit = defineEmits<{ (e: "update:value", v: VT): void }>()

const checkedPaths = ref(cloneDeep(props.value))
// watch(
//   () => props.value,
//   () => { checkedPaths.value = cloneDeep(props.value) },
//   { deep: true }
// )
watch(checkedPaths, v => emit('update:value', v), { deep: true })

const treeOptions = ref<TreeSelectOption[]>(props.rootNodes.map(node => ({
  label: node.name, key: node.path, isLeaf: node.type === 'file', data: node
})))

// 如何渲染文件树节点显示的标签？
const expandKeys = ref<string[]>([])
const renderLabel = (payload: { option: TreeSelectOption }) => {
  const { data, key, label } = payload.option as TreeNodeOption
  // 点击目录节点时，在折叠和展开之间切换
  const onClick = () => {
    if (data.type === 'file') return
    const index = expandKeys.value.findIndex(v => v === key)
    if (index > -1) expandKeys.value.splice(index, 1)
    else expandKeys.value.push(key)
  }
  return h('div', { style: { cursor: 'pointer' }, onClick }, label)
}

// 子文件树加载事件
const onLoad = async (option: TreeSelectOption) => {
  const vdnode = option.data as BVolumeDirNode
  // const prefix = dirnode.path.includes(':') ? dirnode.path.split(':')[0] : ""
  try {
    await props.getSubTree(vdnode)
    const children = vdnode.children.map(data => ({
      data,
      label: data.name,
      key: data.path,
      isLeaf: data.type === 'file',
    }))
    if (props.checkedType === 'dir') {
      option.children = children.filter(v => (v.data as BVolumeDirNode).type === 'dir')
    } else {
      option.children = children
      option.disabled = option.children.length === 0
    }
    // 空目录被视为叶子节点
    option.isLeaf = option.children.length === 0
  } catch (e) {
    option.disabled = true
    option.children = []
    expandKeys.value = expandKeys.value.filter(v => v !== option.key)
  }
}
</script>

<template>
  <n-tree-select v-model:value="checkedPaths" v-model:expanded-keys="expandKeys" :options="treeOptions"
    :multiple="multiple" :checkable="multiple" remote clearable show-path check-strategy="child" placeholder="选择文件路径"
    :render-label="renderLabel" @load="onLoad" />
</template>
