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
    it('shows a complete color', () => {
        const { picker, isEmpty } = pickerFor('#0081d9');

        expect(picker.element.value).toBe('#0081d9');
        expect(isEmpty).toBe(false);
    });

    it('does not cross out black', () => {
        expect(pickerFor('#000000').isEmpty).toBe(false);
    });

    it.each([[''], [null], ['#00'], ['0081d9'], ['blue']])('is crossed out for %s and leaves the typed value alone', (value) => {
        const { isEmpty, text } = pickerFor(value);

        expect(isEmpty).toBe(true);
        expect(text).toBe(value ?? '');
    });

    it('drops the cross once a color is picked', async () => {
        const wrapper = mount(ColorField, {
            props: {
                name: 'brand_color',
                type: 'color',
                modelValue: '',
                'onUpdate:modelValue': (modelValue: string) => wrapper.setProps({ modelValue } as any),
            } as any,
        });

        await wrapper.get('input[type=color]').setValue('#ff0000');

        expect(wrapper.emitted('update:modelValue')).toEqual([['#ff0000']]);
        expect(wrapper.find('[data-color-empty]').exists()).toBe(false);
    });
});
