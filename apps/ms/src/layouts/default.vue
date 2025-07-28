<script setup lang="ts">
import {DefaultLayout, DefaultMainMenu, DefaultMainHeader } from '@bios/ui'
import menuOptions from './menu-data'

</script>

<template>
    <DefaultLayout>
        <template #menu>
            <DefaultMainMenu :menu-options="menuOptions" logo-path="/logo.png">
                <template #title>
                    Bio Smart Platform
                </template>
            </DefaultMainMenu>
        </template>
        <template #header>
            <DefaultMainHeader></DefaultMainHeader>
        </template>
    </DefaultLayout>
</template>
