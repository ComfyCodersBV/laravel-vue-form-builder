import { flushPromises, mount } from '@vue/test-utils'
import { router } from '@inertiajs/vue3'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Form from '../../resources/js/components/Form.vue'

const recaptcha = { name: 'g-recaptcha-response', type: 'recaptcha', siteKey: 'site-key', action: 'contact' }

const schemaWith = (fields: Array<Record<string, unknown>>) => ({
    schemaVersion: '1.19',
    id: 'contact',
    action: '/contact',
    method: 'post',
    defaults: {},
    fields,
})

const fields = [
    { name: 'message', type: 'text' },
    recaptcha,
    { name: 'send', type: 'submit', label: 'Send' },
]

let issued = 0

const execute = vi.fn((_siteKey: string, _options: { action: string }) => new Promise<string>((resolve) => {
    issued += 1
    const token = `token-${issued}`
    setTimeout(() => resolve(token), 5)
}))

beforeEach(() => {
    issued = 0
    execute.mockClear()
    window.grecaptcha = { ready: (callback: () => void) => callback(), execute }
})

afterEach(() => {
    vi.restoreAllMocks()
    delete window.grecaptcha
    document.body.innerHTML = ''
})

async function settle(): Promise<void> {
    await vi.waitFor(() => expect(execute).toHaveBeenCalled())
    await new Promise((resolve) => setTimeout(resolve, 20))
    await flushPromises()
}

describe('reCAPTCHA token before submit', () => {
    it('posts the token on the first submit with the Inertia transport', async () => {
        const post = vi.spyOn(router, 'post').mockImplementation(() => undefined as any)
        const wrapper = mount(Form, { props: { schema: schemaWith(fields) }, attachTo: document.body })

        await wrapper.get('form').trigger('submit')
        await settle()

        expect(execute).toHaveBeenCalledTimes(1)
        expect(execute).toHaveBeenCalledWith('site-key', { action: 'contact' })
        expect(post).toHaveBeenCalledTimes(1)
        expect((post.mock.calls[0]?.[1] as Record<string, unknown>)['g-recaptcha-response']).toBe('token-1')
    })

    it('posts the token on the first submit with the http transport', async () => {
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: { schema: schemaWith(fields), transport: 'http', submitter },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await settle()

        expect(execute).toHaveBeenCalledTimes(1)
        expect(submitter).toHaveBeenCalledTimes(1)
        expect((submitter.mock.calls[0] as any)[0].data['g-recaptcha-response']).toBe('token-1')
    })

    it('waits for the token when submitted through the exposed submit', async () => {
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: { schema: schemaWith(fields), transport: 'http', submitter },
            attachTo: document.body,
        })

        await (wrapper.vm as any).submit()
        await flushPromises()

        expect(submitter).toHaveBeenCalledTimes(1)
        expect((submitter.mock.calls[0] as any)[0].data['g-recaptcha-response']).toBe('token-1')
    })

    it('asks a fresh token for every submit and sends a double submit once', async () => {
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: { schema: schemaWith(fields), transport: 'http', submitter },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await wrapper.get('form').trigger('submit')
        await settle()

        expect(execute).toHaveBeenCalledTimes(1)
        expect(submitter).toHaveBeenCalledTimes(1)

        await wrapper.get('form').trigger('submit')
        await settle()

        expect(execute).toHaveBeenCalledTimes(2)
        expect(submitter).toHaveBeenCalledTimes(2)
        expect((submitter.mock.calls[1] as any)[0].data['g-recaptcha-response']).toBe('token-2')
    })

    it('uses the site key and action from fieldOverrides', async () => {
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: {
                schema: schemaWith(fields),
                transport: 'http',
                submitter,
                fieldOverrides: { 'g-recaptcha-response': { siteKey: 'other-key', action: 'signup' } },
            },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await settle()

        expect(execute).toHaveBeenCalledWith('other-key', { action: 'signup' })
    })

    it('gets the token for a reCAPTCHA field on an earlier wizard step', async () => {
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: {
                schema: schemaWith([
                    { name: 'first', type: 'step', label: 'First', fields: [recaptcha] },
                    { name: 'second', type: 'step', label: 'Second', fields: [{ name: 'message', type: 'text' }] },
                ]),
                transport: 'http',
                submitter,
            },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await flushPromises()
        await wrapper.get('form').trigger('submit')
        await settle()

        expect(submitter).toHaveBeenCalledTimes(1)
        expect((submitter.mock.calls[0] as any)[0].data['g-recaptcha-response']).toBe('token-1')
    })

    it('submits without a token when reCAPTCHA is not loaded', async () => {
        delete window.grecaptcha
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: { schema: schemaWith(fields), transport: 'http', submitter },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await flushPromises()

        expect(submitter).toHaveBeenCalledTimes(1)
        expect((submitter.mock.calls[0] as any)[0].data['g-recaptcha-response']).toBe('')
    })

    it('sends the form without a token when reCAPTCHA does not answer in time', async () => {
        vi.useFakeTimers()
        execute.mockImplementationOnce(() => new Promise<string>(() => undefined))
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: { schema: schemaWith(fields), transport: 'http', submitter },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await vi.advanceTimersByTimeAsync(10000)
        vi.useRealTimers()
        await flushPromises()

        expect(submitter).toHaveBeenCalledTimes(1)
        expect((submitter.mock.calls[0] as any)[0].data['g-recaptcha-response']).toBe('')

        await wrapper.get('form').trigger('submit')
        await settle()

        expect(submitter).toHaveBeenCalledTimes(2)
    })

    it('clears the token timeout once the token is in', async () => {
        vi.useFakeTimers()
        const submitter = vi.fn(() => Promise.resolve({}))
        const wrapper = mount(Form, {
            props: { schema: schemaWith(fields), transport: 'http', submitter },
            attachTo: document.body,
        })

        await wrapper.get('form').trigger('submit')
        await vi.advanceTimersByTimeAsync(5)
        await vi.advanceTimersByTimeAsync(2000)
        const pendingTimers = vi.getTimerCount()
        vi.useRealTimers()

        expect(submitter).toHaveBeenCalledTimes(1)
        expect(pendingTimers).toBe(0)
    })
})
