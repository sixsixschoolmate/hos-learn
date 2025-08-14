<script setup lang="ts">
import DraggablePortList from './draggable-port-list.vue'
const { node } = defineProps<{ node: X6Node }>()


const inItems = ref(node.ports.items.filter(d => d.group === 'input').map(d => ({ id: d.id!, name: d.id! })))
const outItems = ref(node.ports.items.filter(d => d.group === 'output').map(d => ({ id: d.id!, name: d.id! })))

const validate = () => {
  const paramQd = Object.fromEntries(inItems.value.map((v, i) => [v.name, i]))
  const outputQd = Object.fromEntries(outItems.value.map((v, i) => [v.name, i]))
  const inPorts = node.ports.items.filter(d => d.group === 'input').sort((x, y) => paramQd[x.id!] - paramQd[y.id!])
  const outPorts = node.ports.items.filter(d => d.group === 'output').sort((x, y) => outputQd[x.id!] - outputQd[y.id!])
  node.ports.items = []
  node.addPorts([...inPorts, ...outPorts])
  return Promise.resolve({})
}
defineExpose({ validate })
</script>

<template>
  <div class="w-full fx-b items-start">
    <div class="w-full fy-c">
      <div class="w-full h-6 bg-blue-300 rounded py-3 mx-2 mb-2 fx-c font-bold">
        输入端口
      </div>
      <DraggablePortList v-model:value="inItems" />
    </div>
    <div class="w-40px"></div>
    <div class="w-full fy-c">
      <div class="w-full h-6 bg-orange-300 rounded py-3 mx-2 mb-2 fx-c font-bold">
        输出端口
      </div>
      <DraggablePortList v-model:value="outItems" />
    </div>
  </div>
</template>
