import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import Form from '../../resources/js/components/Form.vue'
import { isDisabledDay } from '../../resources/js/lib/date-value'

const context = { zone: null, format: 'locale' }

const disabled = (day: string, availability: Record<string, string | undefined>, withTime = false) => {
    const [year, month, date] = day.split('-').map(Number)

    return isDisabledDay(new Date(year, month - 1, date), availability, withTime, context)
}

describe('bounds from another field', () => {
    it.each([
        ['2026-12-09', { minDate: '2026-12-10', linkedMinDate: '2026-12-05' }, true],
        ['2026-12-10', { minDate: '2026-12-10', linkedMinDate: '2026-12-05' }, false],
        ['2026-12-18', { minDate: '2026-12-10', linkedMinDate: '2026-12-19' }, true],
        ['2026-12-19', { minDate: '2026-12-10', linkedMinDate: '2026-12-19' }, false],
        ['2026-12-25', { maxDate: '2026-12-31', linkedMaxDate: '2026-12-24' }, true],
        ['2026-12-24', { maxDate: '2026-12-31', linkedMaxDate: '2026-12-24' }, false],
        ['2027-01-01', { maxDate: '2026-12-31', linkedMaxDate: '2027-01-05' }, true],
        ['2026-12-01', { linkedMinDate: undefined }, false],
        ['2026-12-01', { linkedMinDate: 'not a date' }, false],
    ])('judges %s with %o as disabled: %s', (day, availability, expected) => {
        expect(disabled(day, availability)).toBe(expected)
    })

    it('keeps the day of a start time selectable', () => {
        expect(disabled('2026-12-19', { linkedMinDate: '2026-12-19 19:00' }, true)).toBe(false)
        expect(disabled('2026-12-18', { linkedMinDate: '2026-12-19 19:00' }, true)).toBe(true)
    })
})

describe('date field with a bound from another field', () => {
    beforeAll(() => {
        vi.stubGlobal('ResizeObserver', class {
            observe(): void {}
            unobserve(): void {}
            disconnect(): void {}
        })
    })

    beforeEach(() => {
        vi.useFakeTimers({ now: new Date(2026, 11, 5, 9, 0), toFake: ['Date'] })
    })

    afterEach(() => {
        vi.useRealTimers()
        document.body.innerHTML = ''
    })

    const day = (date: string) => document.body.querySelector<HTMLButtonElement>(`button[data-date="${date}"]`)!

    const triggers = () => [...document.body.querySelectorAll<HTMLButtonElement>('form button:not([data-date-clear])')]

    const mountForm = (defaults: Record<string, string>, endsAt: Record<string, unknown> = {}) => mount(Form, {
        attachTo: document.body,
        props: {
            schema: {
                schemaVersion: '1.6',
                action: '/',
                method: 'post',
                defaults,
                fields: [
                    { name: 'starts_at', type: 'date' },
                    { name: 'ends_at', type: 'date', minDateFrom: 'starts_at', ...endsAt },
                ],
            },
        },
    })

    const openEndPicker = async () => {
        triggers()[1].click()
        await flushPromises()
    }

    it('disables the days before the value of the other field', async () => {
        mountForm({ starts_at: '2026-12-19', ends_at: '' })

        await openEndPicker()

        expect(day('2026-12-18').disabled).toBe(true)
        expect(day('2026-12-19').disabled).toBe(false)
        expect(day('2026-12-20').disabled).toBe(false)
    })

    it('follows the other field when it changes', async () => {
        mountForm({ starts_at: '', ends_at: '' })

        triggers()[0].click()
        await flushPromises()
        day('2026-12-19').click()
        await flushPromises()
        document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }))
        await flushPromises()

        await openEndPicker()

        const cells = document.body.querySelectorAll<HTMLButtonElement>('button[data-date="2026-12-18"]')

        expect(cells[cells.length - 1].disabled).toBe(true)
    })

    it('limits nothing while the other field is empty', async () => {
        mountForm({ starts_at: '', ends_at: '' })

        await openEndPicker()

        expect(day('2026-12-01').disabled).toBe(false)
    })

    it('falls back to the fixed bound while the other field is empty', async () => {
        mountForm({ starts_at: '', ends_at: '' }, { minDate: '2026-12-10' })

        await openEndPicker()

        expect(day('2026-12-09').disabled).toBe(true)
        expect(day('2026-12-10').disabled).toBe(false)
    })

    it('takes the stricter of the fixed bound and the other field', async () => {
        mountForm({ starts_at: '2026-12-19', ends_at: '' }, { minDate: '2026-12-10', maxDate: '2026-12-31', maxDateFrom: 'deadline_at' })

        await openEndPicker()

        expect(day('2026-12-15').disabled).toBe(true)
        expect(day('2026-12-19').disabled).toBe(false)
    })

    it('disables the same days in the touch picker', async () => {
        mountForm({ starts_at: '2026-12-19 19:00', ends_at: '' }, { touch: true, enableTime: true })

        document.body.querySelector<HTMLButtonElement>('[data-touch-date]')!.click()
        await flushPromises()

        expect(day('2026-12-18').disabled).toBe(true)
        expect(day('2026-12-19').disabled).toBe(false)
    })
})
