<script setup>
import { onMounted } from 'vue';
import { useLayout } from './layout/composables/layout';

const { initTheme } = useLayout();

onMounted(() => {
    initTheme();
});
</script>

<template>
    <router-view />
</template>

<style scoped></style>
