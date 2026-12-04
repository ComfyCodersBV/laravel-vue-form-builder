<script setup lang="ts">
import { useForm } from '@inertiajs/vue3'
import { computed, onBeforeUnmount, onMounted, provide, ref, useId, useSlots, watch } from 'vue'
import FormRenderer from './FormRenderer.vue'
import FormWizard from './FormWizard.vue'
import { provideFieldIdPrefix } from '../lib/field-id'
import { fieldSlotsKey } from '../lib/field-slots'
import { buttonEventKey, type ButtonEventPayload } from '../lib/button-events'
import { conditionData, formValues, visibleValueFields, withoutHiddenValues } from '../lib/conditions'
import { carriesValue, flattenFields, formFieldsKey, holdsList } from '../lib/fields'
import { messagesKey, resolveLocale, resolveMessages, type FormMessages } from '../lib/messages'
import { assertSupportedSchemaVersion } from '../lib/schema-version'
import { minimumRepeaterRows, withoutPickedFiles } from '../lib/repeater'
import { normalizeTags } from '../lib/tags'
import { DEFAULT_THEME, mergeTheme, themeKey } from '../lib/theme'
import { columnsKey, layoutKey, normalizeColumns, type FormColumns, type FormLayout } from '../lib/layout'
import type { Field, FormSchema } from '../types/form-builder'
import { validatePrecognitively } from '../lib/precognition'
import { forgetRemembered, rememberedFieldNames, rememberKey, takeRemembered, writeRemembered } from '../lib/remember'
import { readStepParam, useStepParamWriter } from '../lib/step-param'
import { carriesFiles, useHttpForm, type HttpFormErrorAdapter, type HttpFormSubmitter } from '../composables/useHttpForm'
import { useRecaptcha } from '../composables/useRecaptcha'

type FormMethod = 'get' | 'post' | 'put' | 'patch' | 'delete'

type FormTransform = (data: Record<string, any>) => Record<string, any>

const props = withDefaults(defineProps<{
    schema: FormSchema
    options?: Record<string, any>
    onFieldChange?: (field: string, value: any, form: any) => void
    fieldOverrides?: Record<string, Partial<Record<string, any>>>
    transport?: 'inertia' | 'http'
    submitter?: HttpFormSubmitter
    errorAdapter?: HttpFormErrorAdapter
    layout?: FormLayout
    columns?: FormColumns
    action?: string
    method?: FormMethod
    defaults?: Record<string, any>
    locale?: string
    messages?: Partial<FormMessages>
    resetOnSuccess?: boolean
    submitOnChange?: boolean
    submitDelay?: number
    remember?: boolean | string
    stepParam?: string | false
    transform?: FormTransform
}>(), {
    resetOnSuccess: undefined,
    submitOnChange: undefined,
    stepParam: undefined,
})

const emit = defineEmits<{
    (e: 'success'): void
    (e: 'error'): void
    (e: 'button', event: string, payload: ButtonEventPayload): void
}>()

assertSupportedSchemaVersion(props.schema.schemaVersion)

const fields = flattenFields(props.schema.fields)

const generatedId = useId()

const formId = computed(() => props.schema.id || generatedId)

provideFieldIdPrefix(() => formId.value)

provide(themeKey, computed(() => mergeTheme(DEFAULT_THEME, props.schema.theme)))
provide(fieldSlotsKey, useSlots())
provide(layoutKey, computed((): FormLayout => props.layout ?? 'stacked'))
provide(columnsKey, computed((): FormColumns => normalizeColumns(props.columns ?? props.schema.columns ?? 1)))
provide(formFieldsKey, fields)
provide(messagesKey, computed(() => {
    const locale = resolveLocale(props.locale, props.schema.locale)

    return {
        locale,
        messages: resolveMessages(locale, props.messages),
    }
}))

const BOOLEAN_FIELD_TYPES = ['checkbox', 'toggle']

const SPOOFED_METHODS = ['put', 'patch', 'delete']

const DEFAULT_SUBMIT_DELAY = 300

const isBlank = (value: any) => value === null || typeof value === 'undefined' || value === ''

function schemaDefaults(): Record<string, any> {
    const raw = (props.schema as any).defaults ?? {}

    return Array.isArray(raw) ? {} : { ...raw }
}

