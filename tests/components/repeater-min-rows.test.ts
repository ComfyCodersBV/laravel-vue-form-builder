import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import Form from '../../resources/js/components/Form.vue'

const schemaWith = (repeater: Record<string, unknown>) => ({
    schemaVersion: '1.20',
    id: 'rows',
    action: '/',
    method: 'post',
    defaults: {},
    fields: [{
        name: 'rows',
        type: 'repeater',
        fields: [{ name: 'name', type: 'text' }, { name: 'photos', type: 'file', multiple: true }],
        ...repeater,
    }],
})

const formOf = (wrapper: ReturnType<typeof mount>): any => (wrapper.vm as any).form

describe('repeater minimum', () => {
    it('renders min empty rows when the value is empty', async () => {
        const wrapper = mount(Form, { props: { schema: schemaWith({ min: 2 }) } })
        await nextTick()

        expect(wrapper.findAll('[data-repeater-row]')).toHaveLength(2)
        expect(formOf(wrapper).rows).toEqual([{ name: null, photos: [] }, { name: null, photos: [] }])
    })

    it('keeps the given rows when there are any', async () => {
        const wrapper = mount(Form, { props: { schema: schemaWith({ min: 2 }), defaults: { rows: [{ name: 'Jane' }] } } })
        await nextTick()

        expect(wrapper.findAll('[data-repeater-row]')).toHaveLength(1)
        expect(formOf(wrapper).rows).toEqual([{ name: 'Jane' }])
    })

    it('renders no rows without a minimum', async () => {
        const wrapper = mount(Form, { props: { schema: schemaWith({}) } })
        await nextTick()

        expect(wrapper.findAll('[data-repeater-row]')).toHaveLength(0)
        expect(formOf(wrapper).rows).toEqual([])
    })

    it('fills the minimum again when the value is emptied', async () => {
        const wrapper = mount(Form, { props: { schema: schemaWith({ min: 1 }) } })
        await nextTick()

        formOf(wrapper).rows = []
        await nextTick()
        await nextTick()

        expect(wrapper.findAll('[data-repeater-row]')).toHaveLength(1)
        expect(formOf(wrapper).rows).toEqual([{ name: null, photos: [] }])
    })

    it('stays clean on load and after a reset', async () => {
        const wrapper = mount(Form, { props: { schema: schemaWith({ min: 2 }) } })
        await nextTick()

        expect(formOf(wrapper).isDirty).toBe(false)

        formOf(wrapper).rows[0].name = 'Jane'
        await nextTick()

        expect(formOf(wrapper).isDirty).toBe(true)

        formOf(wrapper).reset()
        await nextTick()
        await nextTick()

        expect(formOf(wrapper).isDirty).toBe(false)
        expect(formOf(wrapper).rows).toEqual([{ name: null, photos: [] }, { name: null, photos: [] }])
        expect(wrapper.findAll('[data-repeater-row]')).toHaveLength(2)
    })

    it('seeds the minimum rows of a nested repeater in a new row', async () => {
        const wrapper = mount(Form, {
            props: {
                schema: schemaWith({
                    fields: [
                        { name: 'name', type: 'text' },
                        { name: 'inner', type: 'repeater', min: 2, fields: [{ name: 'part', type: 'text' }] },
                    ],
                }),
            },
        })
        await nextTick()

        await wrapper.find('[data-testid="field-rows-add"]').trigger('click')
        await nextTick()

        expect(formOf(wrapper).rows).toEqual([{ name: null, inner: [{ part: null }, { part: null }] }])
    })

    it('seeds the minimum rows of a nested repeater in a given row without it', async () => {
        const wrapper = mount(Form, {
            props: {
                schema: schemaWith({
                    fields: [
                        { name: 'name', type: 'text' },
                        { name: 'inner', type: 'repeater', min: 2, fields: [{ name: 'part', type: 'text' }] },
                    ],
                }),
                defaults: { rows: [{ name: 'Jane' }] },
            },
        })
        await nextTick()

        await wrapper.find('[data-repeater-row] input[type="text"]').setValue('Joe')
        await nextTick()

        expect(formOf(wrapper).rows).toEqual([{ name: 'Joe', inner: [{ part: null }, { part: null }] }])
    })

    it('gives the fields of a section in a row their keys', async () => {
        const wrapper = mount(Form, {
            props: {
                schema: schemaWith({
                    min: 1,
                    fields: [
                        { name: 'name', type: 'text' },
                        { type: 'section', title: 'Contact', fields: [{ name: 'email', type: 'text' }, { name: 'tags', type: 'checkboxes', options: {} }] },
                    ],
                }),
            },
        })
        await nextTick()

        expect(formOf(wrapper).rows).toEqual([{ name: null, email: null, tags: [] }])

        await wrapper.find('[data-repeater-row] input[type="text"]').setValue('Jane')
        await nextTick()

        expect(formOf(wrapper).rows).toEqual([{ name: 'Jane', email: null, tags: [] }])
    })
})
