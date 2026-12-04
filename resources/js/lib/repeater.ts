import type { Field } from '../types/form-builder'
import { carriesValue, flattenFields, holdsList } from './fields'

export function emptyRowValue(field: Field): any {
    if (field.type === 'repeater') {
        return minimumRepeaterRows(field)
    }

    return holdsList(field) ? [] : null
}

export function blankRepeaterRow(fields: Field[] = []): Record<string, any> {
    const row: Record<string, any> = {}

    for (const field of flattenFields(fields)) {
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

function holdsFiles(field: Field): boolean {
    return flattenFields(field.fields).some((subField) => subField.type === 'file' || (subField.type === 'repeater' && holdsFiles(subField)))
}

export function withoutPickedFiles(field: Field, value: any): any {
    if (!Array.isArray(value) || !holdsFiles(field)) {
        return value
    }

    return value.map((row) => {
        if (row === null || typeof row !== 'object' || Array.isArray(row)) {
            return row
        }

        const cleared: Record<string, any> = { ...row }

        for (const subField of flattenFields(field.fields)) {
            if (!subField.name || !Object.prototype.hasOwnProperty.call(cleared, subField.name)) {
                continue
            }

            if (subField.type === 'file') {
                cleared[subField.name] = emptyRowValue(subField)
            }

            if (subField.type === 'repeater') {
                cleared[subField.name] = withoutPickedFiles(subField, cleared[subField.name])
            }
        }

        return cleared
    })
}
