export interface SelectOption {
    value: string | number
    label: string
    group?: string
    code?: string
    disabled?: boolean
    separator?: boolean
}

export interface OptionGroup {
    label: string | null
    options: SelectOption[]
}

export type OptionsInput = Record<string, unknown> | Array<unknown>

function readProperty(item: Record<string, unknown>, key: string): unknown {
    if (key in item) {
        return item[key]
    }

    return undefined
}

function groupOf(item: Record<string, unknown>): string | undefined {
    return typeof item.group === 'string' && item.group !== '' ? item.group : undefined
}

function codeOf(item: Record<string, unknown>, key: string | undefined): string | undefined {
    if (!key) {
        return undefined
    }

    const code = readProperty(item, key)

    return (typeof code === 'string' || typeof code === 'number') && String(code) !== '' ? String(code) : undefined
}

function isRow(item: unknown): item is Record<string, unknown> {
    return typeof item === 'object' && item !== null && !Array.isArray(item)
}

function fromRow(item: unknown, labelKey: string, valueKey: string, codeKey?: string): SelectOption {
    if (!isRow(item)) {
        return { value: item as string | number, label: String(item) }
    }

    const row = item
    const group = groupOf(row)

    if (row.separator) {
        return { value: '', label: '', separator: true, disabled: true, ...(group ? { group } : {}) }
    }

    const option: SelectOption = {
        value: (readProperty(row, valueKey) ?? readProperty(row, 'value') ?? String(item)) as string | number,
        label: String(readProperty(row, labelKey) ?? readProperty(row, 'label') ?? String(item)),
    }
    const code = codeOf(row, codeKey)

    return {
        ...option,
        ...(group ? { group } : {}),
        ...(code ? { code } : {}),
        ...(row.disabled ? { disabled: true } : {}),
    }
}

export function isSelectable(option: SelectOption): boolean {
    return option.separator !== true && option.disabled !== true
}

export function toOptions(
    options: OptionsInput | undefined | null,
    labelKey: string,
    valueKey: string,
    order?: Array<string | number>,
    codeKey?: string,
): SelectOption[] {
    if (!options) {
        return []
    }

    if (Array.isArray(options)) {
        return options.map((item) => fromRow(item, labelKey, valueKey, codeKey))
    }

    const map = options as Record<string, unknown>
    const keys = Array.isArray(order) ? order.map(String).filter((key) => key in map) : Object.keys(map)
    const remaining = Object.keys(map).filter((key) => !keys.includes(key))

    return [...keys, ...remaining].map((value) => isRow(map[value])
        ? fromRow({ [valueKey]: value, ...(map[value] as Record<string, unknown>) }, labelKey, valueKey, codeKey)
        : { value, label: String(map[value]) })
}

export function withoutTakenValues(options: SelectOption[], taken: string[], own: Array<string | number>): SelectOption[] {
    if (taken.length === 0) {
        return options
    }

    const hidden = new Set(taken)
    const kept = new Set(own.map(String))

    return options.filter((option) => option.separator || kept.has(String(option.value)) || !hidden.has(String(option.value)))
}

export function groupOptions(options: SelectOption[]): OptionGroup[] {
    return options.reduce<OptionGroup[]>((groups, option) => {
        const label = option.group ?? null
        const last = groups[groups.length - 1]

        if (last && last.label === label) {
            last.options.push(option)

            return groups
        }

        groups.push({ label, options: [option] })

        return groups
    }, [])
}

export function hasGroups(options: SelectOption[]): boolean {
    return options.some((option) => option.group !== undefined)
}

export function codeWidth(options: SelectOption[]): number | null {
    const width = options.reduce((widest, option) => Math.max(widest, option.code?.length ?? 0), 0)

    return width > 0 ? width : null
}

export function plainText(html: string): string {
    if (!/[<&]/.test(html)) {
        return html
    }

    if (typeof DOMParser === 'undefined') {
        return html.replace(/<[^>]*>/g, '')
    }

    return new DOMParser().parseFromString(html, 'text/html').body.textContent ?? ''
}

const searchTexts = new WeakMap<SelectOption, string>()

function searchText(option: SelectOption, html: boolean): string {
    if (!html) {
        return [option.code, option.label].filter(Boolean).join(' ').toLowerCase()
    }

    const cached = searchTexts.get(option)

    if (cached !== undefined) {
        return cached
    }

    const text = [option.code, plainText(option.label)].filter(Boolean).join(' ').toLowerCase()

    searchTexts.set(option, text)

    return text
}

export function optionMatches(option: SelectOption, query: string, html = true): boolean {
    if (option.separator) {
        return query.trim() === ''
    }

    const text = searchText(option, html)

    return query.toLowerCase().split(/\s+/).filter(Boolean).every((term) => text.includes(term))
}

export interface DependentOptions {
    field: string
    options: Record<string, Array<unknown>> | Array<Array<unknown>>
}

const NO_OPTIONS: Array<unknown> = []

function dependentKey(value: unknown): string {
    if (typeof value === 'boolean') {
        return value ? '1' : '0'
    }

    return value === null || value === undefined ? '' : String(value)
}

export function dependentOptionsFor(dependent: DependentOptions, value: unknown): Array<unknown> {
    const options = (dependent.options as Record<string, Array<unknown>>)[dependentKey(value)]

    return Array.isArray(options) ? options : NO_OPTIONS
}
