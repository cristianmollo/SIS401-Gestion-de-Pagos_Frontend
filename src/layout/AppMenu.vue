<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '@/stores/index';
import AppMenuItem from './AppMenuItem.vue';

const authStore = useAuthStore();

const isAdmin = computed(() => {
    const adminRoles = ['administrador'];
    const rolNormalizado = authStore.rol?.toLowerCase() || '';
    return adminRoles.includes(rolNormalizado);
});

const baseModel = ref([
    {
        label: 'Inicio',
        items: [{ label: 'Dashboard', icon: 'pi pi-fw pi-home', to: '/' }]
    },
    {
        label: 'Administración',
        icon: 'pi pi-fw pi-cog',
        adminOnly: true,
        items: [
            { label: 'Usuarios', icon: 'pi pi-fw pi-users', to: '/pages/usuarios' },
            { label: 'Roles', icon: 'pi pi-fw pi-user-edit', to: '/pages/roles' },
            { label: 'Configuraciones', icon: 'pi pi-fw pi-sliders-h', to: '/pages/configuraciones' }
        ]
    },
    {
        label: 'Gestión de Solicitudes',
        icon: 'pi pi-fw pi-box',
        items: [
            { label: 'Solicitudes', icon: 'pi pi-fw pi-file-edit', to: '/pages/solicitudes' },
            { label: 'Historial', icon: 'pi pi-fw pi-history', to: '/pages/historial-solicitudes' },
            { label: 'Navieras', icon: 'pi pi-fw pi-globe', to: '/pages/navieras' },
            { label: 'Tarifas', icon: 'pi pi-fw pi-dollar', to: '/pages/tarifas' }
        ]
    }
]);

const model = computed(() => {
    return baseModel.value.filter((item) => {
        if (item.adminOnly && !isAdmin.value) {
            return false;
        }

        if (item.items) {
            item.items = item.items.filter((subItem) => {
                return !subItem.adminOnly || isAdmin.value;
            });
        }

        return true;
    });
});
</script>

<template>
    <ul class="layout-menu">
        <template v-for="(item, i) in model" :key="item">
            <app-menu-item v-if="!item.separator" :item="item" :index="i"></app-menu-item>
            <li v-if="item.separator" class="menu-separator"></li>
        </template>
    </ul>
</template>

<style lang="scss" scoped></style>
