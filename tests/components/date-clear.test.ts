import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import Form from '../../resources/js/components/Form.vue'
import DateField from '../../resources/js/components/Fields/DateField.vue'
import { DatePicker } from '../../resources/js/components/ui/date-picker'

const CLEAR = 'button[data-date-clear]'

beforeAll(() => {
    vi.stubGlobal('ResizeObserver', class {
        observe(): void {}
        unobserve(): void {}
        disconnect(): void {}
    })
})

afterEach(() => {
    document.body.innerHTML = ''
})

const mountField = (props: Record<string, unknown>) => mount(DateField, {
    attachTo: document.body,
    props: { name: 'due_on', modelValue: '2026-12-24', ...props },
})

describe('clearing a date field', () => {
    it('empties an optional date without opening the calendar', async () => {
        const wrapper = mountField({ rules: ['nullable', 'date'] })

        await wrapper.get(CLEAR).trigger('click')
        await flushPromises()

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
        expect(wrapper.get<HTMLInputElement>('input[name="due_on"]').element.value).toBe('')
        expect(wrapper.find(CLEAR).exists()).toBe(false)
        expect(document.body.querySelector('button[data-date]')).toBeNull()
    })

    it('empties the date and the time together', async () => {
        const wrapper = mountField({ enableTime: true, modelValue: '2026-12-24 14:30' })

        await wrapper.get(CLEAR).trigger('click')

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([null])
    })

    it('moves the focus back to the date button', async () => {
        const wrapper = mountField({ id: 'due_on' })

        wrapper.get<HTMLButtonElement>(CLEAR).element.focus()
        await wrapper.get(CLEAR).trigger('click')

        expect(document.activeElement).toBe(wrapper.get('button[aria-haspopup="dialog"]').element)
    })

    it('leaves a standalone picker without a cross unless asked', () => {
        expect(mount(DatePicker, { props: { modelValue: '2026-12-24' } }).find(CLEAR).exists()).toBe(false)
        expect(mount(DatePicker, { props: { modelValue: '2026-12-24', clearable: true } }).find(CLEAR).exists()).toBe(true)
    })

    it('empties both ends of a range', async () => {
        const wrapper = mountField({ range: true, modelValue: { start: '2026-12-24', end: null } })

        await wrapper.get(CLEAR).trigger('click')

        expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual([{ start: null, end: null }])
        expect(wrapper.find(CLEAR).exists()).toBe(false)
    })

    it.each([
        ['an empty field', { modelValue: '' }],
        ['a required field', { rules: ['required', 'date'] }],
        ['a field marked as required', { markRequired: true }],
        ['a disabled field', { disabled: true }],
        ['a readonly field', { readonly: true }],
        ['a field with clearable off', { clearable: false }],
    ])('shows no cross on %s', (_, props) => {
        expect(mountField(props).find(CLEAR).exists()).toBe(false)
    })

    it('shows the cross on a required field that is explicitly clearable', () => {
        expect(mountField({ rules: ['required'], clearable: true }).find(CLEAR).exists()).toBe(true)
    })

    it('empties the value in a form without submitting it', async () => {
        const submit = vi.fn((event: Event) => event.preventDefault())
        const wrapper = mount(Form, {
            attachTo: document.body,
            props: {
                schema: {
                    schemaVersion: '1.6',
                    action: '/',
                    method: 'post',
                    defaults: { due_on: '2026-12-24' },
                    fields: [{ name: 'due_on', type: 'date', rules: ['nullable', 'date'] }],
                },
            },
        })
        wrapper.get('form').element.addEventListener('submit', submit)

        await wrapper.get(CLEAR).trigger('click')
        await flushPromises()

        expect(submit).not.toHaveBeenCalled()
        expect(wrapper.get<HTMLInputElement>('input[name="due_on"]').element.value).toBe('')
    })
})
