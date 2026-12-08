import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Form from '../../resources/js/components/Form.vue'

const fruit = { 1: 'Apple', 2: 'Pear', 3: 'Cherry' }

const schemaWith = (rowFields: Array<Record<string, unknown>>, rows: Array<Record<string, unknown>>) => ({
    schemaVersion: '1.20',
    id: 'order',
    action: '/',
    method: 'post',
    defaults: { lines: rows },
    fields: [{ name: 'lines', type: 'repeater', fields: rowFields }],
})

const productSelect = (extra: Record<string, unknown> = {}) => ({
    name: 'product_id',
    type: 'select',
    searchable: true,
    uniqueInRepeater: true,
    options: fruit,
    ...extra,
})

async function open(row: number, name = 'product_id', prefix = 'order-lines'): Promise<void> {
    document.body.querySelector<HTMLButtonElement>(`button[id="${prefix}-${row}-${name}"]`)!.click()
    await flushPromises()
}

async function openPlain(row: number): Promise<void> {
    document.body.querySelector<HTMLButtonElement>(`button[id="order-lines-${row}-product_id"]`)!
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
    await flushPromises()
}

async function close(): Promise<void> {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
    await flushPromises()
}

function optionLabels(): string[] {
    const lists = document.body.querySelectorAll('.max-h-64')
    const list = lists[lists.length - 1]

    return Array.from(list?.querySelectorAll<HTMLButtonElement>('button') ?? []).map((button) => button.firstElementChild?.textContent?.trim() ?? '')
}

function groupLabels(): string[] {
    return Array.from(document.body.querySelectorAll('[data-select-group]')).map((group) => group.textContent?.trim() ?? '')
}

const formOf = (wrapper: ReturnType<typeof mount>): any => (wrapper.vm as any).form

