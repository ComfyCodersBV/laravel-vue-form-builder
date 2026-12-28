<script setup lang="ts">
import BaseField from './BaseField.vue';
import { useDescribedBy } from '../../lib/described-by';
import { useFieldListeners } from '../../lib/listeners';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { computed } from 'vue';
import { useFieldId } from '../../lib/field-id';
import type { Field } from '../../types/form-builder'
import { withDecimalPoint } from '../../lib/money';
import { cn } from '../../lib/utils';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { Info, Minus, Plus } from '@lucide/vue';
import { useFormMessages } from '../../lib/messages'

const messageContext = useFormMessages()

interface NumberFieldProps extends Field {
    autocomplete?: string
    min?: number
    max?: number
    prepend?: string
    append?: string
    tooltip?: string
    step?: number | string
    stepper?: boolean
    decrementLabel?: string
    incrementLabel?: string
}

const props = withDefaults(defineProps<NumberFieldProps>(), {
    autocomplete: undefined,
    className: undefined,
    disabled: false,
    error: undefined,
    label: undefined,
    max: undefined,
    min: undefined,
    modelValue: '',
    name: undefined,
    placeholder: undefined,
    readonly: false,
    prepend: undefined,
    append: undefined,
    tooltip: undefined,
    step: 1,
    stepper: false,
    decrementLabel: undefined,
    incrementLabel: undefined,
})

const emit = defineEmits<{ 'update:modelValue': [string | number] }>()

const model = computed<string | number>({
  get: () => (props.modelValue as any),
  set: (v) => emit('update:modelValue', v as any),
})

const hasPrepend = computed(() => !!props.prepend)
const hasAppend = computed(() => !!props.append)
const hasTooltip = computed(() => !!props.tooltip)
const hasRight = computed(() => hasAppend.value || hasTooltip.value)

const stepValue = computed(() => {
    const parsed = parseFloat(String(props.step ?? 1))

    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
})

const stepDecimals = computed(() => {
    const raw = String(props.step ?? '')
    const dotIndex = raw.indexOf('.')

    return dotIndex === -1 ? 0 : raw.length - dotIndex - 1
})

function round(value: number) {
    return Number(value.toFixed(stepDecimals.value))
}

function adjust(delta: number) {
    if (props.disabled || props.readonly) {
        return
    }

    const current = parseFloat(String(model.value)) || 0
    let next = round(current + delta)

    if (props.min !== undefined && next < props.min) {
        next = props.min
    }

    if (props.max !== undefined && next > props.max) {
        next = props.max
    }

    model.value = next
}

function decrement() {
    adjust(-stepValue.value)
}

function increment() {
    adjust(stepValue.value)
}

function rightRoundClass() {
    return hasRight.value ? 'rounded-r-none border-r-0' : ''
}

function leftRoundClass() {
    return hasPrepend.value ? 'rounded-l-none border-l-0' : ''
}

const NUMBER = /^-?\d*\.?\d*$/
const THOUSANDS = /^-?\d{1,3}(\.\d{3})+$/
const UNFINISHED_THOUSANDS = /^-?\d{1,3}(\.\d{3})+\.\d{0,3}$/

let typedWithDot: string | null = null
let inserting = false

function insert(input: HTMLInputElement, text: string, start: number, end: number) {
    inserting = true
    input.setSelectionRange(start, end)

    if (typeof document.execCommand === 'function') {
        document.execCommand('insertText', false, text)
        inserting = false

        return
    }

    input.setRangeText(text, start, end, 'end')
    input.dispatchEvent(new Event('input', { bubbles: true }))
    inserting = false
}

