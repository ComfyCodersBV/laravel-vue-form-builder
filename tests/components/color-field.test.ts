import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ColorField from '../../resources/js/components/Fields/ColorField.vue';

function pickerFor(modelValue: string | null) {
    const wrapper = mount(ColorField, { props: { name: 'brand_color', type: 'color', modelValue } as any });

    return {
        picker: wrapper.get<HTMLInputElement>('input[type=color]'),
        isEmpty: wrapper.find('[data-color-empty]').exists(),
        text: wrapper.get<HTMLInputElement>('input[type=text]').element.value,
    };
}

describe('color field picker', () => {
    it.each([
        ['#0081d9', '#0081d9'],
        ['0081d9', '#0081d9'],
        ['#abc', '#aabbcc'],
        ['abc', '#aabbcc'],
        ['#000000', '#000000'],
    ])('shows %s as %s and leaves the typed value alone', (value, shown) => {
        const { picker, isEmpty, text } = pickerFor(value);

        expect(picker.element.value).toBe(shown);
        expect(isEmpty).toBe(false);
        expect(text).toBe(value);
    });

    it.each([[''], [null], ['#00'], ['blue']])('shows no color for %s', (value) => {
        expect(pickerFor(value).isEmpty).toBe(true);
    });
});
