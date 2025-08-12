<script setup lang="ts">
import { BrTooltip } from '@bios/ui-br'
import { createXPort, VIRTUAL_OUT_PORT } from './utils'

// 此组件没有访问 xnode.data
const xnode = (inject('getNode') as () => XNode)()

const isExpanded = ref(false)
const feedList = ref<string[]>(xnode.ports.items.map(v => v.id!).filter(v => v !== VIRTUAL_OUT_PORT.id))
const newFeed = ref('')
const editingIndex = ref(-1)
const editingFeed = ref('')

const toggleExpand = () => (isExpanded.value = !isExpanded.value)

const cancelExpand = () => {
  newFeed.value = ''
  toggleExpand()
}
const addFeed = async () => {
  const feed = newFeed.value.trim()
  if (feed && !feedList.value.includes(feed)) {
    feedList.value.push(feed)
    await resize()
    newFeed.value = ''
    xnode.addPort(createXPort(feed, 'output', {}))
  }
}
const deleteFeed = async (index: number) => {
  const deleted = feedList.value.splice(index, 1)
  await resize()
  xnode.removePort(deleted[0])
}

const editFeed = (index: number) => {
  editingIndex.value = index
  editingFeed.value = feedList.value[index]
}

const updateFeed = async () => {
  const oldFeed = feedList.value[editingIndex.value]
  if (oldFeed === editingFeed.value) {
    editingIndex.value = -1
    return
  }
  if (feedList.value.includes(editingFeed.value)) {
    BIOS.$message.warning('Feed 不能重复')
    return
  }
  feedList.value[editingIndex.value] = editingFeed.value
  await resize()
  xnode.removePort(oldFeed)
  xnode.addPort(createXPort(editingFeed.value, 'output', {}))
  editingIndex.value = -1
}

const mainArea = ref<HTMLElement>()
const feedBox = ref<HTMLElement>()
const resize = async () => {
  await nextTick()
  // 防止节点无法缩小
  xnode.resize(10, 10)
  await nextTick()
  const minW = mainArea.value!.offsetWidth
  const minH = mainArea.value!.offsetHeight
  xnode.resize(minW + 10, Math.max(minH + 10, 30))
  feedBox.value!.style.left = `${minW + 10}px`
}
onMounted(resize)
</script>

<template>
  <div class="start-node fx-c bg-gray-200">
    <div ref="mainArea" class="flex-shrink-0 flex-grow">
      <div class="fx-b gap-1">
        <span>开始</span>
        <BrTooltip content="文件组管理">
          <i-lets-icons-expand-right v-show="!isExpanded" class="op-icon" @click="toggleExpand" />
        </BrTooltip>
        <BrTooltip content="收起">
          <i-lets-icons-expand-left v-show="isExpanded" class="op-icon" @click="cancelExpand" />
        </BrTooltip>
      </div>
      <!-- 仅用作端口 label 的占位 -->
      <n-divider class="my-1!" />
      <div class="flex flex-col content-center text-transparent">
        <div class="fx-r px-12px" v-for="(port, index) in feedList" :key="index">
          <div>{{ port }}</div>
        </div>
      </div>
      <div ref="feedBox" v-show="isExpanded"
        class="w-200px absolute left-120px top-0 bg-white fy-l gap-1 p-1 cursor-default"
        :style="{ border: '1px solid #85A5FF', borderRadius: '5px' }">
        <div class="fx-b gap-1">
          <n-input class="flex-1" v-model:value="newFeed" size="small" placeholder="输入文件组名称" />
          <BrTooltip content="新增文件组">
            <i-carbon-add-filled class="op-icon" @click="addFeed" />
          </BrTooltip>
          <BrTooltip content="收起">
            <i-lets-icons-expand-left class="op-icon" @click="cancelExpand" />
          </BrTooltip>
        </div>
        <div class="w-full h-34px fx-b gap-1" v-for="(feed, index) in feedList" :key="feed">
          <span v-show="editingIndex !== index" class="flex-1">{{ feed }}</span>
          <n-input v-show="editingIndex === index" class="flex-1" v-model:value="editingFeed" />
          <BrTooltip content="修改此文件组名称">
            <i-akar-icons-edit v-show="editingIndex !== index" class="op-icon" @click="editFeed(index)" />
          </BrTooltip>
          <BrTooltip content="确认修改">
            <i-mdi-success v-show="editingIndex === index" class="op-icon" @click="updateFeed()" />
          </BrTooltip>
          <BrTooltip content="删除此文件组">
            <i-material-symbols-delete-outline-rounded class="op-icon" @click="deleteFeed(index)" />
          </BrTooltip>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.start-node {
  box-sizing: border-box;
  min-width: 120px;
  position: relative;
  padding: 5px;
  border-radius: 5px;
  border: 1px solid #85a5ff;
}

.op-icon {
  width: 1.25rem;
  height: 1.25rem;
  cursor: pointer;
}
</style>
