<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Show from '../../components/crud/Show.vue';
import { TenantManagerService } from '../../services';

const route = useRoute();
const id = route.params.id as string;

const breadcrumbItems = ref([
  { name: 'Dashboard Central', to: '/admin' },
  { name: 'Detalhes' }
]);

const item = ref<any>({});
const schema = [
  { key: 'id', label: 'ID' },
  { key: 'domain', label: 'Domínio' },
  { key: 'created_at', label: 'Criado em' },
  { key: 'updated_at', label: 'Atualizado em' }
];

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleString('pt-BR');
};

const processedItem = computed(() => {
  if (!item.value.id) return {};
  return {
    ...item.value,
    domain: item.value.domains?.[0]?.domain || 'Sem domínio',
    created_at: formatDate(item.value.created_at),
    updated_at: formatDate(item.value.updated_at)
  };
});

onMounted(async () => {
  try {
    item.value = await TenantManagerService.getById(id);
    if (breadcrumbItems.value[1]) {
      breadcrumbItems.value[1].name = `Detalhes: ${id}`;
    }
  } catch (error) {
    console.error(error);
  }
});
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="breadcrumbItems" />
    
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-2xl font-bold text-slate-900">Detalhes do subdominio :{{ id }}</h1>
    </div>

    <Show title="Informações do subdomínio" :item="processedItem" :schema="schema">
    </Show>
  </div>
</template>
