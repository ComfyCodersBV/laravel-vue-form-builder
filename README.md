# A VueJS/Inertia FormBuilder package for Laravel

Define Laravel-VueJS forms configurations in PHP.

## Documentation

Full documentation is available at **[docs.comfycoders.nl](https://docs.comfycoders.nl/laravel-vue-form-builder)**.

Topics covered:

- [Installation](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/installation)
- [Creating a Form](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/creating-forms)
- [All Field Types](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/common-options), including
  [Display](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/display) for read-only, computed values and
  [selects unique within a repeater](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/selection-fields#unique-within-a-repeater)
- [Vue Usage](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/vue-usage)
- [Validation](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/validation)
- [Steps (multi-step forms)](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/steps)
- [Date & Time, including the touch picker, `TouchTimePicker` and min and max dates from another field](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/date-time)
- [Configuration](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/configuration)

## Button icons

`->icon('save')` on a `Submit`, `Button` or `DeleteButton` shows that icon before the label, and
`'buttons' => ['submit_icon' => 'save']` in `config/form-builder.php` gives every submit button one. Register the icon
components once with `registerButtonIcons({ save: Save })` from `@form-builder`. See
[Buttons & Actions](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/buttons#an-icon-on-a-button).

## Required fields

The label of every field whose rules contain `required` gets an asterisk, with a hidden "(required)" for screen
readers. It is on by default; switch it off app-wide with `'required_indicator' => false` in
`config/form-builder.php`, and override a single field with `->markRequired()` or `->markRequired(false)`. See
[Common options](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/common-options#the-required-asterisk).

## Field ids and reserved names

Field ids carry the form id: `email` in a form with `->id('login')` renders `id="login-email"`, so two forms with the
same field on one page keep their labels apart. Field names that Inertia's `useForm()` uses itself (`data`, `errors`,
`reset`, `query`, `transform`, ...) are refused when the form is serialized. See
[Vue Usage](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/vue-usage#field-ids).

## Conditions that validate

`->if('action', 'rebook')` shows a field only while `action` is `rebook`, adds `exclude_unless:action,rebook` to its
rules and leaves it out of the payload while it is hidden, in sections, steps and repeater rows too. A submit button
takes `->labelExpression()` and `->disabledIf()` to follow the form, such as `` `Rebook (${ids.length})` ``, and
`$processing` tells an expression that the form is submitting. A validation error of a hidden field is shown at the
top of the form after the field label. See
[Conditional visibility](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/common-options#conditional-visibility) and
[Buttons](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/buttons#a-label-and-disabled-state-that-follow-the-form).

## Two forms with the same fields

`$form->errorBag('newsletter')` keeps the validation errors of a form in their own bag, on the server and in
`$page.props.errors`, so the errors of two forms with the same field names on one page stay apart. See
[Two forms with the same fields](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/vue-usage#two-forms-with-the-same-fields).

## Your own input, the package's label

An `#input-{name}` slot on `<Form>` replaces only the control of a field, and `#input-{type}` that of every field of a
type. The label, required asterisk, help text, error
and ids stay the package's, and the slot gets `id`, `describedby`, `modelValue`, `update`, `invalid`, `disabled`,
`field` and `form`, also inside sections, steps and repeater rows. A focused input in a slot keeps its focus when the
component around `<Form>` renders again. See
[Replacing only the input](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/theming#replacing-only-the-input).

## CrudBuilder

Want a complete CRUD solution? Our **[CrudBuilder](https://docs.comfycoders.nl/laravel-vue-crud-builder)** builds on top
of this FormBuilder **and** the TableBuilder to give you full create, read, update, and delete flows without repetitive
boilerplate.

- **Docs:** [docs.comfycoders.nl/laravel-vue-crud-builder](https://docs.comfycoders.nl/laravel-vue-crud-builder)
- **GitHub:** [github.com/ComfyCodersBV/laravel-vue-crud-builder](https://github.com/ComfyCodersBV/laravel-vue-crud-builder)

Installing the CrudBuilder pulls in this package automatically as a Composer dependency.

---

## Quick start

### Installation

You can install the package via composer:

```bash
composer require tranquil-tools/laravel-vue-form-builder
```

This is the Vue renderer; it depends on `tranquil-tools/laravel-form-builder`, the PHP core that
defines the fields, validation and schema. One `require` pulls in both.

Install the frontend dependencies. The package ships raw `.vue` files that your application compiles,
so their imports resolve against your `node_modules`. Beyond what the Laravel Vue starter kit already
gives you:

```cli
npm install reka-ui @lucide/vue
```

A WYSIWYG editor is opt-in. The package imports no editor, so nothing is needed here unless you
[register one](https://docs.comfycoders.nl/laravel-vue-form-builder/v1/fields/wysiwyg).

Optional: you may publish the config file with:

```bash
php artisan vendor:publish --tag="form-builder-config"
```

This creates `config/form-builder.php`, which ships with the PHP core.

Alter you vite.config.ts to add an `@form-builder` alias:

```ts
import {defineConfig} from 'vite';
import path from 'path';

export default defineConfig({
    plugins: [
        // ...
    ],
    resolve: {
        alias: {

            // Add this:

            '@form-builder': path.resolve(__dirname, 'vendor/tranquil-tools/laravel-vue-form-builder/resources/js'),
        },
    },
});
```

## Basic usage

```php
<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Forms\CategoryForm;
use App\Http\Requests\CategoryFormRequest;
use App\Models\ExampleModel;
use Inertia\Inertia;
use Inertia\Response;

class ExampleController extends Controller
{
    public function edit(ExampleModel $model): Response
    {
        return Inertia::render('PathToVueFile', [
            'form' => ExampleForm::make()
                ->action(route('categories.update', $model))
                ->method('PUT')
                ->fill($model),
        ]);
    }
}
```

```php
<?php

declare(strict_types=1);

namespace App\Forms;

use App\Models\Template;
use TranquilTools\FormBuilder\AbstractForm;
use TranquilTools\FormBuilder\Fields\Number;
use TranquilTools\FormBuilder\Fields\Select;
use TranquilTools\FormBuilder\Fields\Submit;
use TranquilTools\FormBuilder\Fields\Text;
use TranquilTools\FormBuilder\Fields\Wysiwyg;
use TranquilTools\FormBuilder\FormConfig;

class ExampleForm extends AbstractForm
{
    public function configure(FormConfig $form)
    {
        $form->class(['space-y-4', 'mx-auto', 'mt-3']);
    }

    public function fields(): array
    {
        return [
            Number::make('position')
                ->label(__('Order'))
                ->rules([
                    'required',
                    'integer',
                    'min:1',
                ]),

            Text::make('title')
                ->label(__('Name'))
                ->autocomplete(false)
                ->rules([
                    'required',
                    'string',
                    'max:255',
                ]),

            Text::make('description')
                ->label(__('Description'))
                ->autocomplete(false)
                ->rules([
                    'required',
                    'string',
                    'max:255',
                ]),
                
            Wysiwyg::make('content')
                ->label(__('Content')),

            Select::make('template_id')
                ->label(__('Template'))
                ->options(Template::all()->pluck('name', 'id')->toArray())
                ->rules([
                    'nullable',
                    'exists:templates,id',
                ]),

            Submit::make()
                ->label(__('Save')),
        ];
    }
}
```

```php
<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Forms\ExampleForm;
use Illuminate\Foundation\Http\FormRequest;
use TranquilTools\FormBuilder\Concerns\UsesForm;
use TranquilTools\FormBuilder\FormConfig;

class ExampleFormRequest extends FormRequest
{
    use UsesForm;

    public function authorize(): bool
    {
        return true;
    }

    protected function form(): FormConfig
    {
        return ExampleForm::make();
    }
}
```

A field takes classes in two places: `->wrapperClass()` (or the older `->class()`) replaces the classes of the wrapper
around label, control and errors, and `->inputClass()` adds classes to the input, select, checkbox or button itself.
See [Common options](docs/fields/common-options.md#css-classes).

```vue

<script setup lang="ts">
    import Form from '@form-builder/components/Form.vue';
    import {FormSchema} from '@form-builder/types/form-builder';

    defineProps<{
        form: FormSchema;
    }>();
</script>

<template>
    <div class="...">
        <div class="...">
            <Form :schema="form"/>
        </div>
    </div>
</template>
```

Click and other event handlers are attached in Vue, never from PHP (`->attributes(['@click' => ...])` throws). Pass
them through `fieldOverrides`, and they land on the button or input itself:

```vue
<Form :schema="form" :field-overrides="{ preview: { onClick: () => (previewOpen = true) } }" />
```

A `Button` with `->emit('preview')` in the form class fires `@button` on `<Form>` instead, so the wiring stays visible
in PHP:

```vue
<Form :schema="form" @button="(event) => event === 'preview' && (previewOpen = true)" />
```

See [Click and other event handlers](docs/vue-usage.md#click-and-other-event-handlers).