describe('select unique in its repeater', () => {
    beforeEach(() => {
        vi.stubGlobal('ResizeObserver', class {
            observe(): void {}
            unobserve(): void {}
            disconnect(): void {}
        })
    })

    afterEach(() => {
        vi.unstubAllGlobals()
        document.body.innerHTML = ''
    })

    it('hides an option chosen in another row and keeps the own value', async () => {
        mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith([productSelect()], [{ product_id: '1' }, { product_id: '2' }, { product_id: '' }]) },
        })

        await open(0)
        expect(optionLabels()).toEqual(['Apple', 'Cherry'])
        await close()

        await open(2)
        expect(optionLabels()).toEqual(['Cherry'])
    })

    it('says a plain select has no options left once the other rows took them all', async () => {
        mount(Form, {
            attachTo: document.body,
            props: {
                schema: schemaWith(
                    [productSelect({ searchable: false })],
                    [{ product_id: '1' }, { product_id: '2' }, { product_id: '3' }, { product_id: '' }],
                ),
            },
        })

        await openPlain(0)
        expect(document.body.querySelector('[data-select-empty]')).toBeNull()
        await close()

        await openPlain(3)
        expect(document.body.querySelector('[data-select-empty]')?.textContent?.trim()).toBe('No options')
    })

    it('shows an option again once its row picks another one', async () => {
        const wrapper = mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith([productSelect()], [{ product_id: '1' }, { product_id: '' }]) },
        })

        await open(0)
        Array.from(document.body.querySelectorAll<HTMLButtonElement>('.max-h-64 button')).find((button) => button.textContent?.trim() === 'Pear')!.click()
        await flushPromises()

        expect(formOf(wrapper).lines[0].product_id).toBe('2')

        await open(1)
        expect(optionLabels()).toEqual(['Apple', 'Cherry'])
    })

    it('hides every value another row chose in a multiple select', async () => {
        mount(Form, {
            attachTo: document.body,
            props: {
                schema: schemaWith(
                    [productSelect({ searchable: false, multiple: true, options: { ...fruit, 4: 'Plum' } })],
                    [{ product_id: ['1', '2'] }, { product_id: ['3'] }],
                ),
            },
        })

        document.body.querySelectorAll<HTMLButtonElement>('button[aria-haspopup="dialog"]')[1].click()
        await flushPromises()

        expect(optionLabels()).toEqual(['Cherry', 'Plum'])
    })

    it('drops the heading of a group whose options are all taken', async () => {
        const options = [
            { id: '1', name: 'Apple', group: 'Fruit' },
            { id: '2', name: 'Carrot', group: 'Vegetables' },
            { id: '3', name: 'Leek', group: 'Vegetables' },
        ]

        mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith([productSelect({ options })], [{ product_id: '1' }, { product_id: '' }]) },
        })

        await open(1)

        expect(groupLabels()).toEqual(['Vegetables'])
        expect(optionLabels()).toEqual(['Carrot', 'Leek'])
    })

    it('ignores the value of a row whose select is hidden by its condition', async () => {
        mount(Form, {
            attachTo: document.body,
            props: {
                schema: schemaWith(
                    [
                        { name: 'kind', type: 'text' },
                        productSelect({ condition: 'kind === "fruit"' }),
                    ],
                    [{ kind: 'none', product_id: '1' }, { kind: 'fruit', product_id: '' }],
                ),
            },
        })

        await open(1)

        expect(optionLabels()).toEqual(['Apple', 'Pear', 'Cherry'])
    })

    it('hides nothing without the flag', async () => {
        mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith([productSelect({ uniqueInRepeater: false })], [{ product_id: '1' }, { product_id: '' }]) },
        })

        await open(1)

        expect(optionLabels()).toEqual(['Apple', 'Pear', 'Cherry'])
    })

    it('frees the option of a removed row', async () => {
        mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith([productSelect()], [{ product_id: '1' }, { product_id: '' }]) },
        })

        document.body.querySelector('[data-repeater-row]')!.querySelector<HTMLButtonElement>('button[aria-label]')!.click()
        await flushPromises()

        await open(0)
        expect(optionLabels()).toEqual(['Apple', 'Pear', 'Cherry'])
    })

    it('compares the rows of a nested repeater only with each other', async () => {
        mount(Form, {
            attachTo: document.body,
            props: {
                schema: {
                    ...schemaWith([], []),
                    defaults: { orders: [{ lines: [{ product_id: '1' }] }, { lines: [{ product_id: '2' }, { product_id: '' }] }] },
                    fields: [{ name: 'orders', type: 'repeater', fields: [{ name: 'lines', type: 'repeater', fields: [productSelect()] }] }],
                },
            },
        })

        await open(1, 'product_id', 'order-orders-1-lines')
        expect(optionLabels()).toEqual(['Apple', 'Cherry'])
    })

    it('reads a select inside a section and ignores a hidden section', async () => {
        const rowFields = [
            { name: 'kind', type: 'text' },
            { type: 'section', condition: 'kind === "fruit"', fields: [productSelect()] },
        ]

        mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith(rowFields, [{ kind: 'fruit', product_id: '1' }, { kind: 'none', product_id: '2' }, { kind: 'fruit', product_id: '' }]) },
        })

        await open(2)
        expect(optionLabels()).toEqual(['Pear', 'Cherry'])
    })

    it('hides taken options of a select that depends on another field', async () => {
        const rowFields = [
            { name: 'kind', type: 'text' },
            productSelect({ options: undefined, dependentOptions: { field: 'kind', options: { fruit: [{ id: '1', name: 'Apple' }, { id: '2', name: 'Pear' }, { id: '3', name: 'Cherry' }] } } }),
        ]

        mount(Form, {
            attachTo: document.body,
            props: { schema: schemaWith(rowFields, [{ kind: 'fruit', product_id: '3' }, { kind: 'fruit', product_id: '' }]) },
        })

        await open(1)
        expect(optionLabels()).toEqual(['Apple', 'Pear'])
    })

    it('reads the values of a multiple select given as option rows', async () => {
        mount(Form, {
            attachTo: document.body,
            props: {
                schema: schemaWith(
                    [productSelect({ searchable: false, multiple: true })],
                    [{ product_id: [{ id: 1, name: 'Apple' }] }, { product_id: [] }],
                ),
            },
        })

        document.body.querySelectorAll<HTMLButtonElement>('button[aria-haspopup="dialog"]')[1].click()
        await flushPromises()

        expect(optionLabels()).toEqual(['Pear', 'Cherry'])
    })
})
