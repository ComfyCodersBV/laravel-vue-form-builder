import type { InjectionKey } from 'vue'
import type { Field } from '../types/form-builder'
import { conditionData, meetsCondition } from './conditions'
import { carriesValue, flattenFields, holdsList } from './fields'

export type ValuesInOtherRows = (name: string, ownRow: object) => string[]

export const valuesInOtherRowsKey: InjectionKey<ValuesInOtherRows> = Symbol('form-builder-values-in-other-rows')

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

function pathTo(fields: Field[], name: string): Field[] | null {
    for (const field of fields) {
        if (field.type === 'section' || field.type === 'step') {
            const inner = pathTo(field.fields ?? [], name)

            if (inner) {
                return [field, ...inner]
            }

            continue
        }

        if (field.name === name) {
            return [field]
        }
    }

    return null
}

function chosenValue(item: unknown, valueKey: string): unknown {
    if (item === null || typeof item !== 'object') {
        return item
    }

    return (item as Record<string, unknown>)[valueKey]
}

function chosenValues(value: unknown, valueKey: string): string[] {
    const values = Array.isArray(value) ? value : [value]

    return values
        .map((item) => chosenValue(item, valueKey))
        .filter((item) => item !== null && item !== undefined && item !== '')
        .map(String)
}

export function uniqueSelectNames(fields: Field[]): string[] {
    return flattenFields(fields)
        .filter((field) => field.type === 'select' && field.uniqueInRepeater === true && Boolean(field.name))
        .map((field) => field.name!)
}

export function valuesInRows(
    rows: Record<string, any>[],
    fields: Field[],
    conditionFields: Field[],
    name: string,
): string[] {
    const path = pathTo(fields, name)

    if (!path) {
        return []
    }

    const field = path[path.length - 1]
    const valueKey = field.searchUrl ? 'value' : field.optionValue ?? 'id'

    return rows
        .filter((row) => {
            const data = conditionData({ ...row, $processing: false }, conditionFields)

            return path.every((field) => meetsCondition(field, data))
        })
        .flatMap((row) => chosenValues(row[name], valueKey))
}
