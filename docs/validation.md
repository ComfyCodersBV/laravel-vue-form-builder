# Validation

## Validation rules on fields

Add Laravel validation rules directly on each field. Rules are automatically extracted from the form schema.

```php
Text::make('email')
    ->rules('required', 'email', 'max:255')

Number::make('age')
    ->rules(['required', 'integer', 'min:18'])

Select::make('role')
    ->rules('required', 'in:admin,editor,viewer')
```

Rules can be passed as separate string arguments or as a single array — both work.

A field that is only needed for one value of another field takes `->if('action', 'rebook')`: its rules get
`exclude_unless:action,rebook` in front, so the server skips the field while it is hidden and `<Form>` does not send
it. See [Conditional visibility](fields/common-options.md#on-a-field-and-its-values).

## Convenience rule methods

Some fields have shorthand methods that both configure the UI and add the matching validation rule:

| Field | Method | Adds rule |
|---|---|---|
| `Text` | `->required()` | `required` |
| `Text` | `->maxLength(255)` | `max:255` |
| `Text` | `->minLength(3)` | `min:3` |
| `Number` | `->maxValue(100)` | `max:100` |
| `Number` | `->minValue(0)` | `min:0` |
| `File` | `->accept('image/jpeg', 'image/png')` | `mimetypes:image/jpeg,image/png`, on each file (`name.*`) for `Files` or `->multiple()` |
| `KeyValue` | _(automatically)_ | `array` |
| `Money` | `->minValue(0.5)` / `->maxValue(1000)` | `MoneyBounds` (message in major units with currency) |
| `Date` | `->disabledWeekdays([0, 6])` / `->disabledDates([...])` | `AvailableDate` |
| `Date` | `->minDate(...)` / `->maxDate(...)` with `->validateBounds()` | `DateBounds` |
| `Date` | `->minDateFrom('starts_at')` / `->maxDateFrom(...)` with `->validateBounds()` | `DateBounds`, on the other field's calendar day |

## Using rules in a Form Request

The recommended approach is a `FormRequest` that uses the `UsesForm` trait and returns the form from `form()`. It
takes the rules, the attribute names and the error bag from that form, prepares the input and returns normalized
values:

```php
<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Forms\ProductForm;
use Illuminate\Foundation\Http\FormRequest;
use TranquilTools\FormBuilder\Concerns\UsesForm;
use TranquilTools\FormBuilder\FormConfig;

class ProductFormRequest extends FormRequest
{
    use UsesForm;

    public function authorize(): bool
    {
        return true;
    }

    protected function form(): FormConfig
    {
        return ProductForm::make(category: $this->route('category'));
    }
}
```

[`make:form-request`](artisan-commands.md) generates this request. The form is built once, so `rules()` and
`attributes()` never drift apart.

### The `UsesForm` trait

`UsesForm` gives the request, from one built form:

- `rules()` and `attributes()` of the form. Errors on a translatable field read "Title (English)" instead of
  "title.en" (see [Translatable](fields/translatable.md#friendly-attribute-names)).
- The [error bag](#an-error-bag-per-form) of the form.
- The same input preparation as `$form->validate()`, before the rules run: `uppercase()` on a `Text`, a `Tags` string
  split into a list and the fields inside a `Repeater` row. A `Tags` value sent as `"a, b"` passes the `array` rule,
  and the charset rule of an `uppercase()` field sees capitals. This needs `laravel-form-builder` 1.31.0.
- Normalized values from `$request->validated()` and `$request->safe()`, as `$form->validate()` and
  `$form->normalizeValues()` return them: sanitized `Wysiwyg` html, `Money` as an `int` or `null`, a `Date` with a
  `timezone()` in the application timezone, `Tags` as a list and every locale of a `Translatable`. Normalizing twice
  gives the same values, so code that passes `validated()` through `$form->normalizeValues()` keeps working, and
  needs no longer do so. `validated('key', $default)` and `safe(['key'])` behave as in Laravel. This needs
  `laravel-form-builder` 1.30.0.

A request that adds rules of its own overrides `rules()` and starts from the built form:

```php
public function rules(): array
{
    return [
        ...$this->builtForm()->getRules(),
        'terms' => ['accepted'],
    ];
}
```

A request with its own `prepareForValidation()` replaces the trait's. Call `$this->prepareFormInput()` in it to keep
the input preparation of the form:

```php
protected function prepareForValidation(): void
{
    $this->prepareFormInput();

    $this->merge(['slug' => Str::slug($this->input('name'))]);
}
```

Outside a request, `FormConfig::prepareInput($request)` applies the same preparation to a request and returns it.

Then use the request in your controller as normal:

```php
public function store(ProductFormRequest $request): RedirectResponse
{
    Product::query()->create($request->validated());

    return redirect()->route('products.index');
}
```

A request without `UsesForm` can still return `ProductForm::rules()` from `rules()` and `ProductForm::attributes()`
from `attributes()`. It then gets none of the input preparation, normalization or error bag above: pass
`validated()` through `$form->normalizeValues()` yourself.

## An error bag per form

`$form->errorBag('newsletter')` in `configure()` puts the validation errors of the form in that bag, so two forms with
the same field names on one page keep their errors apart. It works for `validate()` on the form and in a controller:

```php
public function store(Request $request): RedirectResponse
{
    Subscriber::query()->create(NewsletterForm::make()->validate($request));

    return back();
}
```

A `FormRequest` with `UsesForm`, which includes a request made by [`make:form-request`](artisan-commands.md), uses the
bag of its form. When the form sets a bag it replaces the `$errorBag` of the request, also one from Laravel's
`#[ErrorBag]` attribute. A request of your own that overrides `failedValidation()` sets `$this->errorBag` itself. The renderer sends the same bag with the submit,
see [Two forms with the same fields](vue-usage.md#two-forms-with-the-same-fields). Without a bag the errors stay in
the default bag.

A bag on the server needs a client that sends the same bag. `<Form>` does that from the schema. A hand-written
`router.post()` or `useForm()` without `errorBag: 'newsletter'` gets `errors.newsletter` instead of `errors.email` and
shows nothing on the field.

## Labels in validation messages

Laravel names a field by its key in a message: "The arrival on field is required." Name fields by their label instead
("The Arrival field is required.") per form:

```php
public function configure(FormConfig $form): void
{
    $form->labelsAsAttributes();
}
```

Or for every form with `'validation' => ['label_attributes' => true]` in `config/form-builder.php`;
`->labelsAsAttributes(false)` opts a form out again. It is off by default, so existing messages stay as they are.

The labels end up in the same attribute names as those of [translatable fields](fields/translatable.md#friendly-attribute-names):
`$form->getAttributes()`, `ProductForm::attributes()` for a FormRequest, and `validate()`, which passes them on by
itself. A field's own names (such as "Title (English)") win over its label, and attributes you pass to `validate()` win
over both. A field without a label keeps its key, and a separate radio (`Radio::make('plan')->value('pro')->label('Pro')`)
is skipped, because its label names the option rather than the field.

The sub-fields of a repeater row get their label as well, under the wildcard key of the row: `'rows.*.name' => 'Name'`
(`tranquil-tools/laravel-form-builder` 1.26.5).

Requires `tranquil-tools/laravel-form-builder` 1.6 or newer.

## Errors outside the fields

Errors on keys that match no field are shown at the top of the form, and so are errors of fields that are hidden by
their `->if()` condition, after the field label. An error on an element of an array field (`ids.0`) shows under that
field. See [Vue Usage](vue-usage.md#errors-that-belong-to-no-field).

## Inline validation

For cases where you don't want a dedicated `FormRequest`, call `validate()` directly on the form config:

```php
public function store(Request $request): RedirectResponse
{
    $validated = ProductForm::make()->validate($request);

    Product::query()->create($validated);

    return redirect()->route('products.index');
}
```

Or get just the rules array:

```php
$rules = ProductForm::make()->getRules();
$validated = $request->validate($rules);
```

## reCAPTCHA validation

When using the `Recaptcha` field, a custom `recaptcha` validation rule is registered automatically. Include the field in your form and ensure your `FormRequest` uses `Form::rules()` — the reCAPTCHA rule is included automatically.

You can also reference it manually:

```php
'g-recaptcha-response' => 'recaptcha:submit,0.5',
// recaptcha:{action},{min_score}
```

The rule is implicit, so a missing or empty token fails as well. With `recaptcha.enabled` off it always passes.

See [Other Fields](fields/other) for reCAPTCHA field configuration.