function initialValue(field: any, formData: Record<string, any>): any {
    const hasExplicit = Object.prototype.hasOwnProperty.call(formData, field.name)
    const fieldHasDefault = typeof field.default !== 'undefined' && field.default !== null && field.default !== ''

    if (BOOLEAN_FIELD_TYPES.includes(field.type)) {
        if (!isBlank(hasExplicit ? formData[field.name] : undefined)) {
            return formData[field.name]
        }

        return fieldHasDefault ? field.default : (field.falseValue ?? '0')
    }

    if (field.type === 'translatable') {
        return translatableValue(field, hasExplicit ? formData[field.name] : field.default)
    }

    if (field.type === 'tags') {
        return normalizeTags(hasExplicit ? formData[field.name] : field.default)
    }

    if (field.type === 'repeater') {
        return repeaterValue(field, hasExplicit ? formData[field.name] : field.default)
    }

    if (hasExplicit && !(holdsList(field) && isBlank(formData[field.name]))) {
        return formData[field.name]
    }

    if (fieldHasDefault) {
        return field.default
    }

    return holdsList(field) ? [] : ''
}

function translatableValue(field: Field, value: any): Record<string, any> {
    const locales = (field.locales ?? []).map((locale) => locale.value)

    if (typeof value === 'string' && value !== '') {
        return Object.fromEntries(locales.map((locale) => [locale, locale === (field.defaultLocale ?? locales[0]) ? value : '']))
    }

    const given = value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {}

    return Object.fromEntries(locales.map((locale) => [locale, given[locale] ?? '']))
}

function repeaterValue(field: Field, value: any): any {
    if (Array.isArray(value) && value.length > 0) {
        return value
    }

    return minimumRepeaterRows(field)
}

function emptyFileValue(field: Field & { multiple?: boolean }): any {
    return field.multiple === true ? [] : ''
}

function emptyRemoveFlag(field: Field): boolean | string[] {
    return Array.isArray(field.currentFiles) && field.currentFiles.length > 0 ? [] : false
}

function buildFormData(overrides: Record<string, any> = {}): Record<string, any> {
    const formData: Record<string, any> = { ...schemaDefaults(), ...overrides }

    fields.forEach((field: any) => {
        if (!field?.name) {
            return
        }

        if (!carriesValue(field)) {
            delete formData[field.name]

            return
        }

        formData[field.name] = field.type === 'file' ? emptyFileValue(field) : initialValue(field, formData)

        if (field.removeFlag) {
            formData[field.removeFlag] = emptyRemoveFlag(field)
        }
    })

    return formData
}

const form: any = props.transport === 'http'
    ? useHttpForm(buildFormData(props.defaults), { submitter: props.submitter, errorAdapter: props.errorAdapter })
    : useForm(buildFormData(props.defaults))

const stepParam = props.stepParam === false ? undefined : (props.stepParam || props.schema.stepParam || undefined)

const storageKey = rememberKey(props.remember, props.schema.id, stepParam)

const remembered = rememberedFieldNames(props.schema.fields)

const restored = takeRemembered(storageKey, remembered, stepParam)

const requestedStep = readStepParam(stepParam)

const writeStepParam = useStepParamWriter()

Object.entries(restored?.values ?? {}).forEach(([name, value]) => {
    form[name] = value
})

const currentStep = ref<string | undefined>(restored?.step)

let forgottenState: string | null = null

function rememberedState() {
    return {
        values: Object.fromEntries(remembered.map((name) => [name, form[name]])),
        step: currentStep.value,
    }
}

if (storageKey) {
    watch(rememberedState, (state) => {
        if (JSON.stringify(state) === forgottenState) {
            return
        }

        forgottenState = null
        writeRemembered(storageKey, state)
    }, { deep: true })
}

watch(() => JSON.stringify(props.defaults ?? {}), () => {
    const data = buildFormData(props.defaults)

    Object.entries(data).forEach(([key, value]) => {
        form[key] = value
    })

    if (typeof form.defaults === 'function') {
        form.defaults(data)
    }

    form.clearErrors?.()
})

function resolvedMethod(): FormMethod {
    const method = (props.method ?? props.schema.method ?? 'post').toLowerCase()

    return ['get', 'post', 'put', 'patch', 'delete'].includes(method) ? method as FormMethod : 'post'
}

function isBlankQueryValue(value: any): boolean {
    return isBlank(value) || (Array.isArray(value) && value.length === 0)
}

function withoutBlanks(data: Record<string, any>): Record<string, any> {
    return Object.fromEntries(Object.entries(data).filter(([, value]) => !isBlankQueryValue(value)))
}

function currentPath(): string {
    return typeof window === 'undefined' ? '' : window.location.pathname
}

function withoutHidden(data: Record<string, any>): Record<string, any> {
    return withoutHiddenValues(props.schema.fields, data)
}

