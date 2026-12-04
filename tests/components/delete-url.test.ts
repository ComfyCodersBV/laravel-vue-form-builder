import { flushPromises, mount } from '@vue/test-utils'
import { router } from '@inertiajs/vue3'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ButtonField from '../../resources/js/components/Fields/Button.vue'

afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
})

async function confirmDelete(deleteUrl: string) {
    const remove = vi.spyOn(router, 'delete').mockImplementation(() => undefined as any)
    mount(ButtonField, {
        attachTo: document.body,
        props: { name: 'remove', label: 'Delete', deleteUrl, confirmTitle: 'Sure?', cancelLabel: 'Cancel' },
    })

    document.querySelector<HTMLButtonElement>('[data-testid="field-remove"]')!.click()
    await flushPromises()
    document.querySelector<HTMLButtonElement>('[data-testid="field-remove-confirm"]')?.click()
    await flushPromises()

    return remove
}

describe('delete url', () => {
    it.each([
        'javascript:alert(1)',
        ' java\tscript:alert(1)',
        'data:text/html,<script>alert(1)</script>',
    ])('ignores the unsafe delete url %s', async (url) => {
        const remove = await confirmDelete(url)

        expect(remove).not.toHaveBeenCalled()
    })

    it('sends a delete request to a safe url', async () => {
        const remove = await confirmDelete('/items/1')

        expect(remove).toHaveBeenCalledTimes(1)
        expect(remove.mock.calls[0]?.[0]).toBe('/items/1')
    })

    it('does not submit the form or emit when the confirmed delete url is unsafe', async () => {
        const onConfirm = vi.fn()
        const onSubmit = vi.fn((event: Event) => event.preventDefault())
        const form = document.createElement('form')
        form.addEventListener('submit', onSubmit)
        document.body.appendChild(form)
        mount(ButtonField, {
            attachTo: form,
            props: {
                name: 'remove',
                type: 'submit',
                label: 'Delete',
                deleteUrl: 'javascript:alert(1)',
                confirmTitle: 'Sure?',
                cancelLabel: 'Cancel',
                onConfirm,
            },
        })

        document.querySelector<HTMLButtonElement>('[data-testid="field-remove"]')!.click()
        await flushPromises()
        document.querySelector<HTMLButtonElement>('[data-testid="field-remove-confirm"]')?.click()
        await flushPromises()

        expect(onSubmit).not.toHaveBeenCalled()
        expect(onConfirm).not.toHaveBeenCalled()
    })
})
