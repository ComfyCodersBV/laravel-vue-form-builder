# File Upload Fields

## File

A file upload input.

```php
use TranquilTools\FormBuilder\Fields\File;

File::make('avatar')
    ->label('Profile picture')
    ->accept('image/jpeg', 'image/png', 'image/webp')
    ->rules('nullable', 'max:2048')
```

## Files

Multiple file upload — equivalent to `File::make()->multiple()`.

```php
use TranquilTools\FormBuilder\Fields\Files;

Files::make('attachments')
    ->label('Attachments')
    ->accept('application/pdf', 'image/*')
    ->rules('array')
```

---

## Options

### Accept

Restrict which file types can be selected. Pass MIME types as separate string arguments. This sets the `accept` attribute on the input and automatically adds a `mimetypes:` validation rule:

```php
File::make('document')
    ->accept('application/pdf')

File::make('image')
    ->accept('image/jpeg', 'image/png', 'image/gif', 'image/webp')
```

On `Files`, or a `File` with `->multiple()`, the rule checks each file (`photos.*`), after the `fileRules()`, instead
of the list. A second `accept()` replaces the rule of the first (`tranquil-tools/laravel-form-builder` 1.26.5).

### Optional files

A file field with rules but without `required()` or `nullable` gets `nullable` in front of its rules, so an empty
optional file passes whether it arrives as `''` or as `null`, also in a repeater row:

```php
File::make('photo')->accept('image/png')
// ['nullable', 'mimetypes:image/png']

File::make('photo')->required()->accept('image/png')
// ['required', 'mimetypes:image/png']
```

A field without rules gets no rules (`tranquil-tools/laravel-form-builder` 1.26.5).

### Multiple

Allow selecting more than one file at a time:

```php
File::make('photos')
    ->multiple()
```

`Files` is a shorthand for `File::make()->multiple()`.

### Rules per file

`Files::fileRules(...)` validates every uploaded file. The rules become `<name>.*` next to the field's own rules, which
still apply to the list as a whole:

```php
Files::make('files')
    ->rules(['required', 'array', 'max:10'])
    ->fileRules(['file', 'max:20480', 'mimes:pdf,docx'])
```

The errors of single files (`files.0`, `files.1`, ...) show under the field, each message once. An error of the field
itself (`files`) takes precedence. Name the files in the messages with `attributes()` on your form request, for example
`'files.0' => $file->getClientOriginalName()`.

### Current file

Show the file that is stored now, so an edit form tells the user what they would replace:

```php
File::make('avatar')
    ->current($user->avatar_url)

File::make('contract')
    ->current(Storage::url($order->contract_path), 'Contract.pdf')
```

The name defaults to the last segment of the URL. A URL ending in an image extension (`jpg`, `png`, `webp`, `svg`, …)
or a raster image data URL gets a thumbnail; `->preview(false)` keeps it to the link.

A current URL gets the same check as a radio link: a relative URL, an `http`, `https`, `mailto` or `tel` URL, or a
data URL for a raster image (`data:image/png`, `jpeg`, `gif`, `webp`, `avif`, `bmp` or `x-icon`). Any other URL, such
as `javascript:` or an SVG data URL (`data:image/svg+xml`), is left out by the core and ignored by the renderer, so a
`File` shows no current file and a `Files` entry shows its name without a link. A raster image data URL shows as a
thumbnail only, without a link to open it (`tranquil-tools/laravel-form-builder` 1.26.4 and `laravel-vue-form-builder`
1.29.1). SVG data URLs are refused since `tranquil-tools/laravel-form-builder` 1.28.2 and `laravel-vue-form-builder`
1.32.2.

### Removing the current file

`->removable()` adds a "Remove current file" checkbox under the current file. It submits a boolean flag, named
`remove_{field}` unless you pass another name, and adds a `nullable|boolean` rule for it:

```php
File::make('avatar')
    ->current($user->avatar_url)
    ->removable() // submits remove_avatar

File::make('avatar')
    ->removable(true, 'delete_avatar')
```

Read it back in the controller with `$request->boolean('remove_avatar')`, or let the field read it:

```php
if (File::make('avatar')->removable()->removalRequested($request)) {
    Storage::delete($user->avatar_path);
}
```

### A list of current files

`Files::current()` also takes a list of stored files. Each entry needs a `key` and a `name`; `size` (bytes) and `url`
are optional. A missing `key` falls back to the position in the list, a missing `name` to the file name in the `url`.

```php
Files::make('attachments')
    ->current([
        ['key' => '0', 'name' => 'offerte.pdf', 'size' => 81234, 'url' => $url],
        ['key' => '1', 'name' => 'voorwaarden.pdf'],
    ])
    ->removable()
```

The renderer lists the files above the upload input, each with its own remove toggle. With `removable()` the flag
(`remove_attachments` by default) becomes a list of keys: it posts `remove_attachments[]`, validates with `nullable`,
`array` and `in:` the listed keys, and is read back with `removedKeys()`:

```php
$field = Files::make('attachments')->current($files)->removable();

foreach ($field->removedKeys($request) as $key) {
    // delete the attachment stored under $key
}
```

`removalRequested()` is `true` as soon as one key is posted. A single `File::current($url, $name)` keeps its boolean
flag, and `removedKeys()` returns `[]` for it.

---

## Notes

- A form with a file and the method `PUT`, `PATCH` or `DELETE` is sent as a `POST` with `_method` set, because PHP
  does not parse a multipart body on any other method. Laravel routes it to the `put`/`patch`/`delete` route as usual.
  This happens only while a file is actually selected; without one the form keeps its own method.
- After a successful submit the field forgets the chosen file and empties the input, and the remove checkbox unticks,
  so a second submit does not upload the same file again.
  Files picked in repeater rows are forgotten too, nested repeaters included.
- The component emits `File` objects (not strings) when a file is selected, so Inertia handles the upload as a multipart form.
- The renderer never sets the `value` of a file input other than to empty it, because a browser refuses any other
  value with an `InvalidStateError`.
- File fields are never seeded with an existing stored value (e.g. a filename from `fill()`). Submitting the form without choosing a new file sends an empty value, so a `mimetypes:` rule won't fail against a leftover string. A field that is not `required()` is optional: it gets `nullable` by itself, see [Optional files](#optional-files).
- Combine with Laravel's `max:` rule (kilobytes) and `dimensions:` rule as needed:

```php
File::make('logo')
    ->accept('image/png', 'image/svg+xml')
    ->rules('max:1024', 'dimensions:min_width=100,min_height=100')
```
