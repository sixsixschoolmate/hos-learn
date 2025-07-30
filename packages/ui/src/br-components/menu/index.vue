<script setup lang="ts">
import { isNil } from 'lodash'
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { NPopselect, NCollapseTransition } from 'naive-ui'
import { computedRef } from '@bios/utils/ex-vue'
import { BrTooltip } from '../tooltip'
import type { KeyType, MenuOption } from './type'

const router = useRouter()

const props = withDefaults(defineProps<{
    /** 当前激活的菜单项 */
    activeKey: KeyType
    /** 整个菜单是否折叠 */
    collapsed?: boolean
    /** 菜单项列表 */
    menuOptions: MenuOption[]
    expandedKeys?: KeyType[]
}>(), {
    collapsed: false
})

const emit = defineEmits(['update:expandedKeys'])

const expandedKeys = ref<KeyType[]>(props.expandedKeys ?? [])
watch(expandedKeys, () => emit('update:expandedKeys', expandedKeys.value), { deep: true })

const activatedKey = computedRef<KeyType>(() => {
    const expkeys: KeyType[] = []
    props.menuOptions.forEach(item => {
        if (item.children) {
            const index = item.children.findIndex(x => x.key === props.activeKey)
            if (index !== -1 && expkeys.includes(item.key)) {
                expkeys.push(item.key)
            }
        }
    })
    expandedKeys.value = expkeys

    return props.activeKey
})

/** 点击菜单项以激活该菜单项 */
const activateMenu = (item: MenuOption) => {
    if (!item.goto) return
    activatedKey.value = item.key
    router.push(item.goto)
}

/** 点击某菜单项以展开该菜单项 */
const expandMenu = (item: MenuOption) => {
    const index = expandedKeys.value.indexOf(item.key)
    if (index !== -1) expandedKeys.value.splice(index, 1)
    else expandedKeys.value.push(item.key)
}

/** 计算某菜单项的子菜单项 */
const calcSubOptions = (item: MenuOption) => {
    const results = item.children!.map(v => ({ label: v.label, value: v.key, data: v }))
    if (item.goto) results.unshift({ label: item.label, value: item.key, data: item })
    return results
}

</script>

<template>
    <div class="menu px-[10px]">
        <div v-for="item in menuOptions" :key="item.key">
            <div :class="`menu-item ${activatedKey === item.key ? 'actived-menu-item' : ''}`">
                <div v-if="item.type === 'divider'" class="w-full h-[1px]" v-bind="item.attrs"></div>
                <template v-else>
                    <div :class="`fx-l flex-1 ${item.goto ? 'cursor-pointer' : ''}`" @click="() => activateMenu(item)">
                        <div class="menu-item-icon">
                            <component v-if="!collapsed" :is="item.icon" width="20px" height="20px" />
                            <BrTooltip v-else-if="!item.children" :content="item.label"
                                :nprops="{ placement: 'right' }">
                                <component :is="item.icon" width="20px" height="20px" />
                            </BrTooltip>
                            <n-popselect v-else v-model:value="activatedKey" :options="calcSubOptions(item)"
                                placement="right-start" scrollable
                                @update:value="(_v, option: any) => activateMenu(option.data)">
                                <component :is="item.icon" width="20px" height="20px" />
                            </n-popselect>
                        </div>
                        <div v-if="!collapsed" class="menu-item-label">{{ item.label }}</div>
                    </div>
                    <div v-if="!collapsed && item.children" class="expand-icon" @click="() => expandMenu(item)">
                        <i-teenyicons-up-circle-outline width="20px" height="20px"
                            v-show="expandedKeys.includes(item.key)" />
                        <i-teenyicons-down-circle-outline width="20px" height="20px"
                            v-show="!expandedKeys.includes(item.key)" />
                    </div>
                </template>
            </div>
            <n-collapse-transition :show="!collapsed && expandedKeys.includes(item.key) && !isNil(item.children)">
                <div :class="`menu-item pl-[22px]! font-normal ${activatedKey === child.key ? 'actived-menu-item' : ''}`"
                    v-for="child in item.children" :key="item.key">
                    <div v-if="child.type === 'divider'" class="h-1" v-bind="child.attrs"></div>
                    <div v-else :class="`fx-c flex-1 ${item.goto ? 'cursor-pointer' : ''}`"
                        @click="() => activateMenu(child)">
                        <div class="menu-item-icon">
                            <component :is="child.icon" width="20px" height="20px" />
                        </div>
                        <div v-if="!collapsed" class="menu-item-label cursor-pointer">{{ child.label }}</div>
                    </div>
                </div>
            </n-collapse-transition>
        </div>
    </div>
</template>

<style scoped lang="scss">
.menu {
    display: flex;
    flex-direction: column;
    font-weight: 800;

    .actived-menu-item {
        color: #7e72f2;
        background-color: #e9e8f5;
    }

    .menu-item {
        display: flex;
        align-items: center;
        width: 100%;
        box-sizing: border-box;
        border-radius: 5px;
        padding-left: 6px;
        padding-right: 8px;
        margin-top: 6px;

        .menu-item-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            margin-right: 8px;
            padding: 8px 0;
        }

        .menu-item-label {
            width: calc(100% - 24px - 8px);
            height: 1.5rem;
            overflow: hidden;
        }

        .expand-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 24px;
            height: 24px;
            cursor: pointer;
        }
    }
}
</style>