function transformWith(own: FormTransform): void {
    form.transform((data: Record<string, any>) => {
        const transformed = own(withoutHidden(data))

        return props.transform ? props.transform(transformed) : transformed
    })
}

function withErrorBag(options: Record<string, any>): Record<string, any> {
    return props.schema.errorBag ? { errorBag: props.schema.errorBag, ...options } : options
}

function submitInertia(method: FormMethod, action: string, visitOptions: Record<string, any>) {
    const options = withErrorBag(visitOptions)

    if (method === 'get') {
        transformWith(withoutBlanks)

        return form.get(action || currentPath(), { preserveState: true, preserveScroll: true, ...options })
    }

    if (SPOOFED_METHODS.includes(method) && carriesFiles(form.data())) {
        transformWith((data) => ({ ...data, _method: method }))

        return form.post(action, options)
    }

    transformWith((data) => data)

    return form[method](action, options)
}

const shouldResetOnSuccess = computed(() => props.resetOnSuccess ?? props.schema.resetOnSuccess === true)

function clearFiles(): void {
    fields.forEach((field: any) => {
        if (field?.name && field.type === 'file') {
            form[field.name] = emptyFileValue(field)
        }

        if (field?.name && field.type === 'repeater') {
            form[field.name] = withoutPickedFiles(field, form[field.name])
        }

        if (field?.removeFlag) {
            form[field.removeFlag] = emptyRemoveFlag(field)
        }
    })
}

function forgetAfterSuccess(): void {
    if (!storageKey) {
        return
    }

    forgottenState = JSON.stringify(rememberedState())
    forgetRemembered(storageKey)
}

function afterSuccess(): void {
    if (shouldResetOnSuccess.value) {
        form.reset?.()
        form.clearErrors?.()
    }

    clearFiles()
    forgetAfterSuccess()
}

function successHandler(options: Record<string, any> | undefined): (...args: any[]) => void {
    return (...args: any[]) => {
        afterSuccess()

        if (typeof options?.onSuccess === 'function') {
            options.onSuccess(...args)

            return
        }

        emit('success')
    }
}

const RECAPTCHA_TIMEOUT = 10000

function tokenWithin(request: Promise<string | null>): Promise<string | null> {
    let timer: ReturnType<typeof setTimeout> | undefined

    const timeout = new Promise<null>((resolve) => {
        timer = setTimeout(() => resolve(null), RECAPTCHA_TIMEOUT)
    })

    return Promise.race([request, timeout]).finally(() => clearTimeout(timer))
}

async function fetchRecaptchaToken(field: Field): Promise<void> {
    const name = field.name as string
    const merged: Record<string, any> = { ...field, ...(props.fieldOverrides?.[name] ?? {}) }
    const recaptcha = useRecaptcha({ siteKey: merged.siteKey ?? '', action: merged.action ?? 'submit' })

    if (!recaptcha.isLoaded()) {
        return
    }

    const token = await tokenWithin(recaptcha.execute())

    if (token) {
        form[name] = token
    }
}

let pendingTokens: Promise<unknown> | null = null

const submitForm = () => {
    const visibleRecaptchas = [...visibleFields.value].filter((field: Field) => field?.type === 'recaptcha' && typeof field.name === 'string' && field.name !== '')

    if (visibleRecaptchas.length === 0) {
        return sendForm()
    }

    if (pendingTokens) {
        return pendingTokens
    }

    pendingTokens = Promise.all(visibleRecaptchas.map(fetchRecaptchaToken))
        .then(sendForm)
        .finally(() => {
            pendingTokens = null
        })

    return pendingTokens
}

const sendForm = () => {
    const method = resolvedMethod()
    const action = props.action ?? props.schema.action
    const options: Record<string, any> = {
        onError: () => emit('error'),
        ...(props.options ?? {}),
        onSuccess: successHandler(props.options),
    }
    const onError = options.onError

    options.onError = (...args: any[]) => {
        void wizard.value?.jumpToFirstError()

        return onError(...args)
    }

    if (props.transport === 'http') {
        form.transform(withoutHidden)

        return form[method](action, options)
    }

    return submitInertia(method, action, options)
}

const shouldSubmitOnChange = computed(() => props.submitOnChange ?? props.schema.submitOnChange === true)

let pendingSubmit: ReturnType<typeof setTimeout> | undefined

function scheduleSubmit(): void {
    clearTimeout(pendingSubmit)

    pendingSubmit = setTimeout(submitForm, props.submitDelay ?? DEFAULT_SUBMIT_DELAY)
}

onBeforeUnmount(() => clearTimeout(pendingSubmit))

