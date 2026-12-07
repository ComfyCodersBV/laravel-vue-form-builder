<script setup lang="ts">
import { computed, inject, provide } from 'vue'
import { useFormMessages } from '../lib/messages'
import { fieldSlotsKey, inputSlotName } from '../lib/field-slots'
import { hideLabelKey } from '../lib/label'
import { SlotOutlet } from '../lib/slot-outlet'
import { fieldMetaKey } from '../lib/field-meta'
import { dependentOptionsFor } from '../lib/options'
import { valuesInOtherRowsKey } from '../lib/repeater'
import type { Field } from '../types/form-builder'

import Button from './Fields/Button.vue'
import CheckboxField from './Fields/CheckboxField.vue'
import CheckboxesField from './Fields/CheckboxesField.vue'
import ColorField from './Fields/ColorField.vue'
import DateField from './Fields/DateField.vue'
import DeleteButtonField from './Fields/DeleteButtonField.vue'
import DisplayField from './Fields/DisplayField.vue'
import FileField from './Fields/FileField.vue'
import HiddenField from './Fields/HiddenField.vue'
import InputSlotField from './Fields/InputSlotField.vue'
import KeyValueField from './Fields/KeyValueField.vue'
import MoneyField from './Fields/MoneyField.vue'
import NumberField from './Fields/NumberField.vue'
import RadioGroupField from './Fields/RadioGroupField.vue'
import RecaptchaField from './Fields/RecaptchaField.vue'
import RepeaterField from './Fields/RepeaterField.vue'
import SectionField from './Fields/SectionField.vue'
import SelectField from './Fields/SelectField.vue'
import SubmitButton from './Fields/SubmitButton.vue'
import TagsField from './Fields/TagsField.vue'
import TextField from './Fields/TextField.vue'
import TextareaField from './Fields/TextareaField.vue'
import TimeField from './Fields/TimeField.vue'
import ToggleField from './Fields/ToggleField.vue'
import TranslatableField from './Fields/TranslatableField.vue'
import Wysiwyg from './Fields/Wysiwyg.vue'

const { field, form, onFieldChange, fieldOverrides } = defineProps<{
    field: Field
    form: any
    onFieldChange?: (field: string, value: any) => void
    fieldOverrides?: Record<string, Partial<Field & Record<string, any>>>
}>()

const fieldComponents: Record<string, any> = {
    button: Button,
    checkbox: CheckboxField,
    checkboxes: CheckboxesField,
    color: ColorField,
    date: DateField,
    delete: DeleteButtonField,
    display: DisplayField,
    email: TextField,
    file: FileField,
    hidden: HiddenField,
    keyvalue: KeyValueField,
    money: MoneyField,
    number: NumberField,
    password: TextField,
    radio: RadioGroupField,
    radios: RadioGroupField,
    recaptcha: RecaptchaField,
    repeater: RepeaterField,
    select: SelectField,
    submit: SubmitButton,
    tags: TagsField,
    text: TextField,
    textarea: TextareaField,
    time: TimeField,
    toggle: ToggleField,
    translatable: TranslatableField,
    wysiwyg: Wysiwyg,
}

const fieldSlots = inject(fieldSlotsKey, {})

provide(hideLabelKey, computed(() => field.hideLabel === true))

provide(fieldMetaKey, computed(() => {
    const merged: Record<string, any> = { ...field, ...(fieldOverrides?.[field.name ?? ''] ?? {}) }

    return {
        markRequired: merged.markRequired === true,
        helpText: typeof merged.helpText === 'string' && merged.helpText !== '' ? merged.helpText : undefined,
    }
}))

const messageContext = useFormMessages()

function extraProps(): Record<string, any> {
    if (['translatable', 'display', 'button', 'submit', 'delete'].includes(field.type ?? '')) {
        return { form }
    }

    if (field.type === 'tags' || field.type === 'repeater') {
        return { entryErrors: entryErrorsFor(field.name ?? '') }
    }

    if (field.type === 'select' && (field.dependentOptions || field.uniqueInRepeater)) {
        return {
            ...(field.dependentOptions ? { options: dependentOptionsFor(field.dependentOptions, form[field.dependentOptions.field]) } : {}),
            ...(field.uniqueInRepeater ? { takenValues: takenValues(field.name) } : {}),
        }
    }

    if (field.type === 'date' && (field.minDateFrom || field.maxDateFrom)) {
        return {
            linkedMinDate: linkedDate(field.minDateFrom),
            linkedMaxDate: linkedDate(field.maxDateFrom),
        }
    }

    if (field.type === 'file') {
        return {
            entryErrors: entryErrorsFor(field.name ?? ''),
            ...(field.removeFlag ? { removeRequested: form[field.removeFlag] } : {}),
        }
    }

    if (!field.removeFlag) {
        return {}
    }

    return { removeRequested: form[field.removeFlag] }
}

