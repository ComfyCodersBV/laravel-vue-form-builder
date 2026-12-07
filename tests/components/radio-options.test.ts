import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import Form from '../../resources/js/components/Form.vue'
import { isInternalHref, isSafeFileUrl, isSafeHref } from '../../resources/js/lib/links'

const schemaWith = (fields: Record<string, unknown>[]) => ({
    schemaVersion: '1.5',
    id: 'radios',
    action: '/',
    method: 'post',
    defaults: {},
    fields,
})

describe('radio options with a description and a link', () => {
    const options = [
        { value: 1, label: 'Hall', description: 'Ground floor', href: '/units/1/move', linkLabel: 'Move' },
        { value: 2, label: 'Attic', href: 'https://example.com/attic', linkLabel: 'View' },
        { value: 3, label: 'Cellar', href: 'javascript:alert(1)', linkLabel: 'Evil' },
        { value: 4, label: 'Garden', help: '<b>Outside</b>' },
    ]

    const wrapper = mount(Form, { props: { schema: schemaWith([{ name: 'unit', type: 'radio', options }]) } })

    it('shows the description as text', () => {
        expect(wrapper.find('[data-option="1"]').text()).toContain('Ground floor')
        expect(wrapper.find('[data-option="4"] b').exists()).toBe(false)
        expect(wrapper.find('[data-option="4"]').text()).toContain('<b>Outside</b>')
    })

    it('renders a link next to the option', () => {
        expect(wrapper.find('[data-option="1"] [data-option-link]').attributes('href')).toBe('/units/1/move')
        expect(wrapper.find('[data-option="1"] [data-option-link]').text()).toBe('Move')
        expect(wrapper.find('[data-option="2"] a[data-option-link]').attributes('rel')).toBe('noopener noreferrer')
    })

    it('renders no link with an unsafe scheme', () => {
        expect(wrapper.find('[data-option="3"] [data-option-link]').exists()).toBe(false)
    })

    it('renders the radios group the core builds from separate radios', () => {
        const grouped = mount(Form, {
            props: {
                schema: schemaWith([
                    { name: 'plan', type: 'radios', options: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] },
                ]),
            },
        })

        expect(grouped.findAll('[data-option]')).toHaveLength(2)
        expect(grouped.text()).not.toContain('Unknown field type')
    })

    it.each([
        ['/units/1', true],
        ['https://example.com', true],
        ['mailto:x@example.com', true],
        [' javascript:alert(1)', false],
        ['data:text/html,x', false],
        ['', false],
        ['java\tscript:alert(1)', false],
        ['java\nscript:alert(1)', false],
        ['\x0cjavascript:alert(1)', false],
        ['\x01javascript:alert(1)', false],
        ['javascript:alert(1)\x00', false],
        ['\x01\t', false],
        ['ht\ttps://example.com', true],
        ['/units\t/1', true],
    ])('judges %j as safe: %s', (href, safe) => {
        expect(isSafeHref(href)).toBe(safe)
    })
})

describe('radio option links with a target', () => {
    const wrapper = mount(Form, {
        props: {
            schema: schemaWith([{
                name: 'unit',
                type: 'radio',
                options: [
                    { value: 1, label: 'Hall', href: '/units/1', linkLabel: 'Open', target: '_blank' },
                    { value: 2, label: 'Attic', href: 'https://example.com/attic', linkLabel: 'View', target: '_blank' },
                    { value: 3, label: 'Cellar', href: '/units/3', linkLabel: 'Open', target: '_self' },
                ],
            }]),
        },
    })

    it('opens an internal link in a new tab with a plain anchor', () => {
        const link = wrapper.find('[data-option="1"] [data-option-link]')

        expect(link.element.tagName).toBe('A')
        expect(link.attributes('target')).toBe('_blank')
        expect(link.attributes('rel')).toBe('noopener noreferrer')
    })

    it('opens an external link in a new tab', () => {
        expect(wrapper.find('[data-option="2"] [data-option-link]').attributes('target')).toBe('_blank')
    })

    it('keeps an internal link with target _self on Inertia', () => {
        expect(wrapper.find('[data-option="3"] [data-option-link]').attributes('target')).toBeUndefined()
    })
})

describe('radio option links a browser would read differently', () => {
    it('never renders a link that starts with javascript:', () => {
        const options = [
            { value: 1, label: 'Space', href: '\u00a0javascript:alert(1)', linkLabel: 'Space' },
            { value: 2, label: 'Tab', href: 'java\tscript:alert(1)', linkLabel: 'Tab' },
            { value: 3, label: 'Padded', href: ' /units/3 ', linkLabel: 'Padded' },
        ]
        const wrapper = mount(Form, { props: { schema: schemaWith([{ name: 'unit', type: 'radio', options }]) } })

        const hrefs = wrapper.findAll('[data-option-link]').map((link) => link.attributes('href') ?? '')

        expect(hrefs.some((href) => /^[\u0000-\u0020]*javascript:/i.test(href.replace(/[\t\n\r]/g, '')))).toBe(false)
        expect(wrapper.find('[data-option="1"] [data-option-link]').attributes('href')).toBe('\u00a0javascript:alert(1)')
        expect(wrapper.find('[data-option="2"] [data-option-link]').exists()).toBe(false)
        expect(wrapper.find('[data-option="3"] [data-option-link]').attributes('href')).toBe('/units/3')
    })

    it.each([
        ['/units/1', true],
        ['//evil.example', false],
        ['/\t/evil.example', false],
        ['/\\evil.example', false],
        ['https://example.com', false],
    ])('judges %j as internal: %s', (href, internal) => {
        expect(isInternalHref(href)).toBe(internal)
    })

    it.each([
        ['data:image/png;base64,AAAA', true],
        ['DATA:IMAGE/png;base64,AAAA', true],
        ['data:image/jpeg,AAAA', true],
        ['data:image/x-icon;base64,AAAA', true],
        [' \x00data:image/webp;base64,AAAA', true],
        ['data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=', false],
        ['DATA:IMAGE/SVG+XML,<svg onload=alert(1)>', false],
        ['data:image/svg+xml;charset=utf-8,<svg/>', false],
        ['\x0cdata:image/svg+xml,<svg/>', false],
        ['da\tta:image/svg+xml,<svg/>', false],
        ['data:image/s\nvg+xml,<svg/>', false],
        ['data:image/pngx,AAAA', false],
        ['data:image/png+xml,AAAA', false],
        ['data:image/,AAAA', false],
        ['data:,AAAA', false],
        ['/files/a.pdf', true],
        ['data:text/html,x', false],
        ['\x0cdata:text/html,x', false],
        ['\x0cjavascript:alert(1)', false],
    ])('judges %j as a safe file url: %s', (url, safe) => {
        expect(isSafeFileUrl(url)).toBe(safe)
    })
})