function onBeforeInput(e: InputEvent) {
    if (inserting || !e.data || e.defaultPrevented || !e.cancelable) {
        return
    }

    const input = e.target as HTMLInputElement
    const value = input.value
    const start = input.selectionStart ?? value.length
    const end = input.selectionEnd ?? start
    const typed = withDecimalPoint(e.data, messageContext.value.locale)
    const next = value.slice(0, start) + typed + value.slice(end)
    const dotsAreTyped = value === typedWithDot && start === value.length

    if (typed !== e.data) {
        typedWithDot = null
        e.preventDefault()

        if (dotsAreTyped && THOUSANDS.test(value)) {
            insert(input, value.split('.').join('') + typed, 0, end)

            return
        }

        if (NUMBER.test(next)) {
            insert(input, typed, start, end)
        }

        return
    }

    const continuesThousands = dotsAreTyped
        && UNFINISHED_THOUSANDS.test(next)
        && withDecimalPoint(',', messageContext.value.locale) === '.'

    if (!NUMBER.test(next) && !continuesThousands) {
        e.preventDefault()

        return
    }

    typedWithDot = e.data === '.' || dotsAreTyped ? next : null
}

function onCompositionEnd(e: CompositionEvent) {
    const { value } = e.target as HTMLInputElement
    const converted = withDecimalPoint(value, messageContext.value.locale)

    if (converted !== value && !value.includes('.') && NUMBER.test(converted)) {
        model.value = converted
    }
}

defineOptions({ inheritAttrs: false });

const { listeners, wrapperAttrs } = useFieldListeners();

const describedBy = useDescribedBy(() => ({
    name: props.name,
    help: props.help,
    helpText: props.helpText,
    error: props.error,
    extra: [listeners()['aria-describedby']],
}));

const inputId = useFieldId(() => props.name);
</script>

<template>
        <BaseField v-bind="{ ...wrapperAttrs(), label, name, error, className, help, theme }">
            <div class="flex w-full">
            <span
                v-if="prepend"
                class="inline-flex items-center rounded-l-md border border-input bg-muted px-3 text-sm text-muted-foreground"
            >
                {{ prepend }}
            </span>

                <Button
                    v-if="stepper"
                    type="button"
                    variant="outline"
                    size="icon"
                    class="shrink-0 rounded-md rounded-r-none border-r-0"
                    :disabled="disabled || readonly"
                    :aria-label="decrementLabel ?? messageContext.messages.decrement"
                    @click="decrement"
                >
                    <Minus class="size-4" />
                </Button>

                <Input
                    v-bind="listeners()"
                    :aria-describedby="describedBy"
                    type="text"
                    inputmode="numeric"
                    v-model="model"
                    @beforeinput="onBeforeInput"
                    @compositionend="onCompositionEnd"
                    :id="inputId"
                    :name="name"
                    :autocomplete="autocomplete"
                    :placeholder="placeholder"
                    :disabled="disabled"
                    :readonly="readonly"
                    :class="cn('flex-1', stepper ? 'rounded-none text-center' : cn(leftRoundClass(), rightRoundClass()), inputClassName)"
                />

                <Button
                    v-if="stepper"
                    type="button"
                    variant="outline"
                    size="icon"
                    class="shrink-0 rounded-md rounded-l-none border-l-0"
                    :disabled="disabled || readonly"
                    :aria-label="incrementLabel ?? messageContext.messages.increment"
                    @click="increment"
                >
                    <Plus class="size-4" />
                </Button>

                <span
                    v-if="append"
                    :class="cn(
                        'inline-flex items-center border border-l-0 border-input bg-muted px-3 text-sm ' +
                        'text-muted-foreground', tooltip ? 'rounded-r-none' : 'rounded-r-md'
                    )"
                >
                    {{ append }}
                </span>

                <Tooltip v-if="tooltip">
                    <TooltipTrigger as-child>
                        <button
                            type="button"
                            :class="cn(
                                'inline-flex items-center border border-l-0 border-input bg-muted px-2 ' +
                                'text-muted-foreground', append ? '' : 'rounded-r-md'
                            )"
                        >
                            <Info class="size-4" />
                        </button>
                    </TooltipTrigger>
                    <TooltipContent>
                        {{ tooltip }}
                    </TooltipContent>
                </Tooltip>
            </div>
    </BaseField>
</template>
