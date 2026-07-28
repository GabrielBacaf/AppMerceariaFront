<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Form from '../../components/crud/Form.vue';
import Input from '../../components/ui/Input.vue';
import { useCrudForm } from '../../composables/useCrudForm';

const route = useRoute();
const breadcrumbItems = [
  { name: 'Usuários', to: '/users' },
  { name: 'Editar' }
];

const { isSubmitting, handleSave, handleLoad, handleCancel } = useCrudForm('users', '/users');
import { CrudService } from '../../services/crudService';
import Select from '../../components/ui/Select.vue';

const roleService = new CrudService('roles');
const rolesList = ref<any[]>([]);

const formData = ref({
  name: "",
  login: "",
  email: "",
  password: "",
  password_confirmation: "",
  status: true,
  roles: [] as string[]
});

onMounted(async () => {
  try {
    const rolesData = await roleService.getAll();
    rolesList.value = Array.isArray(rolesData) ? rolesData : (rolesData.data || []);
  } catch (e) {
    console.error('Erro ao buscar roles', e);
  }

  const data = await handleLoad(route.params.id as string);
  if (data) {
    const loadedRoles = data.roles || [];
    const mappedRoles = loadedRoles.map((r: any) => typeof r === 'object' ? r.name : r);
    formData.value = { ...formData.value, ...data, roles: mappedRoles };
    // Ensure status is boolean
    if (typeof formData.value.status === 'string') {
      formData.value.status = formData.value.status === 'ativo';
    }
  }
});

const submit = () => handleSave(formData.value, true, route.params.id as string);
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="breadcrumbItems" />
    
    <Form 
      title="Editar Usuário" 
      :is-submitting="isSubmitting" 
      is-edit
      @submit="submit" 
      @cancel="handleCancel"
    >
      <Input v-model="formData.name" label="Nome" type="text" />
      <Input v-model="formData.login" label="Login" type="text" />
      <Input v-model="formData.email" label="E-mail" type="email" />
      <Input v-model="formData.password" label="Senha (deixe em branco para não alterar)" type="password" />
      <Input v-model="formData.password_confirmation" label="Confirmação de Senha" type="password" />
      
      <Select 
        v-model="formData.status" 
        label="Status" 
        :options="[{name: 'Ativo', value: true}, {name: 'Inativo', value: false}]" 
      />

      <div class="col-span-1 md:col-span-2">
        <label class="mb-2 block text-sm font-medium text-slate-700">Perfis (Roles)</label>
        <div class="grid grid-cols-2 md:grid-cols-4 gap-3">
          <label v-for="role in rolesList" :key="role.id" class="flex items-center space-x-2">
            <input type="checkbox" :value="role.name" v-model="formData.roles" class="rounded border-slate-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50" />
            <span class="text-sm text-slate-700">{{ role.name }}</span>
          </label>
        </div>
      </div>
    </Form>
  </div>
</template>
