<script setup lang="ts">
import { ref, onMounted } from 'vue';
import Breadcrumb from '../../components/ui/Breadcrumb.vue';
import Form from '../../components/crud/Form.vue';
import Input from '../../components/ui/Input.vue';
import Select from '../../components/ui/Select.vue';
import { useCrudForm } from '../../composables/useCrudForm';
import { CrudService } from '../../services/crudService';
import { EnumService } from '../../services/enumService';

const breadcrumbItems = [
  { name: 'Compras', to: '/purchases' },
  { name: 'Novo' }
];

const { isSubmitting, handleSave, handleCancel } = useCrudForm('purchases', '/purchases');
const suppliersService = new CrudService('suppliers');

const formData = ref({
  title: '',
  description: '',
  purchase_date: '',
  supplier_id: null as number | null,
  invoice_id: null as number | null,
  installments: 1,
  payments: [
    { value: 0, payment_type: '', payment_status: '' }
  ]
});

const files = ref<File[]>([]);
const labels = ref<string[]>([]);

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement;
  if (target.files) {
    for (let i = 0; i < target.files.length; i++) {
      const file = target.files.item(i);
      if (file) {
        files.value.push(file);
        labels.value.push(file.name);
      }
    }
  }
};

const removeFile = (index: number) => {
  files.value.splice(index, 1);
  labels.value.splice(index, 1);
};

const enums = ref<any>({ payment_types: [], payment_statuses: [] });
const suppliers = ref<any[]>([]);

onMounted(async () => {
  try {
    const enumData = await EnumService.getEnums();
    enums.value = enumData;
    
    const suppliersData = await suppliersService.getAll();
    suppliers.value = (Array.isArray(suppliersData) ? suppliersData : suppliersData.data || []).map((s: any) => ({
      name: s.fantasy_name || s.legal_name,
      value: s.id
    }));
  } catch (e) {
    console.error('Erro ao buscar dados', e);
  }
});

const submit = () => {
  const form = new FormData();
  form.append('title', formData.value.title);
  if (formData.value.description) form.append('description', formData.value.description);
  form.append('purchase_date', formData.value.purchase_date);
  
  if (formData.value.supplier_id) form.append('supplier_id', String(formData.value.supplier_id));
  if (formData.value.invoice_id) form.append('invoice_id', String(formData.value.invoice_id));
  
  form.append('installments', String(formData.value.installments));

  let paymentIndex = 0;
  formData.value.payments.forEach((payment) => {
    if (payment.value > 0) {
      form.append(`payments[${paymentIndex}][value]`, String(payment.value));
      form.append(`payments[${paymentIndex}][payment_type]`, payment.payment_type);
      form.append(`payments[${paymentIndex}][payment_status]`, payment.payment_status);
      paymentIndex++;
    }
  });

  files.value.forEach((file, i) => {
    form.append('document_files[]', file);
    form.append('document_labels[]', labels.value[i] || '');
  });

  handleSave(form);
};
</script>

<template>
  <div class="space-y-6">
    <Breadcrumb :items="breadcrumbItems" />
    
    <Form 
      title="Nova Compra" 
      :is-submitting="isSubmitting" 
      @submit="submit" 
      @cancel="handleCancel"
    >
      <Input v-model="formData.title" label="Título" type="text" />
      <Input v-model="formData.description" label="Descrição" type="text" />
      <Input v-model="formData.purchase_date" label="Data da Compra" type="date" />
      <Select v-model="formData.supplier_id" label="Fornecedor" :options="suppliers" />
      <Input v-model="formData.invoice_id" label="Nota" type="number" />
      <Input v-model="formData.installments" label="Número de Parcelas" type="number" min="1" />
      
      <template #full-width>
        <div class="mt-6 border-t pt-4">
          <h3 class="text-md font-medium text-slate-700 mb-4">Anexos de Documentos / Notas Fiscais</h3>
          <input type="file" multiple @change="handleFileChange" class="mb-4 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
          
          <div v-for="(file, index) in files" :key="index" class="flex gap-4 items-center mb-2">
            <Input v-model="labels[index]" label="Rótulo do Arquivo" type="text" class="flex-1" />
            <span class="text-xs text-slate-500 truncate w-32">{{ file.name }}</span>
            <button type="button" @click="removeFile(index)" class="text-red-500 text-sm mt-6 hover:underline">Remover</button>
          </div>
        </div>

        <div class="mt-6" v-for="(payment, index) in formData.payments" :key="'p'+index">
          <h3 class="text-md font-medium text-slate-700 mb-4 border-b pb-2">Informações de Pagamento (Opcional - Entrada ou À Vista)</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input v-model="payment.value" label="Valor" type="number" />
            <Select v-model="payment.payment_type" label="Tipo de Pagamento" :options="enums.payment_types" />
            <Select v-model="payment.payment_status" label="Status do Pagamento" :options="enums.payment_statuses" />
          </div>
        </div>
      </template>
    </Form>
  </div>
</template>
