<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Form from '../../components/crud/Form.vue';
import Input from '../../components/ui/Input.vue';
import { useCrudForm } from '../../composables/useCrudForm';

const route = useRoute();
const breadcrumbItems = [
  { name: 'Perfis', to: '/roles' },
  { name: 'Editar' }
];

const { isSubmitting, handleSave, handleLoad, handleCancel } = useCrudForm('roles', '/roles');
import api from '../../services/api';

const permissionsList = ref<any[]>([]);

const formData = ref({
  name: "",
  permissions: [] as number[]
});

onMounted(async () => {
  try {
    const res = await api.get('/permissions');
    permissionsList.value = res.data.data || res.data;
  } catch (e) {
    console.error('Erro ao buscar permissões', e);
  }

  const data = await handleLoad(route.params.id as string);
  if (data) {
    const loadedPerms = data.permissions || [];
    const mappedPerms = loadedPerms.map((p: any) => typeof p === 'object' ? p.id : p);
    formData.value = { ...formData.value, ...data, permissions: mappedPerms };
  }
});

const submit = () => handleSave(formData.value, true, route.params.id as string);
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="breadcrumbItems" />
    
    <Form 
      title="Editar Perfil/Role" 
      :is-submitting="isSubmitting" 
      is-edit
      @submit="submit" 
      @cancel="handleCancel"
    >
      <Input v-model="formData.name" label="Nome do Perfil" type="text" />

      <div class="col-span-1 md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-slate-700">Permissões</label>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <label v-for="perm in permissionsList" :key="perm.id" class="flex items-center space-x-2">
            <input type="checkbox" :value="perm.id" v-model="formData.permissions" class="rounded border-slate-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50" />
            <span class="text-sm text-slate-700">{{ perm.name }}</span>
          </label>
        </div>
      </div>
    </Form>
  </div>
</template>
