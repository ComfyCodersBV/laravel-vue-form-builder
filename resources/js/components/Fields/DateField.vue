<script setup lang="ts">
import BaseField from './BaseField.vue'
import { useDescribedBy } from '../../lib/described-by'
import { useFieldListeners } from '../../lib/listeners'
import type { Field } from '../../types/form-builder'
import { DatePicker, TouchDatePicker } from '../ui/date-picker'
import { ref, watch, computed } from 'vue'
import { useFieldId } from '../../lib/field-id'
import type { DisabledDate } from '../../lib/dates'
import type { MarkedDate } from '../../lib/marked-dates'

interface DateFieldProps extends Field {
  enableTime?: boolean
  range?: boolean
  minDate?: string
  maxDate?: string
  minDateFrom?: string
  maxDateFrom?: string
  linkedMinDate?: string
  linkedMaxDate?: string
  weekStartsOn?: number
  weekNumbers?: boolean
  timezone?: string
  serverTimezone?: string
  disabledWeekdays?: number[]
  disabledDates?: DisabledDate[]
  markedDates?: MarkedDate[]
  markedDatesUrl?: string
  touch?: boolean
  minuteStep?: number
  hourFrom?: number
  hourTo?: number
  clearable?: boolean
}

const props = withDefaults(defineProps<DateFieldProps>(), {
  enableTime: false,
  range: false,
  minDate: undefined,
  maxDate: undefined,
  minDateFrom: undefined,
  maxDateFrom: undefined,
  linkedMinDate: undefined,
  linkedMaxDate: undefined,
  weekStartsOn: 0,
  weekNumbers: false,
  disabled: false,
  readonly: false,
  timezone: undefined,
  serverTimezone: undefined,
  disabledWeekdays: () => [],
  disabledDates: () => [],
  markedDates: () => [],
  markedDatesUrl: undefined,
  touch: false,
  minuteStep: 15,
  hourFrom: 0,
  hourTo: 23,
  clearable: undefined,
})

const isClearable = computed(() => props.clearable ?? !(props.markRequired || props.rules?.includes('required')))

const emit = defineEmits<{ 'update:modelValue': [any] }>()

const internal = ref<any>(props.modelValue ?? (props.range ? { start: null, end: null } : ''))

watch(() => props.modelValue, (v) => { internal.value = v }, { immediate: true })
watch(internal, (v) => emit('update:modelValue', v))

const singleValue = computed(() => typeof internal.value === 'string' ? internal.value : '')
const rangeStart = computed(() => (internal.value?.start ?? ''))
const rangeEnd = computed(() => (internal.value?.end ?? ''))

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
  <BaseField v-bind="wrapperAttrs()" :label="props.label" :name="props.name" :error="props.error" :help="props.help" :class-name="(props as any).className" :theme="props.theme">
    <TouchDatePicker
      v-bind="listeners()"
      :aria-describedby="describedBy"
      v-if="props.touch && !props.range"
      :id="inputId"
      :class="props.inputClassName"
      v-model="internal"
      :enable-time="props.enableTime"
      :placeholder="props.placeholder || undefined"
      :min-date="props.minDate"
      :max-date="props.maxDate"
      :linked-min-date="props.linkedMinDate"
      :linked-max-date="props.linkedMaxDate"
      :week-starts-on="props.weekStartsOn"
      :week-numbers="props.weekNumbers"
      :format="props.format || 'locale'"
      :locale="props.locale"
      :disabled="!!props.disabled"
      :readonly="!!props.readonly"
      :timezone="props.timezone"
      :server-timezone="props.serverTimezone"
      :disabled-weekdays="props.disabledWeekdays"
      :disabled-dates="props.disabledDates"
      :marked-dates="props.markedDates"
      :marked-dates-url="props.markedDatesUrl"
      :minute-step="props.minuteStep"
      :hour-from="props.hourFrom"
      :hour-to="props.hourTo"
      :label="props.label"
      :clearable="isClearable"
    />
    <DatePicker
      v-bind="listeners()"
      :aria-describedby="describedBy"
      v-else
      :id="inputId"
      :class="props.inputClassName"
      v-model="internal"
      :enable-time="props.enableTime"
      :placeholder="props.placeholder || undefined"
      :range="props.range"
      :min-date="props.minDate"
      :max-date="props.maxDate"
      :linked-min-date="props.linkedMinDate"
      :linked-max-date="props.linkedMaxDate"
      :week-starts-on="props.weekStartsOn"
      :week-numbers="props.weekNumbers"
      :format="props.format || 'locale'"
      :locale="props.locale"
      :disabled="!!props.disabled"
      :readonly="!!props.readonly"
      :timezone="props.timezone"
      :server-timezone="props.serverTimezone"
      :disabled-weekdays="props.disabledWeekdays"
      :disabled-dates="props.disabledDates"
      :marked-dates="props.markedDates"
      :marked-dates-url="props.markedDatesUrl"
      :clearable="isClearable"
    />

    <template v-if="props.name && !props.range">
      <input type="hidden" :name="props.name" :value="singleValue" />
    </template>
    <template v-else-if="props.name && props.range">
      <input type="hidden" :name="`${props.name}[start]`" :value="rangeStart" />
      <input type="hidden" :name="`${props.name}[end]`" :value="rangeEnd" />
    </template>
  </BaseField>
</template>