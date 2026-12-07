# Configuration

Publish the config file to customize WYSIWYG and reCAPTCHA settings:

```bash
php artisan vendor:publish --tag="form-builder-config"
```

This creates `config/form-builder.php`. The file belongs to the PHP core,
`tranquil-tools/laravel-form-builder`, which this package depends on.

> An existing `config/vue-form-builder.php` from before the core was split out keeps working: its
> values are merged over `form-builder.php` and win. Rename the file when convenient — the old name
> logs a deprecation warning while `APP_DEBUG` is on.

---

## Theme

The `theme` block sets the classes for the wrapper, label, help text and error message every field
renders around its control. See [Theming](theming.md).

---

## Required indicator

```php
'required_indicator' => true,
```

On by default: the label of every field whose rules contain `required` gets an asterisk. Set it to `false` to switch
that off app-wide; a field with `->markRequired()` is still marked. See
[Common options](fields/common-options.md#the-required-asterisk).

---

## Dates

```php
'dates' => [
    'display_format' => null,
    'timezone' => null,
    'validate_bounds' => false,
    'week_starts_on' => null,
    'week_numbers' => false,
],
```

`display_format` is the display format of every `Date` and `DateTime` field without its own `->format()`, in
[Day.js tokens](fields/date-time.md#date-format) such as `'DD-MM-YYYY'`. `null` shows the date the way the browser does
for its locale. Only the display changes; the field still submits `Y-m-d`.

The timezone date fields with a time show and send their value in. `null` keeps the wall-clock value without timezone;
an IANA name such as `'Europe/Amsterdam'`, or `'browser'` for the user's own timezone, sends ISO 8601 with an offset.
See [Timezone](fields/date-time.md#timezone).

`validate_bounds` makes every date field validate its `minDate` and `maxDate` on the server too, see
[Min and max date](fields/date-time.md#min-and-max-date), and its `minDateFrom` and `maxDateFrom`, see
[Min and max date from another field](fields/date-time.md#min-and-max-date-from-another-field).

`week_starts_on` (`0` Sunday or `1` Monday) and `week_numbers` set the week start and the ISO week numbers of every date
field without its own `->weekStartsOn()` or `->weekNumbers()`. `null` keeps the Sunday start, see
[Week numbers](fields/date-time.md#week-numbers).

---

## Validation

```php
'validation' => [
    'label_attributes' => false,
],
```

`true` names fields by their label in validation messages for every form, see
[Labels in validation messages](validation.md#labels-in-validation-messages).

---

## Buttons

```php
'buttons' => [
    'submit_icon' => null,      // 'save'
],
```

The icon of every `Submit` without its own `->icon()`: the name of an icon registered with `registerButtonIcons()`.
`null` sends no icon. See [An icon on a button](fields/buttons.md#an-icon-on-a-button).

---

## Money and translatable fields

```php
'money' => [
    'currency' => 'EUR',
],

'translatable' => [
    'locales' => null,          // ['nl', 'en']
    'locale_names' => null,     // ['nl' => 'Vlaams'] for the validation attribute names
],
```

The currency of a `Money` field without `->currency()`, the locales of a `Translatable` field without `->locales()`,
and the locale names used in validation messages ("Title (Dutch)"). See [Money](fields/money.md) and
[Translatable](fields/translatable.md#friendly-attribute-names).

---

## WYSIWYG

### Default editor

```php
'wysiwyg' => [
    'default-editor' => 'quill', // any registered key, or 'textarea'
],
```

The default editor applies to any `Wysiwyg` field that does not call `->editor()` explicitly.

The key must be [registered in your app entrypoint](fields/wysiwyg#registering-an-editor), otherwise the field renders a textarea. Only `textarea` works without registration.

### Quill options

Customize the Quill toolbar and modules under `editors.quill.options`:

```php
'editors' => [
    'quill' => [
        'options' => [
            'theme' => 'snow',
            'showSourceButton' => true,
            'modules' => [
                'toolbar' => [
                    ['bold', 'italic', 'underline'],
                    [['list' => 'ordered'], ['list' => 'bullet']],
                    ['link', 'image'],
                    ['clean'],
                ],
            ],
        ],
    ],
],
```

The options of an editor are loaded as defaults for a `Wysiwyg` field that uses that editor, the default editor or the one
chosen with `->editor()`. An editor without a config entry sends no options, and an entry without `options` gives `[]`.
You can override them per-field with `->options([...])`, in either call order. Needs `tranquil-tools/laravel-form-builder`
1.26.11.

### Sanitizing

```php
'wysiwyg' => [
    'sanitize' => false,
    'sanitizer' => null,
],
```

| Key | Description |
|---|---|
| `sanitize` | `true` cleans the HTML of every `Wysiwyg` field on the server. `->sanitize(false)` turns it off for one field. Off by default |
| `sanitizer` | An invokable class or a callable that returns a Symfony `HtmlSanitizerConfig`, used as the allowlist of every field. `->sanitizer()` on a field wins |

Use an invokable class, resolved from the container:

```php
namespace App\Forms;

use Symfony\Component\HtmlSanitizer\HtmlSanitizerConfig;
use TranquilTools\FormBuilder\Fields\Wysiwyg;

class ArticleSanitizerConfig
{
    public function __invoke(): HtmlSanitizerConfig
    {
        return Wysiwyg::defaultSanitizerConfig()->allowElement('hr');
    }
}
```

```php
'wysiwyg' => [
    'sanitize' => true,
    'sanitizer' => \App\Forms\ArticleSanitizerConfig::class,
],
```

A closure in the config file breaks `php artisan config:cache`, so keep the config in a class. See
[Sanitize on the server](fields/wysiwyg#sanitize-on-the-server) for the default allowlist. Needs
`tranquil-tools/laravel-form-builder` 1.29.0.

### Textarea fallback editor

Add a `textarea` entry under `editors` to configure the plain-textarea fallback:

```php
'editors' => [
    'textarea' => [
        'options' => [],
    ],
],
```

---

## reCAPTCHA

```php
'recaptcha' => [
    'site_key' => env('RECAPTCHA_SITE_KEY', ''),
    'secret_key' => env('RECAPTCHA_SECRET_KEY', ''),
    'default_action' => 'submit',
    'default_score' => 0.5,
    'enabled' => env('RECAPTCHA_ENABLED', true),
],
```

| Key | Description |
|---|---|
| `site_key` | Public key shown in the Vue component (loads from `RECAPTCHA_SITE_KEY`) |
| `secret_key` | Secret key used for server-side verification (loads from `RECAPTCHA_SECRET_KEY`) |
| `default_action` | Action name sent with each reCAPTCHA token |
| `default_score` | Minimum score (0.0–1.0) to pass validation. `1.0` = definitely human, `0.0` = likely bot |
| `enabled` | Set to `false` to skip reCAPTCHA verification entirely (useful in local/test environments) |

Add the keys to your `.env`:

```
RECAPTCHA_SITE_KEY=your-site-key
RECAPTCHA_SECRET_KEY=your-secret-key
RECAPTCHA_ENABLED=true
```

See [Other Fields → Recaptcha](fields/other#recaptcha) for field-level usage.
