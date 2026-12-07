import type { FormTheme } from '../lib/theme'
import type { DisabledDate } from '../lib/dates'
import type { FormColumns } from '../lib/layout'

export type { DisabledDate } from '../lib/dates'
export type { FormColumns, FormLayout } from '../lib/layout'
export type { FormTheme } from '../lib/theme'
export type { FieldSlotProps, InputSlotProps } from '../lib/field-slots'
export type { FormMessages, FormMessagesConfig } from '../lib/messages'
export type {
    HttpFormErrorAdapter,
    HttpFormMethod,
    HttpFormOptions,
    HttpFormRequest,
    HttpFormSubmitter,
} from '../composables/useHttpForm'

export type FieldValue =
    | string
    | number
    | boolean
    | Array<string | number>
    | { start?: string | null; end?: string | null }
    | null

export type WysiwygEditorOptions = Record<string, any>

export interface FieldOption {
    value: string | number
    label: string
    group?: string
    code?: string
    separator?: boolean
    help?: string
    description?: string
    disabled?: boolean
    href?: string
    linkLabel?: string
    target?: string
}

export interface LocaleOption {
    value: string
    label: string
}

export interface FieldVisibility {
    field: string
    values: string[]
    also?: Array<{ field: string; values: string[] }>
}

export interface Field {
    name?: string
    type?: string
    label?: string
    condition?: string
    when?: FieldVisibility
    rules?: string[]
    help?: string
    helpText?: string
    markRequired?: boolean
    fullWidth?: boolean
    placeholder?: string
    readonly?: boolean
    disabled?: boolean
    className?: string
    wrapperClassName?: string
    inputClassName?: string
    theme?: Partial<FormTheme>
    modelValue?: FieldValue
    default?: FieldValue
    error?: string | string[]
    options?: Record<string, string> | Array<FieldOption> | Array<string | number> | WysiwygEditorOptions
    optionOrder?: Array<string | number>
    dependentOptions?: { field: string; options: Record<string, Array<unknown>> | Array<Array<unknown>> }
    uniqueInRepeater?: boolean
    fields?: Field[]
    attrs?: Record<string, unknown>
    append?: string
    prepend?: string
    tooltip?: string
    format?: string
    locale?: string
    timezone?: string
    serverTimezone?: string
    title?: string
    description?: string
    currentUrl?: string
    currentName?: string
    preview?: boolean
    removeFlag?: string
    hideLabel?: boolean
    stored?: boolean
    currency?: string
    decimals?: number
    locales?: LocaleOption[]
    defaultLocale?: string
    requiredLocales?: string[]
    field?: Field
    display?: 'tabs' | 'stacked'
    disabledWeekdays?: number[]
    disabledDates?: DisabledDate[]
    columns?: FormColumns
    columnSpan?: number | 'full'
    columnWidth?: string
    linkTarget?: string
    currentFiles?: CurrentFile[]
    emails?: boolean
    suggestionsUrl?: string
    searchUrl?: string
    minSearchLength?: number
    selected?: { value: string | number; label: string; code?: string } | null
    optionCode?: string
    profile?: string
    features?: string[]
    touch?: boolean
    minuteStep?: number
    hourFrom?: number
    hourTo?: number
    tiles?: boolean
    optionColumns?: Array<{ key: string; label: string }>
    selectAll?: boolean
    charset?: string
    uppercase?: boolean
    suggestions?: string[]
    rows?: number
    content?: string
    expression?: string
    labelExpression?: string
    disabledIf?: string
    emit?: string
    checkboxLabel?: string
    value?: string | number | boolean
    falseValue?: string | number | boolean
    maxlength?: number
    minlength?: number
    autocomplete?: boolean | string
    min?: number | string
    max?: number | string
    step?: number | string
    stepper?: boolean
    incrementLabel?: string
    decrementLabel?: string
    multiple?: boolean
    searchable?: boolean
    clearable?: boolean
    clearLabel?: string
    choosePlaceholder?: string
    searchPlaceholder?: string
    noResultsLabel?: string
    optionLabel?: string
    optionValue?: string
    inline?: boolean
    buttons?: boolean
    linksInNewTab?: boolean
    range?: boolean
    enableTime?: boolean
    minDate?: string
    maxDate?: string
    minDateFrom?: string
    maxDateFrom?: string
    weekStartsOn?: number
    accept?: string[]
    table?: boolean
    itemLabel?: string
    addable?: boolean
    deletable?: boolean
    reorderable?: boolean
    addActionLabel?: string
    keyLabel?: string
    valueLabel?: string
    keyPlaceholder?: string
    valuePlaceholder?: string
    maskedKeyPattern?: string
    maskedValuePlaceholder?: string
    editableKeys?: boolean
    editableValues?: boolean
    readonlyValueKeys?: string[]
    editor?: string
    variant?: string
    labelHtml?: string
    ariaLabel?: string
    icon?: string
    confirmTitle?: string
    confirmMessage?: string
    cancelLabel?: string
    deleteUrl?: string
}

export interface CurrentFile {
    key: string
    name: string
    size?: number
    url?: string
}

export type TForm = Record<string, FieldValue>

export interface FormSchema {
    schemaVersion?: string
    id?: string
    method: 'get' | 'post' | 'put' | 'patch' | 'delete' | 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
    action: string
    formClass?: string | string[]
    defaults: TForm
    fields: Field[]
    theme?: Partial<FormTheme>
    format?: string
    locale?: string
    resetOnSuccess?: boolean
    submitOnChange?: boolean
    validateSteps?: boolean
    stepParam?: string
    errorBag?: string
    columns?: FormColumns
}
