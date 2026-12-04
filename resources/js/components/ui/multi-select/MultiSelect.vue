<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted } from 'vue'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { Button } from '../button'
import { Input } from '../input'
import { X, ChevronsUpDown } from '@lucide/vue'
import { cn } from '../../../lib/utils'
import { useFormMessages } from '../../../lib/messages'
import { codeWidth, groupOptions, optionMatches, type SelectOption } from '../../../lib/options'
import OptionContent from '../../Fields/OptionContent.vue'

export type Option = SelectOption

interface Props {
  modelValue?: Array<string | number>
  options: Option[]
  placeholder?: string
  disabled?: boolean
  readonly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => [],
  options: () => [],
  placeholder: undefined,
  disabled: false,
  readonly: false,
})

const emit = defineEmits<{ 'update:modelValue': [Array<string | number>] }>()

const messageContext = useFormMessages()
const messages = computed(() => messageContext.value.messages)

const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const contentWidth = ref<string>('auto')

onMounted(() => {
  if (triggerRef.value) contentWidth.value = `${triggerRef.value.getBoundingClientRect().width}px`
})

watch(open, (o) => {
  if (!o) return

  if (triggerRef.value) contentWidth.value = `${triggerRef.value.getBoundingClientRect().width}px`

  nextTick(() => requestAnimationFrame(() => searchWrapper.value?.querySelector('input')?.focus()))
})

const query = ref('')
const searchWrapper = ref<HTMLElement | null>(null)

const selected = computed<Array<string | number>>({
  get: () => (Array.isArray(props.modelValue) ? props.modelValue : []),
  set: (arr) => emit('update:modelValue', arr),
})
const selectedSet = computed(() => new Set(selected.value.map(String)))

const filtered = computed(() => {
  if (!query.value) return props.options
  const q = query.value.toLowerCase()
  return props.options.filter(o => optionMatches(o, query.value, false) || (!o.separator && String(o.value).toLowerCase().includes(q)))
})

const listCodeWidth = computed(() => codeWidth(props.options))

const filteredGroups = computed(() => groupOptions(filtered.value))

function toggleValue(val: string | number) {
  if (props.disabled || props.readonly) return
  if (props.options.some(o => !o.separator && o.disabled && String(o.value) === String(val))) return
  const set = new Set(selected.value.map(String))
  const key = String(val)
  if (set.has(key)) set.delete(key); else set.add(key)
  selected.value = Array.from(set)
}

function remove(val: string | number) {
  const set = new Set(selected.value.map(String))
  set.delete(String(val))
  selected.value = Array.from(set)
}

function clearAll() {
  selected.value = []
}

function labelFor(val: string | number) {
  const option = props.options.find(o => String(o.value) === String(val))

  if (!option) return String(val)

  return option.code ? `${option.code} ${option.label}` : option.label
}

defineOptions({ inheritAttrs: false })
</script>

<template>
  <Popover v-model:open="open">
    <PopoverTrigger as-child>
      <button
        v-bind="$attrs"
        ref="triggerRef"
        type="button"
        :disabled="props.disabled"
        :class="cn('flex min-h-10 w-full cursor-default flex-wrap items-center gap-1 rounded-md border border-input bg-background px-3 py-1 text-left text-sm outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50')"
      >
        <template v-if="selected.length">
          <span
            v-for="val in selected"
            :key="`chip-${String(val)}`"
            class="inline-flex items-center gap-1 rounded-full border border-input bg-muted px-2 py-0.5 text-xs"
          >
            {{ labelFor(val) }}
            <button
              type="button"
              class="ml-1 rounded hover:bg-accent/70"
              @click.stop="remove(val)"
              :aria-label="messages.remove"
              :disabled="props.disabled || props.readonly"
            >
              <X class="h-3.5 w-3.5" />
            </button>
          </span>
        </template>
        <span v-else class="text-muted-foreground">{{ props.placeholder ?? messages.select }}</span>
        <ChevronsUpDown class="ml-auto h-4 w-4 opacity-50" />
      </button>
    </PopoverTrigger>
    <PopoverContent align="start" :style="{ width: contentWidth }" class="p-2">
      <div ref="searchWrapper" class="flex items-center gap-2 pb-2 border-b">
        <Input v-model="query" :placeholder="messages.search" class="h-8" />
        <Button type="button" variant="outline" size="sm" class="rounded-md" @click="clearAll" :disabled="!selected.length">{{ messages.clearAll }}</Button>
      </div>
      <div class="max-h-64 overflow-auto pt-2">
        <div
          v-for="(group, groupIndex) in filteredGroups"
          :key="`group-${groupIndex}`"
          :role="group.label === null ? undefined : 'group'"
          :aria-label="group.label ?? undefined"
        >
          <div v-if="group.label !== null" class="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground" data-select-group>
            {{ group.label }}
          </div>
          <template v-for="(opt, optIndex) in group.options" :key="opt.separator ? `separator-${optIndex}` : String(opt.value)">
            <div v-if="opt.separator" role="separator" class="-mx-2 my-1 h-px bg-muted" data-select-separator></div>
            <button
              v-else
              type="button"
              class="flex w-full items-center justify-between rounded px-2 py-1.5 text-sm hover:bg-accent disabled:pointer-events-none disabled:opacity-50"
              :class="selectedSet.has(String(opt.value)) ? 'bg-accent' : ''"
              @click="toggleValue(opt.value)"
              :disabled="props.disabled || props.readonly || opt.disabled"
              :data-option-disabled="opt.disabled ? '' : undefined"
            >
              <OptionContent :option="opt" :code-width="listCodeWidth" label-class="truncate mr-2" />
              <span v-if="selectedSet.has(String(opt.value))" class="text-muted-foreground text-xs">{{ messages.selected }}</span>
            </button>
          </template>
        </div>
        <div v-if="!filtered.length" class="px-2 py-3 text-xs text-muted-foreground">{{ messages.noResults }}</div>
      </div>
    </PopoverContent>
  </Popover>
</template>
