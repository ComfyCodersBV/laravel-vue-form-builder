import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Form from '../../resources/js/components/Form.vue'

const schemaWith = (fields: Record<string, unknown>[]) => ({
    schemaVersion: '1.20',
    id: 'files',
    action: '/',
    method: 'post',
    defaults: {},
    fields,
})

const formOf = (wrapper: ReturnType<typeof mount>): any => (wrapper.vm as any).form

function pickFile(input: HTMLInputElement): void {
    const file = new File(['x'], 'a.png', { type: 'image/png' })

    Object.defineProperty(input, 'files', { value: [file], configurable: true })
    Object.defineProperty(input, 'value', { value: 'C:\\fakepath\\a.png', configurable: true, writable: true })
    input.dispatchEvent(new Event('input'))
    input.dispatchEvent(new Event('change'))
    delete (input as any).value
}

describe('file inputs', () => {
    it('never sets a picked file name back as the value of a file input', async () => {
        const wrapper = mount(Form, { props: { schema: schemaWith([{ name: 'avatar', type: 'file' }, { name: 'name', type: 'text' }]) } })
        const input = wrapper.find('input[type="file"]').element as HTMLInputElement

        pickFile(input)
        await nextTick()

        expect(formOf(wrapper).avatar).toBeInstanceOf(File)

        formOf(wrapper).avatar = ''
        await nextTick()
        formOf(wrapper).setError('avatar', 'Too large')
        await nextTick()

        expect(input.value).toBe('')
        expect(wrapper.find('input[type="file"]').attributes('value')).toBeUndefined()
    })

    it('never sets a picked file name back as the value of a file input in a repeater row', async () => {
        const wrapper = mount(Form, {
            props: {
                schema: schemaWith([{
                    name: 'rows',
                    type: 'repeater',
                    fields: [{ name: 'photo', type: 'file' }, { name: 'note', type: 'text' }],
                }]),
                defaults: { rows: [{ photo: null, note: '' }] },
            },
        })
        const input = wrapper.find('input[type="file"]').element as HTMLInputElement

        pickFile(input)
        await nextTick()

        expect(formOf(wrapper).rows[0].photo).toBeInstanceOf(File)

        formOf(wrapper).rows = [{ photo: null, note: 'kept' }]
        await nextTick()
        await nextTick()

        expect(input.value).toBe('')
    })
})
