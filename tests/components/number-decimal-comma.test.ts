import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import Form from '../../resources/js/components/Form.vue'
import { configureFormMessages, resetFormMessages } from '../../resources/js/lib/messages'

const mountNumber = (locale: string, value = '') => {
    configureFormMessages({ locale })

    const wrapper = mount(Form, {
        attachTo: document.body,
        props: {
            schema: {
                schemaVersion: '1.16',
                id: 'f',
                action: '/',
                method: 'post',
                defaults: { amount: value },
                fields: [{ name: 'amount', type: 'number', label: 'Amount' }],
            },
        },
    })

    return wrapper.find('input[name="amount"]').element as HTMLInputElement
}

const enter = (input: HTMLInputElement, data: string) => {
    const event = new InputEvent('beforeinput', { data, cancelable: true, bubbles: true })

    if (!input.dispatchEvent(event)) {
        return
    }

    input.setRangeText(data, input.selectionStart ?? 0, input.selectionEnd ?? 0, 'end')
    input.dispatchEvent(new Event('input', { bubbles: true }))
}

const type = (input: HTMLInputElement, text: string) => [...text].forEach((character) => enter(input, character))

describe('number field decimal comma', () => {
    afterEach(() => {
        resetFormMessages()
        document.body.innerHTML = ''
    })

    it('turns a typed comma into a decimal point', () => {
        const input = mountNumber('nl')

        type(input, '12,50')

        expect(input.value).toBe('12.50')
    })

    it.each([
        ['12,50', '12.50'],
        ['1.250,50', '1250.50'],
        ['-3,5', '-3.5'],
    ])('reads a pasted %s as %s', (pasted, expected) => {
        const input = mountNumber('nl')

        enter(input, pasted)

        expect(input.value).toBe(expected)
    })

    it('refuses a second decimal separator', () => {
        const input = mountNumber('nl')

        type(input, '1,2,3')

        expect(input.value).toBe('1.23')
    })

    it('replaces the selected value', () => {
        const input = mountNumber('nl', '9.75')
        input.setSelectionRange(0, 4)

        enter(input, '12,50')

        expect(input.value).toBe('12.50')
    })

    it('keeps refusing a comma in a locale with a decimal point', () => {
        const input = mountNumber('en')

        enter(input, '1,250')

        expect(input.value).toBe('')
    })
})
