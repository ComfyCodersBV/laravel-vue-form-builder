<script setup lang="ts">
import type { Field } from '../../types/form-builder'
import { computed } from 'vue'
import { useFieldId } from '../../lib/field-id'

interface RecaptchaFieldProps extends Field {
    action?: string
    siteKey?: string
}

const props = withDefaults(defineProps<RecaptchaFieldProps>(), {
    action: 'submit',
    error: undefined,
    modelValue: '',
    name: 'g-recaptcha-response',
    siteKey: '',
})

const emit = defineEmits<{ 'update:modelValue': [string] }>()

const model = computed<string>({
    get: () => (props.modelValue as string) ?? '',
    set: (v) => emit('update:modelValue', v),
})

const inputId = useFieldId(() => props.name)
</script>

<template>
    <div>
        <input type="hidden" :name="name" :id="inputId" v-model="model" />
        <p v-if="error" class="text-sm text-red-600">
            <span v-if="Array.isArray(error)">{{ error[0] }}</span>
            <span v-else>{{ error }}</span>
        </p>
    </div>
</template>
