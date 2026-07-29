<script setup lang="ts">
import { ref } from 'vue';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Form from '../../components/crud/Form.vue';
import Input from '../../components/ui/Input.vue';
import Checkbox from '../../components/ui/Checkbox.vue';
import { useCrudForm } from '../../composables/useCrudForm';

const breadcrumbItems = [
  { name: 'Perfis', to: '/roles' },
  { name: 'Novo' }
];

const { isSubmitting, handleSave, handleCancel } = useCrudForm('roles', '/roles');
import { onMounted } from 'vue';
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
});

const submit = () => handleSave(formData.value);
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="breadcrumbItems" />
    
    <Form 
      title="Novo(a) Perfil/Role" 
      :is-submitting="isSubmitting" 
      @submit="submit" 
      @cancel="handleCancel"
    >
      <Input v-model="formData.name" label="Nome do Perfil" type="text" />
      
      <div class="col-span-1 md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-slate-700">Permissões</label>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div v-for="perm in permissionsList" :key="perm.id" class="flex items-center">
            <Checkbox :value="perm.id" v-model="formData.permissions">
              {{ perm.name }}
            </Checkbox>
          </div>
        </div>
      </div>
    </Form>
  </div>
</template>
