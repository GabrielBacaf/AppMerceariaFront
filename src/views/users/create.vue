<script setup lang="ts">
import { ref } from 'vue';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Form from '../../components/crud/Form.vue';
import Input from '../../components/ui/Input.vue';
import Checkbox from '../../components/ui/Checkbox.vue';
import { useCrudForm } from '../../composables/useCrudForm';

const breadcrumbItems = [
  { name: 'Usuários', to: '/users' },
  { name: 'Novo' }
];

const tabs = [
  { id: 'geral', label: 'Dados Gerais' },
  { id: 'roles', label: 'Perfis (Roles)' }
];
const activeTab = ref('geral');

const { isSubmitting, handleSave, handleCancel } = useCrudForm('users', '/users');
import { onMounted } from 'vue';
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
});

const submit = () => handleSave(formData.value);
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="breadcrumbItems" />
    
    <Form 
      title="Novo(a) Usuário" 
      :is-submitting="isSubmitting" 
      :tabs="tabs"
      v-model:activeTab="activeTab"
      @submit="submit" 
      @cancel="handleCancel"
    >
      <div v-if="activeTab === 'geral'" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input v-model="formData.name" label="Nome" type="text" autocomplete="off" />
        <Input v-model="formData.login" label="Login" type="text" autocomplete="off" />
        <Input v-model="formData.email" label="E-mail" type="email" autocomplete="off" />
        <Input v-model="formData.password" label="Senha" type="password" autocomplete="new-password" />
        <Input v-model="formData.password_confirmation" label="Confirmação de Senha" type="password" autocomplete="new-password" />
        
        <Select 
          v-model="formData.status" 
          label="Status" 
          :options="[{name: 'Ativo', value: true}, {name: 'Inativo', value: false}]" 
        />
      </div>

      <div v-if="activeTab === 'roles'" class="grid grid-cols-1 gap-6">
        <div>
          <label class="mb-2 block text-sm font-medium text-slate-700">Selecione os perfis do usuário</label>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div v-for="role in rolesList" :key="role.id" class="flex items-center p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors" :class="{'bg-blue-50 border-blue-200': formData.roles.includes(role.name)}">
              <Checkbox :value="role.name" v-model="formData.roles">
                {{ role.name }}
              </Checkbox>
            </div>
          </div>
        </div>
      </div>
    </Form>
  </div>
</template>
