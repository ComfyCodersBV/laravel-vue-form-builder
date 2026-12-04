# Other Fields

## Hidden

A hidden input field. Useful for passing IDs, tokens, or other data that should be included in the form submission without being visible.

```php
use TranquilTools\FormBuilder\Fields\Hidden;

Hidden::make('user_id')
    ->default(auth()->id())
```

Hidden fields do not render any visible UI and take no place in the layout: in a form or section with columns they get
no cell, so they add no gap or row break. Their value is submitted with the form. To show a value without
submitting it, use a [Display](display.md) field.

---

## Recaptcha

Integrates [Google reCAPTCHA v3](https://developers.google.com/recaptcha/docs/v3) into the form. The field renders invisibly, obtains a token from Google's API, and includes it in the form submission. A custom `recaptcha` validation rule verifies the token server-side.

`<Form>` asks Google for a fresh token on every submit and sends the form once that token is in. This holds for the
Inertia transport and `transport="http"`, for the submit button and for `submit()` from a template ref, and also for a
`Recaptcha` field on an earlier step of a wizard. A second submit while the token is on its way sends nothing extra. A
field hidden by a condition gets no token. When the reCAPTCHA script is not loaded, or Google gives no token within
10 seconds, the form is sent without a token and the server rejects it. Only `<Form>` fetches the token: the field on
its own, in a hand-built `<form>`, does not. Load the script with `{{ FormBuilder::recaptchaJs() }}` in your layout.

```php
use TranquilTools\FormBuilder\Fields\Recaptcha;

Recaptcha::make()
```

By default, `Recaptcha::make()` reads its site key, action, and minimum score from the config. No additional configuration is required if `RECAPTCHA_SITE_KEY` and `RECAPTCHA_SECRET_KEY` are set in your `.env`.

### Overriding config values per field

```php
Recaptcha::make()
    ->action('contact_form')
    ->minScore(0.7)
    ->siteKey('your-site-key')
```

**Methods:**

| Method | Description |
|---|---|
| `->action(string)` | reCAPTCHA action name (used in score analysis) |
| `->minScore(float)` | Minimum score to pass (0.0–1.0, default: `0.5`) |
| `->siteKey(string)` | Override the site key from config |

### Validation

The validation rule is automatically included when you use `Form::rules()` or `FormConfig::getRules()`. The rule format is:

```
recaptcha:{action},{min_score}
```

Example: `recaptcha:contact_form,0.7`

The rule is implicit: a request without a token, or with an empty one, fails with "The reCAPTCHA verification failed".
It also fails when Google rejects the token, the action differs, the score is below the minimum, or Google's answer
cannot be read. Without a `RECAPTCHA_SECRET_KEY` every submit fails with "reCAPTCHA is not properly configured". The
message is translated in the locale of the request, and a `validation.recaptcha` line or a custom message for the field
still wins (`tranquil-tools/laravel-form-builder` 1.26.6).

### Disabling in tests

Set `RECAPTCHA_ENABLED=false` in your `.env.testing` to skip reCAPTCHA verification during tests. See [Configuration → reCAPTCHA](../configuration#recaptcha).
