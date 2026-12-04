import type { Field } from '../types/form-builder'
import { carriesValue, holdsList } from './fields'

export function emptyRowValue(field: Field): any {
    return holdsList(field) ? [] : null
}

export function blankRepeaterRow(fields: Field[] = []): Record<string, any> {
    const row: Record<string, any> = {}

    for (const field of fields) {
        if (field.name && carriesValue(field)) {
            row[field.name] = field.default ?? emptyRowValue(field)
        }
    }

    return row
}

export function minimumRepeaterRows(field: Field): Record<string, any>[] {
    const min = Number(field.min ?? 0)

    return Array.from({ length: Number.isFinite(min) ? Math.max(0, min) : 0 }, () => blankRepeaterRow(field.fields))
}
