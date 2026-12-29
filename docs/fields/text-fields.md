# Text Fields

## Text

A standard single-line text input.

```php
use TranquilTools\FormBuilder\Fields\Text;

Text::make('name')
    ->label('Name')
    ->required()
    ->maxLength(255)
```

**Methods:**

| Method | Description |
|---|---|
| `->maxLength(int)` | Sets `maxlength` attribute and adds `max:N` rule |
| `->minLength(int)` | Sets `minlength` attribute and adds `min:N` rule |
| `->type(string)` | Sets the HTML `type` attribute (e.g. `'url'`, `'tel'`) |
| `->email()` | Shorthand for `->type('email')` |
| `->password()` | Shorthand for `->type('password')` |
| `->charset(string)` | Only accept these characters, see [Restricting the characters](#restricting-the-characters) |
| `->uppercase()` | Turn the text into capitals while typing. `validate()` and a `FormRequest` with `UsesForm` upper-case it on the server too |
| `->suggestions(iterable)` | Offer these values while typing, see [Suggestions](#suggestions) |

### Restricting the characters

`->charset()` takes the inside of a regular expression character class, such as `'0-9'`, `'A-Z0-9'` or `'0-9/'`.
The field drops every other character while typing and on paste, and keeps the caret where it was. `->uppercase()`
turns the text into capitals as it is typed; together they upper-case first, so `->uppercase()->charset('A-Z0-9')`
accepts typed lower case letters.

```php
Text::make('container')
    ->label('Container')
    ->uppercase()
    ->charset('A-Z0-9')
    ->maxLength(11)
```

- `->charset()` adds a `Charset` rule (`TranquilTools\FormBuilder\Rules\Charset`) that checks the same class on the
  server (`/^[class]*$/u`) and fails with the `validation.regex` message. An empty value passes; add `required` for
  that. A class that is no valid regular expression throws an `InvalidArgumentException`.
- `FormConfig::validate()` and a `FormRequest` with `UsesForm` upper-case the value of an `->uppercase()` field before
  they validate, also inside a repeater, so the charset rule sees capitals. The request needs `laravel-form-builder`
  1.31.0. A `FormRequest` that only uses the form's `rules()` gets no such step: upper-case the input yourself in its
  `prepareForValidation()`, or switch it to `UsesForm`.
- The class is used by PHP and by the browser (with the `u` flag). Stick to what both read the same: ranges, single
  characters and escapes such as `\-` or `\s`.
- A `->mask()` (fixed patterns such as `99-AA-99`) is not supported.

### Suggestions

`->suggestions()` offers a list of values while typing, through a native `<datalist>`. Any other text is still
accepted; add a rule when it must be one of them.

```php
Text::make('prefix')
    ->label('Prefix')
    ->suggestions(['AB', 'CD', 'EF'])
```

The values are sent as strings, each once; empty values are dropped. The datalist id is the field id with
`-suggestions` (`lots-prefix-suggestions`), unique per form and per repeater row.

## Email

A text input pre-configured as `type="email"`. Equivalent to `Text::make()->email()`.

```php
use TranquilTools\FormBuilder\Fields\Email;

Email::make('email')
    ->label('Email address')
    ->required()
```

## Password

A text input pre-configured as `type="password"`.

```php
use TranquilTools\FormBuilder\Fields\Password;

Password::make('password')
    ->label('Password')
    ->required()
    ->minLength(8)
```

### A stored value

A password, API key or secret is never sent back to the browser, so the field cannot show it. `->stored()` says a
value exists: the input gets a masked placeholder and a hint that leaving it empty keeps the stored value.
`->removable()` adds a "Remove the stored value" checkbox that submits a flag, like the [File field](file.md):

```php
Password::make('api_key')
    ->label('API key')
    ->stored(filled($settings->api_key))
    ->removable()
    ->rules('nullable', 'string', 'max:255')
```

The flag is `remove_{name}` unless you pass one (`->removable(true, 'forget_api_key')`), gets a `nullable|boolean` rule,
and is read back with `removalRequested()`:

```php
if ($request->boolean('remove_api_key')) {
    $settings->api_key = null;
} elseif ($request->filled('api_key')) {
    $settings->api_key = $request->input('api_key');
}
```

## Number

A numeric input with optional min, max, and step constraints.

```php
use TranquilTools\FormBuilder\Fields\Number;

Number::make('price')
    ->label('Price')
    ->minValue(0)
    ->maxValue(9999)
    ->step(0.01)
```

**Methods:**

| Method | Description |
|---|---|
| `->minValue(int\|float)` | Sets `min` attribute and adds `min:N` rule |
| `->maxValue(int\|float)` | Sets `max` attribute and adds `max:N` rule |
| `->step(int\|float)` | Sets `step` attribute |
| `->unsigned()` | Shorthand for `->minValue(0)` |
| `->stepper()` | Adds increment/decrement buttons around the input |

In a locale with a decimal comma, such as `nl`, the field also accepts a comma: typing or pasting `12,50` gives `12.50`, and
`1.250,50` gives `1250.50`. A dot in a value that was not typed just now is always a decimal point. The submitted value always has a decimal point. A phone shows the
numeric keyboard with a decimal separator (`inputmode="decimal"`).

### Stepper

```php
Number::make('quantity')
    ->label('Quantity')
    ->minValue(0)
    ->step(1)
    ->stepper()
```

The increment/decrement buttons respect `minValue`/`maxValue` and are disabled together with the field.
Their `aria-label`s are translatable, see [Translations](#translations).

## Textarea

A multi-line text input.

```php
use TranquilTools\FormBuilder\Fields\Textarea;

Textarea::make('description')
    ->label('Description')
    ->placeholder('Write a short description...')
    ->rules('nullable', 'string', 'max:2000')
    ->rows(4)
```

`->rows(4)` sets the height of the textarea in lines (at least `1`). Without it the textarea is at least `5rem` high.

## Color

A native color picker next to a text input, so a value can be picked or typed. The text input is the value that gets submitted; the picker is crossed out while that value is not a complete `#rrggbb`.

```php
use TranquilTools\FormBuilder\Fields\Color;

Color::make('brand_color')
    ->label('Brand color')
    ->default('#3b82f6')
```

### Swatches

Pass `swatches` to show a row of preset colors under the input. Clicking one fills the field, and the selected swatch is marked with a ring.

```vue
<template>
    <Form
        :schema="form"
        :field-overrides="{ brand_color: { swatches: ['#3b82f6', '#ef4444', '#22c55e'] } }"
    />
</template>
```

---

## Tags

A list of short values as chips, such as labels or e-mail addresses. The value is an array of strings.

```php
use TranquilTools\FormBuilder\Fields\Tags;

Tags::make('to')
    ->label('To')
    ->emails()
    ->suggestions(route('mailbox.addresses'))
    ->max(10)
    ->required()
```

- Typing a comma or semicolon, pressing Enter or Tab, or leaving the field turns the text into a chip. A pasted list
  is split on commas, semicolons and newlines. Backspace and the arrow keys select and remove chips.
- `->emails()` marks chips that are no e-mail address in the browser and validates every entry with `email:rfc`
  (rule `to.*`). Without it any text is accepted.
- `->suggestions($url)` fetches `GET {url}?q=...` while typing (debounced) and expects `[{ "value": "...", "label": "..." }]`.
  The arrow keys move through the list and Enter picks the highlighted suggestion. The field works without it.
- `->max(int)` limits the number of chips and adds a `max:` rule.
- The field is `nullable` and `array` unless `->required()`. `FormConfig::validate()`, `normalizeValues()` and a
  `FormRequest` with `UsesForm` also accept a comma, semicolon or newline separated string, so values stored by a former
  `Text` field keep working; `fill()` with such a string shows it as chips. The request needs `laravel-form-builder`
  1.31.0. A FormRequest that only uses `rules()` gets the array rules and needs an array.
- Each entry is named after the label in validation messages: "The To field must be a valid email address."

---

## Shared options: prepend, append, tooltip, autocomplete

Text, Email, Password, Number, and Color fields support these additional options via the `HasTextfieldOptions` trait.

### Prepend and append

Display text or an icon before or after the input:

```php
Text::make('website')
    ->prepend('https://')

Number::make('price')
    ->prepend('€')
    ->append('per unit')
```

### Tooltip

Show a tooltip icon next to the field label. Pass a string or an array:

```php
Text::make('slug')
    ->tooltip('Used in the URL. Only lowercase letters and hyphens.')

Text::make('api_key')
    ->tooltip([
        'title' => 'API Key',
        'content' => 'Keep this secret. Regenerate if compromised.',
    ])
```

### Autocomplete

Control browser autocomplete behavior:

```php
Text::make('username')
    ->autocomplete(false)      // Sets autocomplete="off"

Text::make('email')
    ->autocomplete(true)       // Sets autocomplete="on"

Text::make('new_password')
    ->autocomplete('new-password')  // Sets exact autocomplete value

Number::make('amount')
    ->autocomplete(false)      // Number fields pass it to the input as well
```

## Translations

The stepper button labels on the `Number` field are translatable. Publish the language files or add entries to your
`lang/vendor/vue-form-builder/` directory:

| Key                                    | Default (en) |
|-----------------------------------------|--------------|
| `vue-form-builder::fields.decrement`    | Decrease     |
| `vue-form-builder::fields.increment`    | Increase     |