const valuesInOtherRows = inject(valuesInOtherRowsKey, undefined)

function takenValues(name: string | undefined): string[] {
    return name && valuesInOtherRows ? valuesInOtherRows(name, form) : []
}

function linkedDate(name: string | undefined): string | undefined {
    const value = name ? form[name] : undefined

    return typeof value === 'string' && value !== '' ? value : undefined
}

function entryErrorsFor(name: string): Record<string, string | string[]> {
    const prefix = `${name}.`

    return Object.fromEntries(
        Object.entries(form.errors ?? {})
            .filter(([key]) => key.startsWith(prefix))
            .map(([key, message]) => [key.slice(prefix.length), message as string | string[]]),
    )
}

const ENTRY_ERROR_TYPES = ['repeater', 'tags', 'file', 'translatable']

function errorFor(name: string): string | string[] | undefined {
    const own = form.errors?.[name]

    if (own || ENTRY_ERROR_TYPES.includes(field.type ?? '')) {
        return own
    }

    const prefix = `${name}.`

    return Object.entries(form.errors ?? {}).find(([key, message]) => key.startsWith(prefix) && Boolean(message))?.[1] as string | string[] | undefined
}

function updateFormValue(name: string, value: any): void {
    form[name] = value
    onFieldChange?.(name, value)
}

function componentFor() {
    return field.type ? fieldComponents[field.type] : undefined
}

function slotFor() {
    if (field.name && fieldSlots[field.name]) {
        return fieldSlots[field.name]
    }

    if (inputSlotFor()) {
        return undefined
    }

    return field.type ? fieldSlots[field.type] : undefined
}

const NO_INPUT_SLOT_TYPES = ['section', 'step', 'repeater', 'recaptcha', 'hidden', 'display', 'button', 'submit', 'delete']

function inputSlotFor() {
    if (!field.name || NO_INPUT_SLOT_TYPES.includes(field.type ?? '')) {
        return undefined
    }

    return fieldSlots[inputSlotName(field.name)] ?? (field.type ? fieldSlots[inputSlotName(field.type)] : undefined)
}

function mergedField(): Field {
    return { ...field, ...(fieldOverrides?.[field.name ?? ''] ?? {}) }
}

function slotPropsFor() {
    const name = field.name ?? ''

    return {
        field,
        form,
        error: errorFor(name),
        modelValue: form[name],
        'onUpdate:modelValue': (value: any) => {
            form[name] = value
            onFieldChange?.(name, value)
        },
    }
}

function boundProps(): Record<string, any> {
    const { wrapperClassName, ...props }: Record<string, any> = {
        ...field,
        ...extraProps(),
        ...(fieldOverrides?.[field.name ?? ''] ?? {}),
    }

    return {
        ...props,
        className: wrapperClassName ?? props.className,
    }
}

function updateValue(value: any): void {
    const name = field.name ?? ''

    form[name] = value
    onFieldChange?.(name, value)
}
</script>

<template>
    <SlotOutlet
        v-if="slotFor()"
        :render="slotFor()!"
        :scope="slotPropsFor()"
    />
    <SectionField
        v-else-if="field.type === 'section'"
        :field="field"
        :form="form"
        :on-field-change="onFieldChange"
        :field-overrides="fieldOverrides"
    />
    <InputSlotField
        v-else-if="inputSlotFor()"
        :field="mergedField()"
        :form="form"
        :model-value="form[field.name!]"
        :error="errorFor(field.name ?? '')"
        @update:modelValue="updateValue"
    >
        <template #default="scope">
            <SlotOutlet :render="inputSlotFor()!" :scope="scope" />
        </template>
    </InputSlotField>
    <component
        v-else-if="componentFor()"
        :is="componentFor()"
        v-bind="boundProps()"
        :model-value="form[field.name!]"
        :error="errorFor(field.name ?? '')"
        @update:modelValue="updateValue"
        @update:formValue="updateFormValue"
    />
    <div v-else class="rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
        {{ messageContext.messages.unknownFieldType }} <code class="font-mono">{{ field.type }}</code>
    </div>
</template>
