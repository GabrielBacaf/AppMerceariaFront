<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { Plus, Server, CheckCircle, AlertCircle, Loader2, ExternalLink } from 'lucide-vue-next';
import { TenantManagerService, CentralAuthService } from '../../services';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Card from '../../components/ui/Card.vue';
import Button from '../../components/ui/Button.vue';
import Input from '../../components/ui/Input.vue';
import ShowButton from '../../components/ui/ShowButton.vue';
import List from '../../components/crud/List.vue';

const router = useRouter();

const tenants = ref<any[]>([]);
const loading = ref(true);
const creating = ref(false);
const error = ref('');
const successMessage = ref('');
const showForm = ref(false);

const form = ref({
  id: '',
  domain: '',
  admin_name: '',
  admin_login: '',
  admin_email: '',
  admin_password: ''
});

const loadTenants = async () => {
  loading.value = true;
  error.value = '';
  try {
    const data = await TenantManagerService.getAll();
    tenants.value = data;
  } catch (err: any) {
    if (err.response && err.response.status === 401) {
      router.push('/admin/login');
    } else {
      error.value = 'Erro ao carregar lojas.';
    }
  } finally {
    loading.value = false;
  }
};

const handleCreate = async () => {
  if (!form.value.id || !form.value.domain || !form.value.admin_login || !form.value.admin_email || !form.value.admin_password) {
    error.value = 'Por favor, preencha os campos obrigatórios.';
    return;
  }

  creating.value = true;
  error.value = '';
  successMessage.value = '';

  try {
    await TenantManagerService.create(form.value);
    successMessage.value = 'Loja criada com sucesso!';
    showForm.value = false;
    form.value = { id: '', domain: '', admin_name: '', admin_login: '', admin_email: '', admin_password: '' };
    await loadTenants();
  } catch (err: any) {
    error.value = err.response?.data?.message || 'Erro ao criar loja.';
  } finally {
    creating.value = false;
  }
};



const columns = [
  { key: 'id', label: 'ID' },
  { key: 'domain', label: 'Domínio' }
];

const processedTenants = computed(() => {
  return tenants.value.map(t => ({
    id: t.id,
    domain: t.domains?.[0]?.domain || 'Sem domínio',
    rawDomain: t.domains?.[0]?.domain
  }));
});

onMounted(() => {
  loadTenants();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <Breadcrumb :items="[{ name: 'Dashboard Central', to: '/admin' }]" />
    </div>

    <!-- Mensagens -->
    <div v-if="error" class="p-4 bg-red-100 border border-red-200 rounded-lg flex items-center gap-3 text-red-700">
      <AlertCircle class="w-5 h-5" />
      <p>{{ error }}</p>
    </div>
    <div v-if="successMessage" class="p-4 bg-emerald-100 border border-emerald-200 rounded-lg flex items-center gap-3 text-emerald-700">
      <CheckCircle class="w-5 h-5" />
      <p>{{ successMessage }}</p>
    </div>

    <Card v-if="showForm" title="Dados da Nova Loja" icon="Plus">
      <form @submit.prevent="handleCreate" class="space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input v-model="form.id" label="ID (nome curto, sem espaços)" placeholder="mercearia1" autocomplete="off" required />
          <Input v-model="form.domain" label="Domínio (ex: mercearia1.localhost)" placeholder="mercearia1.localhost" autocomplete="off" required />
          <Input v-model="form.admin_name" label="Nome do Administrador (Nova Mercearia)" placeholder="João Silva" autocomplete="off" required />
          <Input v-model="form.admin_login" label="Login do Administrador" placeholder="joao.silva" autocomplete="off" required />
          <Input v-model="form.admin_email" label="Email do Administrador" type="email" placeholder="admin@mercearia1.com" autocomplete="off" required />
          <Input v-model="form.admin_password" label="Senha do Administrador" type="password" placeholder="Senha Segura" autocomplete="new-password" required />
        </div>
        <div class="flex justify-end gap-2 mt-6">
          <Button type="button" variant="secondary" @click="showForm = false">
            Cancelar
          </Button>
          <Button type="submit" variant="primary" :disabled="creating">
            <template #icon v-if="creating"><Loader2 class="w-4 h-4 mr-2 animate-spin" /></template>
            {{ creating ? 'Criando Loja...' : 'Criar Loja' }}
          </Button>
        </div>
      </form>
    </Card>

    <Card noPadding variant="list">
      <template #header>
        <div class="flex items-center gap-3">
          <h1 class="text-xl font-bold text-slate-800">Lojas Cadastradas</h1>
          <span v-if="tenants.length > 0" class="bg-slate-200 text-slate-700 py-0.5 px-2.5 rounded-full text-sm font-medium">
            {{ tenants.length }}
          </span>
        </div>
        <div>
          <Button v-if="!showForm" variant="primary" size="sm" @click="showForm = true">
            <template #icon><Plus class="w-4 h-4 mr-2" /></template>
            Nova Loja
          </Button>
        </div>
      </template>

      <List 
        :columns="columns" 
        :data="processedTenants" 
        :loading="loading" 
      >
        <template #actions="{ item }">
          <ShowButton :to="`/admin/tenants/${item.id}`" />
          <a 
            v-if="item.rawDomain"
            :href="`http://${item.rawDomain}:5173`" 
            target="_blank"
            class="inline-flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-primary-600 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors"
          >
            Acessar <ExternalLink class="w-4 h-4" />
          </a>
        </template>
      </List>
    </Card>
  </div>
</template>
