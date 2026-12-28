<script setup lang="ts">
import BaseField from './BaseField.vue'
import { useDescribedBy } from '../../lib/described-by'
import { useFieldListeners } from '../../lib/listeners'
import { Input } from '../ui/input'
import type { Field } from '../../types/form-builder'
import { computed } from 'vue'
import { useFieldId } from '../../lib/field-id'
import { cn } from '../../lib/utils'

interface ColorFieldProps extends Field {
    swatches?: string[]
}

const props = withDefaults(defineProps<ColorFieldProps>(), {
    className: undefined,
    disabled: false,
    error: undefined,
    label: undefined,
    modelValue: '',
    name: undefined,
    placeholder: '#000000',
    readonly: false,
    swatches: () => [],
})

const emit = defineEmits<{ 'update:modelValue': [string] }>()

const model = computed<string>({
    get: () => ((props.modelValue as string) ?? '').toString(),
    set: (value) => emit('update:modelValue', value),
})

const shownColor = computed<string | null>(() => {
    const digits = model.value.trim().replace(/^#/, '')

    if (/^[0-9a-f]{6}$/i.test(digits)) {
        return `#${digits}`
    }

    if (/^[0-9a-f]{3}$/i.test(digits)) {
        return `#${digits.replace(/./g, '$&$&')}`
    }

    return null
})

function selectSwatch(swatch: string): void {
    if (props.disabled || props.readonly) {
        return
    }

    model.value = swatch
}

defineOptions({ inheritAttrs: false })

const { listeners, wrapperAttrs } = useFieldListeners()

const describedBy = useDescribedBy(() => ({
    name: props.name,
    help: props.help,
    helpText: props.helpText,
    error: props.error,
    extra: [listeners()['aria-describedby']],
}))

const inputId = useFieldId(() => props.name)
</script>

<template>
    <BaseField v-bind="{ ...wrapperAttrs(), label, name, error, className, help, theme }">
        <div class="flex w-full flex-col gap-2">
            <div class="flex w-full">
                <div class="relative h-9 w-12 shrink-0">
                    <input
                        type="color"
                        :id="inputId ? `${inputId}_picker` : undefined"
                        :disabled="disabled || readonly"
                        :value="shownColor ?? '#000000'"
                        class="size-full cursor-pointer rounded-l-md border border-input bg-background p-1 disabled:cursor-not-allowed"
                        @input="model = ($event.target as HTMLInputElement).value"
                    />

                    <span
                        v-if="shownColor === null"
                        aria-hidden="true"
                        data-color-empty
                        class="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden rounded-l-md border border-input bg-background"
                    >
                        <span class="h-px w-14 shrink-0 -rotate-36 bg-destructive" />
                    </span>
                </div>

                <Input
                    v-bind="listeners()"
                    :aria-describedby="describedBy"
                    :id="inputId"
                    :name="name"
                    :disabled="disabled"
                    :readonly="readonly"
                    :placeholder="placeholder"
                    type="text"
                    v-model="model"
                    :class="cn('flex-1 rounded-l-none dark:text-neutral-100', inputClassName)"
                />
            </div>

            <div v-if="swatches.length > 0" class="flex flex-wrap gap-1.5">
                <button
                    v-for="swatch in swatches"
                    :key="swatch"
                    type="button"
                    :disabled="disabled || readonly"
                    :title="swatch"
                    :aria-label="swatch"
                    :aria-pressed="model.toLowerCase() === swatch.toLowerCase()"
                    :style="{ backgroundColor: swatch }"
                    :class="cn(
                        'size-6 rounded-md border border-input transition',
                        model.toLowerCase() === swatch.toLowerCase() ? 'ring-2 ring-ring ring-offset-1' : '',
                    )"
                    @click="selectSwatch(swatch)"
                />
            </div>
        </div>
    </BaseField>
</template>
