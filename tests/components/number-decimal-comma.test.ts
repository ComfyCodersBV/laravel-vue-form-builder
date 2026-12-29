import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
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

    it.each([
        ['1.250,50', '1250.50'],
        ['1.250.000,50', '1250000.50'],
        ['1.5,2', '1.52'],
    ])('reads a typed %s as %s', (typed, expected) => {
        const input = mountNumber('nl')

        type(input, typed)

        expect(input.value).toBe(expected)
    })

    it('never reads the decimals of a replaced value as thousands', () => {
        const input = mountNumber('nl')
        type(input, '1.5')
        input.value = '12.500'
        input.dispatchEvent(new Event('input', { bubbles: true }))
        input.setSelectionRange(6, 6)

        enter(input, ',')

        expect(input.value).toBe('12.500')
    })

    it('ignores the beforeinput event of its own insertion', () => {
        const input = mountNumber('nl')
        const insertText = vi.fn((_command: string, _showUi?: boolean, text = '') => {
            enter(input, text)

            return true
        })
        document.execCommand = insertText

        type(input, '12,500,')

        expect(input.value).toBe('12.500')
        expect(insertText).toHaveBeenCalledTimes(1)
        Reflect.deleteProperty(document, 'execCommand')
    })

    it('keeps the decimals when an input method adds a second separator', async () => {
        const input = mountNumber('nl')

        input.value = '12.500,'
        input.dispatchEvent(new Event('input', { bubbles: true }))
        input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: ',' }))
        await nextTick()

        expect(input.value).toBe('12.500,')
    })

    it('keeps the decimals when a second comma follows a converted one', () => {
        const input = mountNumber('nl')

        type(input, '12,500,')

        expect(input.value).toBe('12.500')
    })

    it('leaves the value alone when a listener already refused the input', () => {
        const input = mountNumber('nl')
        input.parentElement?.addEventListener('beforeinput', (event) => event.preventDefault(), { capture: true })

        enter(input, '12,50')

        expect(input.value).toBe('')
    })

    it('converts a comma from an input method after the composition', async () => {
        const input = mountNumber('nl')

        input.value = '12,5'
        input.dispatchEvent(new Event('input', { bubbles: true }))
        input.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: ',5' }))
        await nextTick()

        expect(input.value).toBe('12.5')
    })

    it('asks a phone for a keyboard with a decimal separator', () => {
        expect(mountNumber('nl').getAttribute('inputmode')).toBe('decimal')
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