function handleFieldChange(field: string, value: any): void {
    props.onFieldChange?.(field, value, form)

    if (shouldSubmitOnChange.value) {
        scheduleSubmit()
    }
}

function namesOf(field: Field): string[] {
    return [field?.name, field?.removeFlag].filter((name): name is string => typeof name === 'string' && name !== '')
}

function owns(name: string, key: string): boolean {
    return key === name || key.startsWith(`${name}.`) || key.startsWith(`${name}[`)
}

function ownerOf(key: string): Field | undefined {
    return fields.find((field: Field) => namesOf(field).some((name) => owns(name, key)))
}

const visibleFields = computed(() => new Set(visibleValueFields(props.schema.fields, conditionData(formValues(form), fields))))

function firstMessage(message: any): string {
    return Array.isArray(message) ? String(message[0]) : String(message)
}

function labelled(field: Field, message: string): string {
    return typeof field.label === 'string' && field.label !== '' ? `${field.label}: ${message}` : message
}

const formErrors = computed<Record<string, string>>(() => {
    const errors: Record<string, any> = form.errors ?? {}

    return Object.fromEntries(
        Object.entries(errors)
            .filter(([, message]) => !isBlank(message))
            .flatMap(([key, message]) => {
                const owner = ownerOf(key)

                if (!owner) {
                    return [[key, firstMessage(message)]]
                }

                return visibleFields.value.has(owner) ? [] : [[key, labelled(owner, firstMessage(message))]]
            }),
    )
})

const hasFormErrors = computed(() => Object.keys(formErrors.value).length > 0)

const slots = useSlots()

provide(buttonEventKey, (event: string, field: string | undefined, values: any) => {
    emit('button', event, {
        field,
        form,
        ...(values && values !== form ? { row: values } : {}),
    })
})

const steps = computed(() => props.schema.fields
    .filter((field) => field.type === 'step')
    .map((field, index) => ({ ...field, name: field.name || `step-${index + 1}` })))

const usesSteps = computed(() => steps.value.length > 0)

const fieldsBesideSteps = computed(() => props.schema.fields.filter((field) => field.type !== 'step' && field.type !== 'submit'))

const submitField = computed(() => props.schema.fields.find((field) => field.type === 'submit'))

const stepSlotNames = computed(() => Object.keys(slots).filter((name) => name.startsWith('step-')))

const wizard = ref<InstanceType<typeof FormWizard> | null>(null)

function syncStepParam(step: string | undefined): void {
    if (stepParam && step) {
        writeStepParam(stepParam, step)
    }
}

watch(currentStep, syncStepParam)

onMounted(() => syncStepParam(wizard.value?.currentStepName))

function validateStep(names: string[]) {
    return validatePrecognitively(resolvedMethod(), props.action ?? props.schema.action, form.data(), names)
}

function onSubmit(): void {
    if (usesSteps.value && wizard.value && !wizard.value.isLast) {
        void wizard.value.next()

        return
    }

    submitForm()
}

defineExpose({ submit: submitForm, form, formErrors, wizard })
</script>

<template>
    <form
        :id="formId"
        :class="schema.formClass || ''"
        @submit.prevent="onSubmit"
    >
        <template v-if="hasFormErrors">
            <slot v-if="slots['form-errors']" name="form-errors" :errors="formErrors" />
            <div
                v-else
                role="alert"
                class="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
                data-form-errors
            >
                <p v-for="(message, key) in formErrors" :key="key">{{ message }}</p>
            </div>
        </template>

        <FormWizard
            v-if="usesSteps"
            ref="wizard"
            :steps="steps"
            :extra-fields="fieldsBesideSteps"
            :all-fields="fields"
            :form="form"
            :submit-field="submitField"
            :columns="columns ?? schema.columns ?? 1"
            :on-field-change="onFieldChange || shouldSubmitOnChange ? handleFieldChange : undefined"
            :field-overrides="fieldOverrides"
            :validate-step="schema.validateSteps ? validateStep : undefined"
            :initial-step="currentStep"
            :requested-step="requestedStep"
            @step-change="currentStep = $event"
        >
            <template v-for="name in stepSlotNames" :key="name" #[name]="scope">
                <slot :name="name" v-bind="scope" />
            </template>
        </FormWizard>

        <FormRenderer
            v-else
            :columns="columns ?? schema.columns ?? 1"
            :layout-from-form="[schema.formClass].flat().filter(Boolean).length > 0"
            :fields="schema.fields"
            :form="form"
            :on-field-change="onFieldChange || shouldSubmitOnChange ? handleFieldChange : undefined"
            :field-overrides="fieldOverrides"
        />
    </form>
</template>
