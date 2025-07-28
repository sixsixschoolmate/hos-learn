<script setup lang="ts">
import { DefaultLayout } from '@bios/ui'
import dataMenuOptions from './menu-data'

const mainMenuOptions = {
    menuOptions: dataMenuOptions,
    logoPath: "/logo.png"
}
</script>

<template>
    <DefaultLayout :main-menu-options="mainMenuOptions"></DefaultLayout>
</template>
