import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { defineComponent, h } from 'vue'
import Form from '../../resources/js/components/Form.vue'
import ButtonField from '../../resources/js/components/Fields/Button.vue'
import DeleteButtonField from '../../resources/js/components/Fields/DeleteButtonField.vue'
import SubmitButton from '../../resources/js/components/Fields/SubmitButton.vue'
import { registerButtonIcons, resolveButtonIcon } from '../../resources/js/lib/button-icons'

const SaveIcon = defineComponent({ render: () => h('svg', { 'data-icon': 'save' }) })
const TrashIcon = defineComponent({ render: () => h('svg', { 'data-icon': 'trash' }) })

registerButtonIcons({ save: SaveIcon, trash: TrashIcon })

describe('button icons', () => {
    it('resolves a registered icon by name and nothing for an unknown or missing name', () => {
        expect(resolveButtonIcon('save')).toBe(SaveIcon)
        expect(resolveButtonIcon('unknown')).toBeNull()
        expect(resolveButtonIcon(undefined)).toBeNull()
    })

    it('renders the icon of a submit button before its label, hidden from screen readers', () => {
        const wrapper = mount(SubmitButton, { props: { label: 'Save', icon: 'save' } })

        const icon = wrapper.get('button[type="submit"] [data-button-icon]')

        expect(icon.attributes('data-icon')).toBe('save')
        expect(icon.attributes('aria-hidden')).toBe('true')
        expect(wrapper.get('button').text()).toBe('Save')
    })

    it('renders the icon on a button with a confirm dialog and on a delete button', () => {
        const confirmed = mount(ButtonField, { props: { label: 'Archive', icon: 'save', confirmTitle: 'Sure?' } })
        const deleting = mount(DeleteButtonField, { props: { label: 'Delete', icon: 'trash', deleteUrl: '/items/1', confirmTitle: 'Sure?' } })

        expect(confirmed.find('[data-button-icon][data-icon="save"]').exists()).toBe(true)
        expect(deleting.find('[data-button-icon][data-icon="trash"]').exists()).toBe(true)
    })

    it('renders no icon for an unregistered name', () => {
        const wrapper = mount(SubmitButton, { props: { label: 'Save', icon: 'unknown' } })

        expect(wrapper.find('[data-button-icon]').exists()).toBe(false)
    })

    it('renders the icon on the submit button of the last wizard step', async () => {
        const wrapper = mount(Form, {
            props: {
                schema: {
                    schemaVersion: '1.20',
                    id: 'wizard',
                    action: '/bookings',
                    method: 'post',
                    defaults: {},
                    fields: [
                        { type: 'step', name: 'details', title: 'Details', fields: [{ name: 'notes', type: 'text' }] },
                        { type: 'submit', label: 'Save booking', icon: 'save' },
                    ],
                },
                transport: 'http',
                submitter: async () => undefined,
            },
        })

        await flushPromises()

        expect(wrapper.find('[data-step-submit] [data-button-icon][data-icon="save"]').exists()).toBe(true)
        expect(wrapper.get('[data-step-submit]').text()).toBe('Save booking')
    })
})
