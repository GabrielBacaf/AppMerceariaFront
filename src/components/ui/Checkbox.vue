<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  modelValue: any;
  value?: any;
  label?: string;
  disabled?: boolean;
}

const props = defineProps<Props>();
const emit = defineEmits(['update:modelValue']);

const proxyChecked = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emit('update:modelValue', val);
  }
});

const inputId = computed(() => `checkbox-${Math.random().toString(36).substring(2, 9)}`);
</script>

<template>
  <div class="flex items-center">
    <input
      :id="inputId"
      type="checkbox"
      :value="value"
      v-model="proxyChecked"
      :disabled="disabled"
      class="h-6 w-6 rounded border-slate-300 text-indigo-600 shadow-sm focus:border-indigo-500 focus:ring focus:ring-indigo-200 focus:ring-opacity-50 disabled:cursor-not-allowed disabled:opacity-50 transition-colors duration-200 cursor-pointer"
    />
    <label v-if="label || $slots.default" :for="inputId" class="ml-3 block text-base font-medium text-slate-700 cursor-pointer">
      <slot>{{ label }}</slot>
    </label>
  </div>
</template>
