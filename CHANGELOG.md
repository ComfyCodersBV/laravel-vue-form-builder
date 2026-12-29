# Changelog

All notable changes to `laravel-vue-form-builder` will be documented in this file.

## 1.33.3 - 2026-12-29
* A `Number` field asks a phone for the keyboard with a decimal separator. An iPhone showed digits only, so decimals could not be typed.

## 1.33.2 - 2026-12-29
* A `Number` field accepts a decimal comma in a locale that uses one: typing or pasting `12,50` gives `12.50`, and `1.250,50` gives `1250.50`. The conversion can be undone and still fires `change`. The comma was dropped before, so `12,50` silently became `1250`.
* A `Number` field takes the selected text into account, so pasting over a selected value works when only the new value is a valid number.

## 1.33.1 - 2026-12-28
* The picker of a `Color` field is crossed out while the value is not a complete `#rrggbb`, instead of showing black

## 1.33.0 - 2026-12-24
* A `Date`, `DateTime` or `range()` field without a `required` rule shows a cross inside the field that empties it, the same as a time field. It is hidden while the field is empty, disabled or readonly. `->clearable(bool)` overrides it.
* The standalone `DatePicker` takes a `clearable` prop (default `false`).

## 1.32.7 - 2026-12-23
* Update es-toolkit (npm dev dependency) for a security advisory
* Update npm dev dependencies for security advisories (Vite, parse5, semver)
* Update Vite in the test fixtures for a security advisory

## 1.32.6 - 2026-12-08
* A plain `Select` without options shows "No options" ("Geen opties") when opened, instead of an empty list. The text is the new `noOptions` message.

## 1.32.5 - 2026-12-07
* Buttons that fall back to `--radius-md` now fall back further to `calc(var(--radius) - 2px)` and then `0.375rem`, so they keep their rounded corners in applications that do not define `--radius-md` as a CSS variable, such as Tailwind 3 or a Tailwind 4 theme from a JavaScript config.

## 1.32.4 - 2026-12-07
* Document that a `FormRequest` with `UsesForm` returns normalized values from `validated()` and `safe()` (sanitized `Wysiwyg` html, `Money` as an integer, `Date` in the application timezone, `Tags` as a list, every `Translatable` locale). Needs `tranquil-tools/laravel-form-builder` 1.30.0.
* Document that `UsesForm` prepares the input before the rules run (`uppercase()` on a `Text`, a `Tags` string, `Repeater` rows), `prepareFormInput()` for a request with its own `prepareForValidation()` and `FormConfig::prepareInput()`. Needs `tranquil-tools/laravel-form-builder` 1.31.0.
* Document the `make:form-request` output that uses `UsesForm` and how to switch an earlier request or a published stub. Needs `tranquil-tools/laravel-form-builder` 1.31.0.

## 1.32.3 - 2026-12-07
* Document the opt-in server-side `Wysiwyg` sanitizer: `->sanitize()`, `->sanitizer()`, `Wysiwyg::defaultSanitizerConfig()` and the `form-builder.wysiwyg.sanitize` and `sanitizer` config keys, with the default allowlist and what it strips. Needs `tranquil-tools/laravel-form-builder` 1.29.0.

## 1.32.2 - 2026-12-07
* `isSafeFileUrl` only accepts a `data:` URL for a raster image (`png`, `jpeg`, `gif`, `webp`, `avif`, `bmp` or `x-icon`), after the same trimming of control characters and removal of tabs and line breaks as `isSafeHref`. An SVG data URL, also in capitals, with whitespace or control characters, or with parameters, is refused, so a `File` field shows no current file and no thumbnail for it. An `https` URL to an `.svg` file still gets a thumbnail. Matches `tranquil-tools/laravel-form-builder` 1.28.2.

## 1.32.1 - 2026-12-07
* Document that `->enableTime(false)` switches an earlier `enableTime()` off, that `Translatable` names a locale `intl` does not know after its upper-cased code (`xx_YY` gives "XX_YY"), and that the `form-builder.key_value.masked_key_pattern` default is read when the schema is built, so a change after `make()` counts and `->maskedKeyPattern()` still wins. Needs `tranquil-tools/laravel-form-builder` 1.27.3.

## 1.32.0 - 2026-12-07
* A select with `uniqueInRepeater` inside a repeater hides the options that another row of the same repeater chose in that field, and shows them again once that row picks something else or is removed. The row's own value stays visible. A multiple select hides every value of the other rows, a group whose options are all taken loses its heading, and a row whose select is hidden by its condition does not count. `SelectField` takes the hidden values as the new `takenValues` prop. Needs `tranquil-tools/laravel-form-builder` 1.28.0.
* Document `->uniqueInRepeater()` and that `distinct` stays the server check.

## 1.31.0 - 2026-12-05
* A date field with `minDateFrom` or `maxDateFrom` greys out the days before (or after) the day of the current value of that other field, and follows it as it changes. The day itself stays selectable. Next to a fixed `minDate` or `maxDate` the stricter bound wins, and an empty or unreadable other field falls back to the fixed bound or to no limit. Inside a repeater the name points to a field in the same row. Both the regular and the touch picker take the bound as the new `linkedMinDate` and `linkedMaxDate` props. Needs `tranquil-tools/laravel-form-builder` 1.27.0.
* Document `->minDateFrom()` and `->maxDateFrom()`, their server-side check with `->validateBounds()` and the new picker props.

## 1.30.5 - 2026-12-04
* Document that `Wysiwyg` `->editor()` loads the config options of the chosen editor unless `->options()` was set, in either call order, that an editor without a config entry sends no options, and that an entry without options gives an empty array. Needs `tranquil-tools/laravel-form-builder` 1.26.11.

## 1.30.4 - 2026-12-04
* Document how `Money` `->minValue()` and `->maxValue()` convert to minor units with the field's final currency and decimals whatever the order of calls, that bounds round inwards, that the bounds rule checks every amount the `integer` rule accepts, and that the message falls back to plain formatting when `intl` refuses the locale. Needs `tranquil-tools/laravel-form-builder` 1.26.10.

## 1.30.3 - 2026-12-04
* Document how a select reads an option row's value (the `optionValue` key, then `value`, then the map key of a keyed list, also for disabled and dependent options) and that a separate radio keeps `->value(false)` while `->disabled(false)` leaves it enabled. Needs `tranquil-tools/laravel-form-builder` 1.26.9.

## 1.30.2 - 2026-12-04
* Document that `->validateBounds()` compares a bound with a time in the field's timezone (the application timezone when the field has none), that a value that is not a date fails with the "must be a valid date" message, and that a repeated time `->min()` or `->max()` replaces the earlier bound.

## 1.30.1 - 2026-12-04
* Update npm dev dependencies for security advisories.

## 1.30.0 - 2026-12-04
* Buttons round their corners with the CSS variable `--button-radius`, falling back to their current radius, so an application can give them its own shape, such as pill buttons. Select, date and time pickers and the number stepper keep the field shape.

## 1.29.4 - 2026-12-04
* The installer adds the `tsconfig.json` paths when a string in the file ends in an escaped backslash, such as
  `"./js\\"`. The `paths` block looked unclosed, so the paths were not added and the "Add them manually" warning showed
  on a valid file.
* A block comment in `tsconfig.json` that opens with `/*/` is no longer taken as closed right away. With
  `/*/ "paths": {} */` above `compilerOptions`, the installer wrote the paths inside the comment, so `compilerOptions`
  got none.
* The installer writes the new Vite config lines with the line endings of the file. A `vite.config` with CRLF line
  endings got the alias and `fileURLToPath` import lines with LF endings, and the import landed above the first import
  instead of after the last one.
* The installer writes the new `tsconfig.json` lines with the line endings of the file. A `tsconfig.json` with CRLF
  line endings got the `paths` lines with LF endings.

## 1.29.3 - 2026-12-04
* The first submit of a form with a `Recaptcha` field no longer fails with "The reCAPTCHA verification failed".
  `<Form>` sent the form before the field's own submit listener had its token, so the request carried an empty
  `g-recaptcha-response`. `<Form>` now asks a fresh token for each visible `Recaptcha` field and sends the form once the
  tokens are in, with the Inertia transport and `transport="http"`, from the submit button, `submit()` on a template ref
  and `submitOnChange`. A second submit while a token is on its way returns the same pending submit and sends nothing
  extra. A field on an earlier wizard step gets its token too, and `fieldOverrides` for `siteKey` and `action` are
  used. Without the reCAPTCHA script, or when Google gives no token within 10 seconds, the form is sent without a
  token and the server rejects it. `RecaptchaField` no longer adds a submit listener to the form, so only `<Form>`
  fetches a token: a `RecaptchaField` in a hand-built `<form>` gets none.
* A wizard with `validateSteps` leaves a `Recaptcha` field out of the step check (`Precognition-Validate-Only`), as it
  does a file field. The token only exists at the final submit, and the `recaptcha` rule now fails an empty token, so a
  `Recaptcha` field on an earlier step kept the user on that step.
* A `Button` or `DeleteButton` ignores a `deleteUrl` that is no relative URL or `http`, `https`, `mailto` or `tel` URL,
  with the same check as radio links. A `javascript:` or `data:` delete URL sends no `DELETE` request, and confirming
  it only closes the dialog: it does not submit the form or emit `confirm` or the button event. The core leaves
  such a URL out of the schema from `tranquil-tools/laravel-form-builder` 1.26.6, the renderer now ignores it as well.
* The reCAPTCHA docs say that a missing or empty token fails, and which message shows when the secret key is missing,
  as `tranquil-tools/laravel-form-builder` 1.26.6 validates it.

## 1.29.2 - 2026-12-04
* A file input no longer binds `value`. The shared `Input` kept the browser's `C:\fakepath\...` name of a picked file
  and set it back on the next render, for example after a successful submit emptied the field or when an error came
  in. A browser refuses that with `InvalidStateError: Failed to set the 'value' property on 'HTMLInputElement'`, in a
  form and in a repeater row alike. The field still resets the input to `''` when its value empties.
* A repeater with `min` starts with that many blank rows when its value is empty. `<Form>` puts them in the form's
  defaults, so what shows is what submits, `isDirty` stays `false` until something is typed and a reset brings the
  blank rows back. A repeater whose value is emptied later, outside a reset, shows and writes the blank rows again.
  Given rows are kept as they are, also when there are fewer than `min`. A repeater inside a row gets its `min` blank
  rows in the row's value too, in a new row and in a given row without that key.
* A repeater without a value or default starts as `[]` instead of `''`, as checkboxes and multiple fields do. A nested
  repeater in a new row starts as `[]` too.
* After a successful submit `<Form>` also forgets the files picked in repeater rows, nested repeaters included: a
  single file goes back to `null`, a multiple one to `[]`. Other row values stay. A repeater without file sub-fields
  keeps its rows as they are. Before this a second submit uploaded the same row files again.
* The fields of a section inside a repeater row get their key in each row, in a new row and in a given row. Before
  this a row kept only its direct sub-fields, so the value of a field in such a section was dropped from the row on
  the next change. Clearing picked files after a submit reaches files in such a section too.
* The docs describe the rule fixes of `tranquil-tools/laravel-form-builder` 1.26.5: `accept()` on each file of a
  multiple upload, `nullable` on an optional file, an empty rule list for a repeater sub-field without rules, sections
  in repeater rows, normalized rows, `min:`/`max:` rules for the number of rows and labels for the sub-fields of a row.

## 1.29.1 - 2026-12-03
* `isSafeHref()` strips control characters and spaces around a link and tabs and newlines inside it before it checks
  the scheme, as a browser does. A radio link such as `"java\tscript:alert(1)"` counted as safe and could run
  JavaScript.
* A file field renders its current file, and each entry of its list of current files, only as a link when the url
  passes the same check. A `data:image/` url shows as a thumbnail without a link to it, and `isSafeFileUrl()` holds
  the check for the thumbnail.
* A radio link renders as the browser reads it, without the spaces and control characters around it, instead of
  `trim()`, which also strips spaces a browser keeps.
* `isInternalHref()` reads the link the same way, so `/\t/example.com` and `/\example.com` no longer count as
  internal and are not followed through Inertia.

## 1.29.0 - 2026-11-30
* A `Submit`, `Button` or `DeleteButton` with an `icon` (sent by `tranquil-tools/laravel-form-builder` 1.26 from
  `->icon('save')` or `buttons.submit_icon` in `config/form-builder.php`) shows that icon before its label, also on the
  submit button of the last step. Register the icon components once with `registerButtonIcons({ save: Save })`; a name
  that is not registered renders no icon. The icon is `aria-hidden`, so the label stays the accessible name.
* The renderer supports schema version `1.20` and requires `tranquil-tools/laravel-form-builder` `^1.26`.

## 1.28.4 - 2026-11-27
* `->autocomplete()` on a number field now reaches the `<input>`. The number field dropped the attribute, so browsers still offered autofill suggestions.

## 1.28.3 - 2026-11-27
* Cache npm downloads in CI

## 1.28.2 - 2026-11-25
* A field slot (`#title`) and an input slot (`#input-title`) no longer rebuild their elements when the component around
  `<Form>` renders again and the field then updates, for example after typing. A focused input in a slot lost its focus
  and could drop typed characters, typically when that component forwards its slots with
  `<template v-for="(_, name) in $slots" #[name]="props">` and shows a saving status during an autosave. Slots now render
  through a stable `SlotOutlet` instead of being used as a component type.

## 1.28.1 - 2026-11-24
* Update the npm lockfile for security advisories in transitive development dependencies.

## 1.28.0 - 2026-11-23
* The regular date picker rings today in the primary colour, like the touch picker, with `aria-current="date"`. A
  selected day, and in a range the days between, show their selection instead of the ring, also in the touch picker.
* `weekNumbers: true` (`Date::make()->weekNumbers()`, laravel-form-builder 1.24) shows the ISO 8601 week number in
  front of every calendar row, in the regular and the touch picker. `DatePicker` and `TouchDatePicker` take it as the
  `week-numbers` prop. The column heading is the new `week` message (`Wk`). `isoWeekNumber()` is exported from
  `@form-builder/types/dates`.
* `markedDatesUrl` (`Date::make()->markedDatesUrl()`, laravel-form-builder 1.24) marks days in the calendar. The picker
  fetches the URL the first time it opens and expects a JSON list of `{from, to?, variant?, label?}`. The response is
  kept per URL for the page visit and shared by every picker; a failed request is tried again on the next open.
  `forgetMarkedDates()` clears it. `markedDates` takes a fixed list in the same shape. Marked days stay selectable, show
  the `label` as tooltip (and in the screen reader label of the touch picker) and carry `data-marked="<variant>"`: the
  default variant fills the day with a light primary tint, `muted` gives it a dashed outline. Both pickers support it.
  `MarkedDate`, `markedDateOn()` and `normalizeMarkedDates()` are exported from `@form-builder/types/dates`.
* Requires `tranquil-tools/laravel-form-builder` `^1.24`, the version that sends `weekNumbers`, `markedDates` and
  `markedDatesUrl`.

## 1.27.2 - 2026-11-17
* Documents `->when()` and `->unless()` on fields, so a setter such as `->help()` can depend on a server-side
  condition without passing `null`. Requires laravel-form-builder 1.23.

## 1.27.1 - 2026-11-16
* `Checkboxes` without a value or a default, or with a stored `null`, start as an empty list instead of an empty
  string, also in a new repeater row, so a rule `array` no longer fails with a 422 when nothing is ticked. Laravel
  turned the empty string into `null`. A multiple `Select` in a new repeater row starts as an empty list too, instead
  of `null`.
* An error of a field that is hidden by its `->if()` condition, or by the condition of its section or step, is shown
  at the top of the form, after the field label (`Rooms: Pick a room.`), instead of under the invisible field. The form
  no longer fails without visible feedback. Errors of visible fields, and of fields on another wizard step, stay where
  they were. `formErrors` and the `form-errors` slot carry them too.

## 1.27.0 - 2026-11-16
* A submit button is disabled while the form is processing, with the Inertia transport and with `transport="http"`, so
  a double click no longer submits twice. A `DeleteButton` and a `Button` with a `deleteUrl` are disabled while the
  form is processing too, and while their own `DELETE` request is on its way, the confirm button in their dialog
  included. Other buttons stay enabled.
* `$processing` in an expression of `->if()`, `labelExpression`, `disabledIf` or a `Display` field is `true` while the
  form is processing, such as `disabledIf('$processing || !ids.length')`. It is read-only and never submitted, and its
  `$` keeps it apart from field names.
* `SUPPORTED_SCHEMA_VERSION` is now `1.19`. Requires laravel-form-builder 1.22.
* `<Form>` sends the `errorBag` of the schema (`FormConfig::errorBag()` of laravel-form-builder 1.22) as the
  `errorBag` option of an Inertia submit, so Inertia scopes the errors in `$page.props.errors` to that bag and the form
  reads its field errors and the errors above the form from it. The errors of two forms with the same field names on
  one page stay apart. An `errorBag` in `options` wins, and must match the bag the server validates into. The `http`
  transport ignores it. `FormSchema` has `errorBag`.

## 1.26.0 - 2026-11-16
* An `#input-{name}` slot on `<Form>` replaces only the control of a field. The label with its `for`, the required
  asterisk, the help text, the error, the theme and the column span stay the package's. The slot gets `id`, `name`,
  `modelValue`, `update` (and `onUpdate:modelValue`), `describedby`, `invalid`, `required`, `disabled`, `readonly`,
  `error`, `field` and `form`, typed as `InputSlotProps`. It works inside sections and wizard steps, and in a repeater
  row with the id, value, error and form of that row. In a repeater table `describedby` includes the column's help
  text. Sections, steps, repeaters, `Hidden`, `Display`, reCAPTCHA and buttons take no input slot.
* An `#input-{type}` slot, such as `#input-text`, replaces the control of every field of that type. The order is the
  slot for the whole field (`#size`), `#input-size`, `#input-text`, then the slot for the whole type (`#text`).
* The help text of a field renders with the id `{id}-help` and its error with `{id}-error`, and the built-in fields
  point `aria-describedby` at the ones that are shown. A repeater table column's help text and the currency of a
  `Money` field stay in the list. A checkbox or radio group carries it on the group.
* Hidden fields take no cell in a form, section, step or repeater row: they add no gap, no empty row and no row break
  between the fields around them. Their error, if any, shows above the other fields.
* The `Field` type has the options the PHP fields send for their own type as optional props, such as `checkboxLabel`,
  `maxlength`, `min`, `max`, `step`, `multiple`, `clearable`, `range`, `enableTime`, `accept` and the `Button`,
  `KeyValue` and `Repeater` options, so a slot component no longer extends the type. `options` also takes the editor
  options object of a `Wysiwyg` field (`WysiwygEditorOptions`).
* The docs list the fields that take the whole row in a form or section with columns, and `dates.display_format` of
  `tranquil-tools/laravel-form-builder` 1.21.

## 1.25.0 - 2026-11-16
* A field with `when: {field, values}` (`->if('action', 'rebook')`) shows while the other field holds one of the values,
  compared as text as the server compares them. Inside a repeater the other field is a sub-field of the same row. It
  takes precedence over the `condition` expression that comes with it for older renderers. The conditions under
  `when.also` must hold as well, so a field that depends on a hidden field is hidden too.
* `<Form>` leaves fields hidden by `when` out of the payload, with their remove flag, also every field of a hidden
  section or step and a hidden sub-field in its own repeater row. It does this before the `transform` prop, and on the
  `http` transport before the submitter. Fields hidden by a `condition` expression are still submitted. A wizard step
  checks only its visible fields, as before.
* A `Button`, `Submit` or `DeleteButton` with `labelExpression` computes its label from the form, and with
  `disabledIf` is disabled while the expression holds, also the submit button on the last step of a wizard. A label
  expression that fails or gives an empty value falls back to the label, and a `disabledIf` that fails disables the
  button. A disabled button stays disabled.
* A `Button` with `emit` makes `<Form>` fire `@button` with the event name and `{ field, form, row }`, where `row` is
  the repeater row the button sits in. A button with a confirmation emits after the confirmation. An `onClick` from
  `fieldOverrides` keeps working next to it.
* `useHttpForm()` has `transform()`, as Inertia's form has.
* `SUPPORTED_SCHEMA_VERSION` is now `1.18`. Requires laravel-form-builder 1.20.

## 1.24.0 - 2026-11-16
* A select option with `disabled: true` is shown but cannot be picked, in the plain dropdown, the searchable combobox
  and the multi-select. A row with `separator: true` (`Select::separator()`) shows a divider line, which is hidden
  while searching. Option rows without the field's `optionValue` and `optionLabel` keys fall back to `value` and
  `label`, and a map takes an object as its value. See `docs/fields/selection-fields.md#disabled-options-and-separators`.
* Checkboxes with `optionColumns` show their options as rows of a table with a column per key and a checkbox named
  after the option label. `selectAll` adds "Select all" and "Select none" buttons that leave disabled options alone.
  The new messages are `selectAll`, `selectNone` and `selectOption`, in English and Dutch. A map of checkbox options
  takes an object as its value. See `docs/fields/selection-fields.md#table`.
* A text field with `charset` drops every character outside that class while typing and on paste, and keeps the caret
  in place. `uppercase` turns the text into capitals as it is typed, before the charset is applied.
* A text field with `suggestions` gets a `<datalist>` with the id `{field id}-suggestions`, unique per form and per
  repeater row.
* A textarea takes `rows`.
* New `display` field: shows its `content`, or the result of its `expression` (the language of `->if()`, inside a
  repeater on its own row) as text in an `<output>` with the field id. It is left out of the form data, also when the
  defaults carry its name, out of repeater rows and out of remembered values. See `docs/fields/display.md`.
* A `->if()` condition or Display expression that throws now counts as false and hides its field, with a warning in
  the console during development. Before, a failing condition showed the field.
* Conditions and expressions work on forms with dotted field names. `address.city` reads the field
  `address.city` as a nested value, and `form['address.city']` reads it by its full name. Before, one such field made
  every condition of the form throw and show its field. Field names that are no JavaScript identifier, or are a reserved word such as
  `class`, are only reachable through `form`, and `form` always means the form itself.
* Checkboxes read the value and label of an option row from `optionValue` and `optionLabel`, as documented, and fall
  back to `value` / `id` and `label` / `name`. Before, they only read `value` and `label`.
* The label of a checkbox group names the group (`role="group"` with `aria-labelledby`) instead of pointing at an id
  that did not exist.
* The label of a multi-select points at its trigger button instead of an id that did not exist.
* Requires laravel-form-builder 1.19 and supports schema version 1.17.

## 1.23.0 - 2026-11-16
* Every repeater row has a key of its own, so its inputs stay with the row when another row is removed or the rows are
  reordered. Before, the rows were keyed by position and the state of an input could end up on the next row. The key
  is not part of the value and is not submitted. Field ids stay based on the row position.
* A repeater with `->table()` (laravel-form-builder 1.18) shows its rows as a table: the labels, required asterisks and
  help once in a header row, one row per item with its remove button, and errors under their cell. Each input keeps a
  visually hidden label, so a screen reader still names it. On a narrow screen the table scrolls sideways inside its
  box. See `docs/fields/repeater.md#table`.
* In a repeater table each input points at the help in its column header with `aria-describedby`, the actions column
  has a visually hidden "Actions" header, and a sub-field whose `->if()` does not hold leaves its cell empty under a
  header that stays. In every repeater view a remove button is named after its row, such as "Remove row 3". The new
  messages are `actions` and `removeRow` (`Remove row :number`), in English and Dutch.
* An `aria-describedby` given to a field, for example through `field-overrides`, now lands on its input instead of
  the wrapper around it.
* A repeater collects the errors of its rows once per change instead of once per cell, which keeps long tables quick.
* `columnWidth` on a sub-field sets the width of its column in a repeater table. Columns without it share the rest
  and get at least `8rem`.
* Forms and sections take `5`, `6` and `12` columns. They are a single column below `md`; `5` and `6` show 3 columns
  and `12` shows 6 up to `lg`, and spans shrink along. `7` to `11` columns become `6`, more than `12` becomes `12`.
  Before, everything above `4` became `4`. See `docs/columns.md#breakpoints`.
* Requires laravel-form-builder 1.18 and supports schema version 1.16.

## 1.22.0 - 2026-11-16
* Every field id carries the id of its form: `{form id}-{field name}`, and inside a repeater
  `{form id}-{repeater}-{row}-{field}`. Labels, option, checkbox, toggle, tab and help ids follow, so two forms with the
  same field on one page no longer share ids and a label no longer focuses the field of the other form. A form without
  an id gets one from Vue's `useId()`, which is also set on the `<form>` element. The `name` attributes do not change.
  See `docs/vue-usage.md#field-ids`.
* Warning: field ids changed. A selector on `#fieldname` in CSS, Playwright, Dusk or `document.querySelector()` no
  longer finds the field. Use `#{formId}-{name}` (for example `#login-email`), `[name="email"]` or the label.
* An error on an element of an array field, such as `ids.0` for checkboxes `ids` or `period.start` for a date period,
  shows under that field instead of nowhere. An error on the field itself takes precedence. Repeater, tags, file and
  translatable fields keep showing their entry errors as before.
* `<Form>` takes a `transform` prop, a function that adjusts the payload of an Inertia submit after the form's own
  transform (blank values dropped on `GET`, `_method` added on an upload). Before, `<Form>` overwrote any transform a
  page set on the form.
* `docs/vue-usage.md` lists the field names laravel-form-builder 1.17 refuses because Inertia's `useForm()` uses them.

## 1.21.1 - 2026-11-13
* A single checkbox rendered outside the field renderer, for example from a field slot, now shows the required
  asterisk of the field it belongs to. Before, its `markRequired` prop fell back to `false` instead of the field.

## 1.21.0 - 2026-11-13
* The date picker always shows six weeks, filled with the muted days of the months around it, so paging to a month
  of five weeks no longer moves the month buttons and a second click lands on the button instead of a date. This holds
  for the single date, the period and the date and time picker, and for the touch picker.
* A field with `markRequired` (laravel-form-builder 1.16 sends it for every field whose rules contain `required`)
  shows an asterisk after its label, hidden from screen readers, followed by a visually hidden "(required)" /
  "(verplicht)" from the new `required` message. This holds for every field with a label, also radio and checkbox
  groups, toggles and single checkboxes, and for the required locales of a stacked translatable field. The asterisk
  uses the new `required` theme key (`ml-0.5 text-red-600`). `fieldOverrides` takes `markRequired` too. See
  `docs/fields/common-options.md`.
* A field with `helpText` (`->helpText()` or `->help($text, html: false)` from laravel-form-builder 1.16, or
  `fieldOverrides`) shows its help as plain text with its line breaks kept, instead of rendering `help` as HTML.
  `help` still renders as HTML.
* A wizard with `stepParam` (`$form->stepParam('step')` from laravel-form-builder 1.16, or the new `step-param` prop on
  `<Form>`) keeps its current step in the query string. The URL is replaced on every step change, with
  `router.replace()` inside an Inertia page and `history.replaceState()` elsewhere. On load the wizard opens the step
  from the URL when it exists, is visible and every earlier step has its required fields filled, and otherwise the
  remembered or first step. The parameter is left out of the `remember` key, so a refresh on a later step still
  restores the values. `:step-param="false"` turns it off. See `docs/steps.md`.
* `docs/validation.md` documents the `UsesForm` trait for form requests from laravel-form-builder 1.16.
* Requires laravel-form-builder 1.16 and supports schema version 1.15.

## 1.20.0 - 2026-11-07
* A select with `optionCode` (`Select::optionCode()` from laravel-form-builder 1.15) shows the code of each option in
  its own fixed-width column with tabular figures, so the labels line up, also for an option without a code. This
  holds for the plain dropdown, the searchable combobox and the multi-select, for grouped and dependent options and for
  `searchUrl` results (`[{value, label, code}]`). The closed field shows the code with the label, also for
  `selected: {value, label, code}`. Codes are rendered as text. Without `optionCode` nothing changes. See
  `docs/fields/selection-fields.md`.
* The searchable combobox and the multi-select match every word of the search on its own, against the code and the
  text of the label. Before, the combobox searched the label's HTML, so a search could match markup.
* Requires laravel-form-builder 1.15 and supports schema version 1.14.

## 1.19.0 - 2026-11-07
* A file field shows the errors of single files (`files.0`, `files.1`, ...) under the field, each message once, unless
  the field has an error of its own. Before, they showed nowhere. With `Files::fileRules()` from laravel-form-builder
  1.14 the rules per file live on the field. See `docs/fields/file.md`.
* A select follows `optionOrder` from laravel-form-builder 1.14, so options given as a map keep the server order
  instead of being sorted by numeric key in the browser.
* Option rows with a `group` (`Select::optionGroups()`, or a `group` key on any row or `searchUrl` result) show under a
  heading per group in the dropdown, the searchable combobox and the multi-select.
* A select with `dependentOptions` (`Select::optionsFor()`) shows the options for the current value of the other field
  and clears a choice that is no longer listed. Inside a repeater it reads the other field from the same row. A boolean
  value (checkbox or toggle) matches the keys `1` and `0`. See
  `docs/fields/selection-fields.md`.
* `Repeater::inline()` renders each row as one line: the sub-fields side by side with the row actions at the end. On
  small screens a row stacks in a card. Before, the sub-fields still stacked inside a numbered card.
* Server errors of a repeater row (`lines.1.amount`) show under that sub-field in that row. Before, they showed nowhere.
  See `docs/fields/repeater.md`.
* Requires laravel-form-builder `^1.14`. `SUPPORTED_SCHEMA_VERSION` is now `1.13`.
* The `docs/` folder ships in the installed package again, so `vendor/tranquil-tools/laravel-vue-form-builder/docs`
  holds the documentation of the installed version.

## 1.18.0 - 2026-11-06
* `inputClassName` in a field's schema (`->inputClass()` from laravel-form-builder 1.13) adds classes to the element
  itself instead of the wrapper: the input, textarea, select and date trigger, checkbox, each option of a checkbox or
  radio group, each radio tile, the switch, the tags box, the key-value inputs, each locale of a translatable field,
  the WYSIWYG editor and the button of `Button`, `Submit` and `DeleteButton`. On most elements it merges through
  `cn()`, so a conflicting utility replaces the default one.
* `wrapperClassName` sets the wrapper class like `className`, which keeps working. When both are set,
  `wrapperClassName` wins. Both work in `fieldOverrides`.
* `SUPPORTED_SCHEMA_VERSION` is now `1.12`. See `docs/fields/common-options.md`.

## 1.17.0 - 2026-11-06
* Event listeners passed through `fieldOverrides` (`onClick`, `onFocus`, `onBlur`, `onKeydown`, ...) land on the
  field's own element instead of on the wrapper around it: the button of `Button`, `Submit` and `DeleteButton` (also
  when it asks for confirmation), the input of text, email, password, number, money, colour, time, file and tags
  fields, the textarea, the trigger of a select or date field, the checkbox and the switch. The field's own handlers
  keep running. Other unknown attributes stay on the wrapper as before. See `docs/vue-usage.md`.
* laravel-form-builder 1.12 refuses `->attributes(['@click' => ...])` and other Vue directives with a clear exception,
  instead of a page that breaks in the browser.

## 1.16.1 - 2026-11-03
* Radio tiles no longer show a radio dot: the whole card is the choice, and the selected card shows its label in bold.
* The tile accent (border and light background of the selected card) follows the new CSS variable `--form-tile-accent`,
  falling back to the theme's `--primary`, so an app can give tiles its brand colour.

## 1.16.0 - 2026-11-03
* Radio fields with `tiles` (`Radio::tiles()` from laravel-form-builder 1.11) show each option as a large selectable
  card: the label in bold, the option's `description` (or `help`) as a second line, a primary border and a light
  primary background when selected, a focus ring on keyboard focus and a dimmed card when disabled. The cards sit in
  one column on a phone and in up to three columns from 640 px. The arrow keys move the choice as in any radio group.
  `SUPPORTED_SCHEMA_VERSION` is now `1.11`. See `docs/fields/selection-fields.md`.
* New `remember` prop on `<Form>` (`remember` or `remember="name"`): the typed values, and on a form with steps the
  current step, are kept in the tab's `sessionStorage` under the form id (or the name) and the page URL, and come back
  when that page is reloaded. Opening the page again by a link starts from the server's values. A successful submit
  forgets them. Password, file, hidden and reCAPTCHA fields are never stored. Off by default, and not meant
  for pages rendered with SSR. See `docs/vue-usage.md`.
* Every step in the step indicator gets the same width, whatever the length of its title. A long title wraps to a
  second line and is cut off with an ellipsis after that. On a phone the indicator shows only the numbered circles;
  the title of the current step is the heading below it.
* On a desktop, where the touch picker opens as a popover, its date and time buttons have the height and text size of a
  regular input (`h-9`, small text) instead of the 48 px phone size. Phones and touch screens keep the large buttons.

## 1.15.0 - 2026-11-03
* The touch picker (`touchPicker()`) opens as a compact popover under its button on a desktop (at least 640 px wide
  with a mouse or trackpad) instead of a large centred dialog. Phones and other touch screens keep the bottom sheet.
* New `TouchTimePicker` component: one time button that opens the hour and minute buttons of the touch picker, with
  `times` or `hour-from`/`hour-to`/`minute-step`, `disabled-times`, `is-disabled` and `clearable`. A minute is
  disabled when its time is, an hour when all its minutes are. See `docs/fields/date-time.md`.
* The hours and the minutes of the touch picker sit side by side: an hour grid, a divider and a column of minute
  buttons of the same size, under the headings "Uur" and "Minuut". New form message `minute`, in English and Dutch.
* `DialogContent` passes attributes such as `data-*` on to the dialog element instead of dropping them.

## 1.14.0 - 2026-11-03
* Forms with `Step` fields (from laravel-form-builder 1.10) show one step at a time, with a step indicator ("Stap 1
  van 3"), large Back and Next buttons and the submit button on the last step. Steps whose fields are all hidden are
  skipped, Enter moves to the next step, and a failed submit jumps back to the first step with an error. Each step
  gets a `step-{name}-before` and `step-{name}-after` slot. See `docs/steps.md`.
* With `FormConfig::validateSteps()`, Next first validates the visible fields of the step on the server with a
  Laravel Precognition request (`Precognition-Validate-Only`) and only moves on when they pass. The route needs the
  `HandlePrecognitiveRequests` middleware and the action a form request.
* A date field with `touchPicker()` shows a large date button and a separate time button. They open a sheet with
  48 px day buttons (today ringed) and a sheet with one button per hour and per minute step (`minuteStep()`,
  `hours()`), so nothing has to be typed on a phone. A picked day without a time gets the first hour, and a field
  that is not required gets a "Wissen" button that empties it. Min/max dates, disabled weekdays and dates, week start, locale
  and timezone work as on the regular picker; range fields keep the regular picker. See `docs/fields/date-time.md`.
* `SUPPORTED_SCHEMA_VERSION` is now `1.10`.
* New form messages: `pickTime`, `hour`, `done`, `step`, `stepOf`, `previousStep`, `nextStep`, `save`,
  `checkingStep` and `stepCheckFailed`, in English and Dutch.

## 1.13.6 - 2026-10-30
* Fix `space-y-*` on a one-column form with its own `FormConfig::class()` no longer spacing the fields apart. Since
  1.13.4 the fields sat in a `contents` wrapper, so `space-y-*` on the form only reached that wrapper and the fields
  stuck together. The fields of such a form are now direct children of the form again, so `space-y-*` and
  `grid gap-*` both work on them. See `docs/columns.md`.

## 1.13.5 - 2026-10-30
* The clear button of a `clearable` time field sits inside the field, on the right, instead of as a separate button
  next to it, the same as on a clearable select. The time gets room on the right so it never runs under the cross.

## 1.13.4 - 2026-10-29
* Fix a one-column form with its own `FormConfig::class()` (for example `grid grid-cols-5` with `col-span-5` fields)
  squeezing all fields into one narrow grid cell. Since 1.11.0 the fields sat in a `space-y-4` wrapper inside the
  form, which became a single cell of the form's grid. That wrapper is now `contents` when the form has a class of
  its own, so the form's classes lay out the fields again, `space-y-*` included. A form without a class keeps the
  `space-y-4` spacing. See `docs/columns.md`.

## 1.13.3 - 2026-10-27
* The Artisan Commands page documents both generators in full: the options of `make:form` and `make:form-request`,
  how `make:form-request` finds the form class, the generated request, and how to override the stubs from `stubs/`.
* The CrudBuilder page explains what `make:crud` generates on the form side, with an example form class and edit
  action, and when to use the CrudBuilder instead of FormBuilder alone.

## 1.13.2 - 2026-10-26
* The clear button of a `clearable` select sits inside the field, before its arrow, instead of as a separate button
  next to it. A long label is cut off before the cross.

## 1.13.1 - 2026-10-26
* Updates the development dependencies in the lockfile for security advisories: undici 7.30.1 (denial of service via
  excessive content-encodings) and vite 8.3.5 (launch-editor path checks on Windows). The published package is unchanged.

## 1.13.0 - 2026-10-24
* A `select` with a `searchUrl` (from `Select::searchUrl()` in laravel-form-builder) searches its options on the server:
  it fetches `GET {url}?q=<term>` debounced 250 ms from `minSearchLength` characters on, with the session cookie and
  `Accept: application/json`, and lists the `[{value, label}]` it gets back as text. A non-OK answer shows "Zoeken is
  mislukt, probeer het opnieuw". The stored value shows the label from `selected: {value, label}` without a search.
  A `search` function in `fieldOverrides` still takes precedence over the url.
* The search input of a searchable select is named after its placeholder, and its hints ("Typ om te zoeken",
  "Zoeken...", no results, failure) sit in a polite live region so screen readers announce them.
* `SUPPORTED_SCHEMA_VERSION` is now `1.9`, the version laravel-form-builder emits with `searchUrl`.

## 1.12.3 - 2026-10-23
* A `TreeView` with an `externalType` accepts drops from outside the tree, such as a list beside it, and emits
  `external-drop` with the parsed drag data, the target node and the position. Other drags are ignored.

## 1.12.2 - 2026-10-23
* A `clearable` select shrinks its trigger to make room for the clear button, so the button no longer sticks out past
  the field when the select fills its column.

## 1.12.1 - 2026-10-23
* A remote-search `select` renders its option labels as text instead of HTML, because they come from user data.
  Closing the dropdown forgets the typed term and the results, so it never offers results that were fetched for an
  earlier context. A failing search says "Zoeken is mislukt" instead of "Geen resultaten".
* A nested `TreeView` receives its parent's drag state as a prop instead of through provide/inject, so a tree
  rendered inside another tree's `actions` slot keeps a drag state of its own.

## 1.12.0 - 2026-10-23
* A draggable `TreeView` shares its drag state with its nested levels, so a node can be dropped on a node of another
  level; before, only drops within the same list arrived. A node is never dropped into its own subtree, and a node with
  `draggable: false` stays in place but still accepts drops.
* A `select` field takes a `search` function (through `fieldOverrides`) and then fetches its options while the user
  types, debounced 250 ms, from `minSearchLength` characters on. A stored value outside the results is kept and shown
  with `selectedLabel`. The combobox says "Typ om te zoeken" below the minimum and "Zoeken..." while a call runs.

## 1.11.0 - 2026-10-20
* A one-column form spaces its fields `space-y-4` apart, the same vertical gap as the multi-column grid, so a form
  no longer needs a spacing class of its own to keep its inputs from touching. The fields now sit in one `div`
  inside the `form`, so a `space-y-*` class on the form itself no longer changes the gap between them.

## 1.10.2 - 2026-10-14
* Test hooks for browser recordings: a named button, submit or delete field renders `data-testid="field-<name>"`
  (its confirm button `field-<name>-confirm`), a wysiwyg field wraps its editor in `field-<name>`, a repeater's add
  button is `field-<name>-add`, and every tab and its close button carry `<variant>-tab-<key>` and
  `<variant>-tab-<key>-close`. A date field's picker button gets the field name as `id`, like the other inputs.

## 1.10.1 - 2026-10-14
* A `tags` field that reaches its `max` keeps its input, read-only and narrow, instead of hiding it, so the keyboard
  focus stays in the field and Backspace still removes the last chip.
* A tag suggestion shows its value under the label only when the label does not already contain it, so
  `Jane Doe <jane@example.com>` no longer repeats the address.
* The Jodit adapter restores list bullets, numbers and the blockquote indent that the Tailwind preflight removes.

## 1.10.0 - 2026-10-13
* Add a `tags` field built on reka-ui `TagsInput` and `Combobox`. A comma, semicolon, Enter, Tab or blur turns the typed
  text into a chip, a pasted list is split on commas, semicolons and newlines, and Backspace and the arrow keys select
  and remove chips. With `emails` a chip that is no e-mail address is marked; a server error on one entry (`to.1`)
  marks that chip and shows its message. With `suggestionsUrl` the field fetches `GET {url}?q=` debounced and offers
  `[{ value, label }]` in a keyboard-navigable list; the chip then shows the label. `max` stops adding chips. A string
  default such as `"a@example.com, b@example.com"` is read as a list.
* A file field with `currentFiles` lists them above the upload input with name, link and size, each with its own remove
  toggle. The remove flag then holds the removed keys and posts them as `remove_<name>[]`.
* Wysiwyg profiles: a field with `features` hands them to its adapter as the new optional `features` prop. Quill, Jodit
  and HugeRTE map them to their own toolbar (Quill also to a `formats` whitelist) and leave out what they cannot do;
  HugeRTE drops a feature whose plugin is not imported and warns during development. `config` is laid over the profile,
  so explicit options win: plain objects are merged key by key (`modules.clipboard` keeps the profile's
  `modules.toolbar`) and arrays are replaced. The textarea ignores profiles. The features each adapter supports are listed in the WYSIWYG
  docs.
* New messages `currentFiles` and `invalidEmail`, in English and Dutch.
* Supports schema version `1.8` of `tranquil-tools/laravel-form-builder` (`^1.7`).
* The package now ships PHP for installers: `TranquilTools\VueFormBuilder\Support\Installer\InstallsFrontendAliases`
  gives an install command `installAliases([...])` for the Vite aliases and `installTsPaths([...])` for the
  `tsconfig.json` paths, so a third-party package adds its alias in two calls. `ViteConfigPatcher`,
  `TsConfigPatcher` and the `DetectsPagesDirectory` trait moved here from laravel-vue-crud-builder unchanged, which uses
  them from this release on. See [Installer Support](docs/installer.md).
* Requires `tranquil-tools/laravel-form-builder` ^1.7 (schema `1.8`) and `illuminate/console` and `illuminate/support`
  (11, 12 or 13). The PHP tests run on Pest, next to the Node
  and Vitest suites.

## 1.9.0 - 2026-10-12
* Date `format` now supports the common Day.js tokens: `YYYY`, `YY`, `M`, `MM`, `MMM`, `MMMM`, `D`, `DD`, `d`, `dd`,
  `ddd`, `dddd`, `H`, `HH`, `h`, `hh`, `m`, `mm`, `s`, `ss`, `SSS`, `A`, `a` and `[escaped text]`. Month and day names
  follow the picker's locale (`ddd D MMM YYYY` shows `Sun 4 Oct 2026`, `zo 4 okt 2026` in Dutch). Up to 1.8 only
  `YYYY`, `MM`, `DD`, `HH` and `mm` were replaced, although the docs promised Day.js; those formats show exactly as
  before, and a field with a time whose format shows no hour still gets ` HH:mm` appended. A value stored in the
  field's own format (`04/10/2026` for `DD/MM/YYYY`) is now read instead of shown as empty. The submitted value is
  unchanged. `formatDate()` and `parseFormattedDate()` are exported.
* `<Form>` takes the form's columns from the schema (`FormConfig::columns()` in laravel-form-builder 1.6); the
  `columns` prop still wins.
* The public types and the date helpers can be imported from `@form-builder/types/...`, the only path the CrudBuilder
  installer maps in `tsconfig.json`: `@form-builder/types/form-builder` re-exports `DisabledDate`, `FormColumns`,
  `FormLayout`, `FormTheme`, `FieldSlotProps`, `FormMessages`, `FormMessagesConfig` and the `HttpForm*` types, and the
  new `@form-builder/types/dates` exports `isUnavailableDate()`, `calendarDateOf()`, `formatDate()`, `formatHasTime()`,
  `parseFormattedDate()` and `DisabledDate`. The package root exports `isUnavailableDate`, `formatDate`,
  `parseFormattedDate` and `FormColumns` as well. Existing import paths keep working.
* Docs: server-side validation of `minDate`/`maxDate`, labels in validation messages, the Day.js token table,
  `FormConfig::columns()`, the order of translatable locale names and a TypeScript section in Installation.
* Supports schema version `1.7` of `tranquil-tools/laravel-form-builder` (`^1.6`), which adds the form-level `columns`.

## 1.8.0 - 2026-10-12
* Date fields and the standalone `DatePicker` take `disabledWeekdays` (`0` = Sunday … `6` = Saturday) and
  `disabledDates` (`'Y-m-d'` strings and `{ from?, to? }` ranges). Those days are struck through and cannot be
  clicked, and the "Today" button is disabled on such a day. The `DisabledDate` type is exported from the package root
  and from `components/ui/date-picker`.
* A section with `columns` (1 to 4) lays out its own fields in a responsive grid, and a field with `columnSpan` (a
  number or `full`) takes that many columns. A nested section without `columns` inherits the nearest section's. The
  `columns` prop of `Form` and `FormRenderer` now accepts `3` and `4` as well.
* Fix `fullWidth` given through `field-overrides` being ignored by the two-column grid, although the docs show it that
  way. `columnSpan` works there too.
* A radio option link with a `target` other than `_self` renders as a plain anchor with that target and
  `rel="noopener noreferrer"`, also for an internal link that would otherwise navigate through Inertia.
* Docs: new [Columns](docs/columns.md) page, disabled dates, the `DatePicker` component, link targets, friendly
  validation attribute names for translatable fields and money bound messages. Fix the date range docs, which named
  the submitted keys `from` and `to` instead of `start` and `end`.
* Supports schema version `1.6` of `tranquil-tools/laravel-form-builder` (`^1.5`), which adds `disabledWeekdays`,
  `disabledDates`, `columns`, `columnSpan` and option `target`.

## 1.7.0 - 2026-10-11
* **Icons now come from `@lucide/vue` instead of `lucide-vue-next`.** `@lucide/vue` is the maintained successor with
  the same icon names, and the one the current Laravel Vue starter kit installs, so most applications already have
  it. An application that only has `lucide-vue-next` runs `npm install @lucide/vue` when upgrading; nothing else
  changes. This is the one upgrade step in this release, which is why it is a minor and not a major.
* Add the `money` type: an amount edited as a localised decimal with its currency symbol (`1.234,50 €`, `$1,234.50`),
  held and submitted as whole minor units. Typing is forgiving (`12,5`, `12.50` and `€ 12,50` in Dutch); on blur the
  amount is formatted; text that is no amount stays as typed and is marked invalid.
* Add the `translatable` type: one value per locale as `{ nl: ..., en: ... }`, with a tab per locale (or stacked
  inputs), the inner field per locale, its errors under its own input and a dot on the tab of a locale with an error.
  A plain stored string loads into the default locale.
* A single checkbox and a toggle show their label once, next to the control, instead of above it as well. With a
  `checkboxLabel` the label stays above.
* `hideLabel` hides a label visually on any field and keeps it for screen readers; a horizontal layout then drops the
  label column.
* A password with `stored` shows a masked placeholder and the hint that leaving it empty keeps the stored value; with
  a `removeFlag` a "Remove the stored value" checkbox submits that flag.
* `<Form>` resets after a successful submit with `resetOnSuccess` from the schema or the `reset-on-success` prop. File
  fields always forget the chosen file (and untick their remove checkbox) after a successful submit, so a second
  submit does not upload it again.
* Errors whose key belongs to no field (`conflicts`, `form`, a failed HTTP request) show at the top of the form in a
  `role="alert"` block. The `form-errors` slot replaces it; `formErrors` is exposed on the component.
* A `GET` form submits as a query string through an Inertia GET visit with `preserveState` and `preserveScroll`,
  without blank values, to the current path when there is no action. `submitOnChange` (schema or prop) submits 300 ms
  after the last change; `submit-delay` changes that.
* Radio options show a `description` as text and an optional link (`href`, `linkLabel`) next to the label. Only
  relative, `http`, `https`, `mailto` and `tel` links render; a link starting with `/` navigates through Inertia.
* Fix radios grouped by the core (type `radios`) rendering as "Unknown field type".
* Fix a textarea without an `id` and `name`, so its label points at it.
* The sources pass `vue-tsc` in strict mode, so applications can type-check their pages together with them, and CI
  runs `npm run typecheck`. Fixes the reported errors in the radio group, the tree view slots, the Quill adapter and
  the missing HugeRTE Vue types.
* Built-in texts `storedValue`, `removeStoredValue` and `containsErrors` in English and Dutch.
* Supports schema version `1.5` of `tranquil-tools/laravel-form-builder` (`^1.4`), which adds `money`,
  `translatable`, `hideLabel`, `stored`, `resetOnSuccess`, `submitOnChange` and the option details.

## 1.6.0 - 2026-10-11
* Date fields with a time take a timezone (`timezone` and `serverTimezone` from the schema). The picker then shows and
  edits the time in that timezone, whatever the browser's is, and sends ISO 8601 with the offset
  (`2026-10-11T14:30:00+02:00`) instead of a bare wall-clock time. `browser` means the user's own timezone. Values
  without an offset are read in the server timezone. Without a timezone nothing changes.
* `<Form>` takes `action`, `method` and `defaults` props, so one schema serves a dialog per table row without cloning
  it. `defaults` merge over the schema defaults; when they change, the form loads them and clears its errors.
* Every built-in text is translatable. English is the default, Dutch is built in. The locale comes from the `locale`
  prop, `configureFormMessages({ locale })`, the schema's `locale` (the app locale, sent by the core), then `en`.
  `configureFormMessages({ messages })` adds a language or overrides single messages, the `messages` prop does so for
  one form. This replaces the hardcoded Dutch "Kies datum", "Vandaag", "Zoeken...", "Geselecteerd" and "Keys moeten
  uniek zijn." and the hardcoded English labels elsewhere. Weekday and month names follow the locale through `Intl`.
* File fields show the current file (`currentUrl`, `currentName`) as a link, with a thumbnail when it is an image
  (`preview: false` turns that off). With a `removeFlag` a "Remove current file" checkbox submits that flag.
* Add the `section` type: a heading with an optional description that groups fields. Its fields are ordinary form
  fields for values, conditions and errors; in two columns a section spans both and lays out its own fields in two.
* A form with a file and the method `PUT`, `PATCH` or `DELETE` is sent through Inertia as a `POST` with `_method`, as
  the HTTP transport already did, because PHP does not parse multipart bodies for other methods.
* The time inputs of the date picker have an aria label.
* Fix a date format with a time in it (`DD-MM-YYYY HH:mm`) showing the time twice.
* Fix a multiple select showing no placeholder at all.
* Supports schema version `1.4` of `tranquil-tools/laravel-form-builder` (`^1.3`), which adds `section`, the timezone,
  the current file, the remove flag and the form locale.

## 1.5.0 - 2026-10-02
* Add a `Time` field (type `time`) for a time of day as `HH:MM`. Typing is forgiving: on blur or Enter `9` becomes
  `09:00`, `930` becomes `09:30` and `9.30` becomes `09:30`; input that is no time stays as typed and is marked
  invalid. Focus opens a list of times in steps of `step` minutes (default 15, limited by `min` and `max`), scrolled to
  the current value or the current time. ArrowUp and ArrowDown move by the step and wrap around midnight, Enter
  commits, Escape closes. A field that is not required gets a clear button.
* Add a `PopoverAnchor` to the popover components.
* Supports schema version `1.3` of `tranquil-tools/laravel-form-builder` (`^1.2`), which adds the `time` type.

## 1.4.0 - 2026-10-01
* Buttons render an HTML label. `Button`, `Submit` and `DeleteButton` show `labelHtml` from the schema as-is, so an
  icon (or other markup) can sit on the button; a plain `label` stays text. `ariaLabel` from the schema becomes the
  button's `aria-label`, for icon-only buttons. The confirm dialog keeps showing the plain label.
* Supports schema version `1.2` of `tranquil-tools/laravel-form-builder` (`^1.1`), which adds `labelHtml` and
  `ariaLabel`. Older cores keep working; their buttons simply have no HTML label.

## 1.3.4 - 2026-10-01
* Bump the dev dependency `undici` to 7.30.0 for the TLS certificate validation bypass in `BalancedPool`. It only
  reaches the test suite through `jsdom`; nothing that ships changes.
* Bump the dev dependencies `vitest` to 4.1.11 and `brace-expansion` to 2.1.7 for their audit advisories.

## 1.3.3 - 2026-10-01
* Fix modal dialogs ignoring every click inside them. `DialogContent` bound all of its props onto reka's
  `DialogContent`, and Vue fills unset boolean props with `false`, so reka received `trapFocus: false` and
  `disableOutsidePointerEvents: false` instead of its modal defaults. The page kept `pointer-events: none` while the
  content never got it back, so a click inside landed on the overlay and closed the dialog. It now forwards only the
  props that were set, and forwards reka's events (`escapeKeyDown`, `pointerDownOutside`, `focusOutside`,
  `interactOutside`, `openAutoFocus`, `closeAutoFocus`) so an owner can intercept a dismissal.

## 1.3.2 - 2026-09-30
* Fix `->if()` conditions on a checkbox or toggle. An unticked field holds its false value (`'0'` by default), which is
  a truthy string in JavaScript, so a field behind `->if('form.is_active')` never disappeared. Conditions now see
  checkbox and toggle fields as real booleans; the values that are submitted stay exactly as they were.
* `Date` fields now honour `format` and `locale`. Both were declared on the form schema but not on a field, so the
  props never reached `DateField` and every date trigger rendered through the browser default: a Dutch admin saw
  `12/20/2026` for a field configured as `DD-MM-YYYY`. The stored value was never affected.

## 1.3.1 - 2026-09-17
* Allow @vueuse/core 15 in the peer range

## 1.3.0 - 2026-09-17
* Add `transport="http"` to `Form`, which submits over `fetch` and keeps the page where it is instead of going through
  Inertia. The built-in submitter sends the CSRF token Laravel expects, switches to `multipart/form-data` with a spoofed
  `_method` as soon as a field holds a file, and spreads nested values into `filters[status][0]=open` style query
  parameters. Pass your own `submitter` and `errorAdapter` to talk to an API that answers in another shape.
* Add `columns="2"` for a responsive two-column form and `layout="horizontal"` for labels beside their control. A
  single-column form still renders exactly the markup it did before, without a wrapper element around the fields.
* Add a `ColorField` with optional swatches, a `clearable` single `Select` that can be emptied again, and the
  `TreeView`, `SortableList` and `Tabs` components for the screens around a form.
* A field whose name collides with the form API (`data`, `errors`, `reset`, `post`, …) now throws on setup instead of
  silently replacing that method.

## 1.2.4 - 2026-09-17
* Fix a checkbox or toggle nobody touches being submitted as an empty string. Laravel's `ConvertEmptyStringsToNull`
  middleware turns that into `null`, which a `NOT NULL` boolean column refuses, so saving a form with an unticked box
  ended in an integrity constraint violation. Such a field now starts on its own `falseValue`, the same value it gets
  when you tick it off yourself. A stored `false` still reads as false, and a stored `null` is read as false too.

## 1.2.3 - 2026-08-27
* Fix the autofocus of the search field in a searchable `Select` and in `MultiSelect`: it relied on the `openAutoFocus`
  event of the popover, which does not fire in every host application. The focus is now applied when the dropdown opens.

## 1.2.2 - 2026-08-26
* The search field of a searchable `Select` and of `MultiSelect` now receives focus as soon as the dropdown opens, so
  you can type without clicking the field first.

## 1.2.1 - 2026-08-18
* Bump nanoid to 3.3.18 to close the advisory

## 1.2.0 - 2026-08-14

**Upgrade note — the PHP now lives in `tranquil-tools/laravel-form-builder`.** This package is the
Vue renderer and requires the core, so `composer update` pulls it in and no application code changes:
the `TranquilTools\FormBuilder\` namespace is unchanged. Two things move. The config file is now
`config/form-builder.php`, published with `--tag="form-builder-config"`; an existing
`config/vue-form-builder.php` still works and its values win, with a deprecation warning under
`APP_DEBUG`. Translations answer to `form-builder::` as well as the old `vue-form-builder::`.

**Upgrade note — WYSIWYG editors are now opt-in.** If you use `->editor('quill')`, or leave
`default-editor` at `quill`, add two lines to your app entrypoint:

```ts
import QuillEditor from '@form-builder/wysiwyg/QuillEditor.vue';
import { registerWysiwygEditor } from '@form-builder/wysiwyg/registry';

registerWysiwygEditor('quill', QuillEditor);
```

Without it those fields render a textarea plus a development warning instead of crashing.

* Add a WYSIWYG editor registry and a documented, engine-agnostic adapter contract: HTML in, HTML out,
  with `->options()` passed through untouched as the adapter's `config` prop.
* The package imports no editor implementation, so `npm run build` no longer fails in projects that
  never installed Quill. The Quill adapter moved to `resources/js/wysiwyg/QuillEditor.vue`.
* Drop `quill-image-resize-module` — unmaintained since 2022 and pinned to Quill 1. Registering Quill
  now needs `vue-quilly quill` instead of three packages.
* Add the `hugerte` and `jodit` adapters, both MIT, both opt-in like Quill. HugeRTE is the community
  fork of TinyMCE 6 and the migration path off TinyMCE 7's GPL; Jodit is driven through its engine API
  directly, with only the free `jodit` package supported. A third fixture builds both and asserts they
  reach the bundle.
* `package.json` declares the real import closure as `peerDependencies` with supported ranges
  (`reka-ui: ^2.9.4` among them), editor engines optional. It previously listed `reka-ui` as a
  dependency, which resolves nothing. Nothing to do unless your versions fall outside a range.
* The manifest, lockfile and CI config are `export-ignore`d, keeping dist installs to what consumers
  actually use.
* Two fixture applications in `tests/fixtures/` build the package the way a real project does and
  assert, in CI, that an engine reaches the bundle only when registered.
* Move the PHP core — fields, validation, config, translations, stubs, service provider and the
  `make:` commands — to `tranquil-tools/laravel-form-builder`, required from here. This package now
  ships `resources/js` and `docs` only and declares no `autoload`, so exactly one package owns the
  namespace. What produces schema is core; what reads schema is this renderer.
* Refuse to render a schema whose major `schemaVersion` this renderer does not implement: an error
  during development, a console warning in production. A core that adds a field type the renderer
  does not know can no longer render it as silently nothing.
* The editor registry guard runs on Node (`npm test`) instead of Pest, since the package no longer
  contains PHP. Same three assertions.
* Theme the wrapper, label, help text and error message of every field from `config/form-builder.php`
  or per field with `->theme([...])`. Layers merge through `tailwind-merge`, so overriding a colour
  keeps the size. Requires the core at `^1.0.1`. See [Theming](docs/theming.md).
* `<Form>` accepts a slot per field name, and per field type, replacing that field's rendering
  entirely. Name beats type. Slots reach fields nested inside a `Repeater` too.
* Fix: `->class()` was ignored by the checkbox, checkboxes, radio, toggle and WYSIWYG fields, which
  never passed it on to their wrapper. It now sets the wrapper class on every field type, as
  documented. If you relied on it doing nothing there, those wrappers change. As part of this the
  WYSIWYG field stops handing the class to its fallback textarea — that applied only when no editor
  was registered, and `className` is not part of the adapter contract.

## 1.1.2 - 2026-07-30
* Add `->stepper()` to the `Number` field, rendering increment/decrement buttons around the input.
* Add `->searchable()` to the `Select` field for a searchable combobox variant.
* Fix: `Select`, `Popover`, `MultiSelect`, and `DatePicker` content now portals into the nearest open InertiaUI modal instead of `body`, so dropdowns and comboboxes render above the modal instead of behind it.
* Add translatable labels for the stepper buttons and searchable select (`vue-form-builder::fields`), following the same pattern as button labels.

## 1.1.1 - 2026-07-29
* Fix: `DatePicker` no longer invents a date from an unparseable value. A `d-m-Y` string such as `29-07-2026` was read as `Y-m-d` and became a date in 1935, which could then be saved back over the stored value. `parseDate` now returns `null` unless the value is `Y-m-d` (optionally followed by a time) or an ISO 8601 string, and out-of-range months and days are rejected. An unparseable value renders the placeholder and emits nothing.

## 1.1.0 - 2026-07-17
* Fix: file fields no longer seed a stored string value (e.g. an existing filename) into the form, which caused `mimetypes` validation to fail when submitting without choosing a new file.
* Add `Repeater` field for repeatable groups of sub-fields (e.g. ingredient rows, steps), with add/remove/reorder, `min`/`max`, `itemLabel`, and `inline()` for horizontal row layout. Sub-field validation rules are expanded server-side into dotted wildcard rules (`name.*.subfield`).
* Add `buttons()` display variant to the `Checkboxes` field, rendering options as toggle pills instead of checkboxes.
* Add test coverage for all field types.

## 1.0.25 - 2026-07-03
* Add masked password/secret/token input support to KeyValue field with configurable pattern

## 1.0.24 - 2026-06-27
* Unify Button, Submit, and DeleteButton into shared base with variant support, confirm dialogs, and translatable labels (en/nl)

## 1.0.23 - 2026-06-23
* Fix `TextareaField` class passing to `BaseField` instead of `Textarea` component.

## 1.0.22 - 2026-06-04
* Add `options` prop to `Form` — passed as Inertia visit options (e.g. `{ preserveScroll: true }`) and merged into the form submission call

## 1.0.21 - 2026-05-26
* Set default label `'Save'` on `Submit` field so it serializes a non-null value — prevents Vue's `withDefaults` from being bypassed by `null`

## 1.0.20 - 2026-05-18
* Add `fieldOverrides` prop to `Form` and `FormRenderer` — reactive `Record<fieldName, Partial<Field>>` merged at render time, enabling dynamic field attribute changes (e.g. lock/unlock a field based on another field's value)

## 1.0.19 - 2026-05-18
* Add `onFieldChange` prop to `Form` and `FormRenderer` — callback `(field, value, form) => void` fires on any field change, enabling cross-field reactivity from the parent page

## 1.0.18 - 2026-05-18
* Add `->readonlyValueKeys(array)` to `KeyValue` field — marks specific keys' value inputs as readonly while keeping other rows editable

## 1.0.17 - 2026-05-12
* Add `->if('condition')` support on all fields for conditional visibility; supports both `form.fieldName` and bare `fieldName` reference syntax

## 1.0.16 - 2026-05-04
* Add an optional `->checkboxLabel(...)` to CheckboxField for customizing the label text of the checkbox itself, separate from the field label

## 1.0.15 - 2026-04-17
* Add Laravel 13 support

## 1.0.14 - 2026-04-07
* Update Reka UI dependecy to resolve Defu 6.1.4 vulnerability

## 1.0.13 - 2026-03-19
* Fix FormRenderer to render as a fragment (no wrapper div) so per-field className (e.g. col-span-N) participates in the parent form's grid layout
* Fix SubmitButton stretching full-width in grid layouts
* Fix SelectField and DateField to pass className through to BaseField wrapper

## 1.0.12 - 2026-03-19
* Fix DateField/DatePicker to support disabled and readonly props
* Fix DatePicker to correctly parse ISO 8601 date strings (e.g. from Laravel's Carbon serialization)

## 1.0.11 - 2026-03-19
* Fix FileField to emit File objects instead of string values

## 1.0.10 - 2026-03-18
* Fix for File::accept() to support both array and variadic string arguments

## 1.0.9 - 2026-02-25
* Quill fix: prevent duplicating the content after toggling the source code editor

## 1.0.8 - 2026-02-25
* Quill fix: remove &nbsp; replacement from text-change to prevent infinite loop

## 1.0.7 - 2026-02-25
* Quill fix: replace &nbsp; entities with regular spaces in all HTML output

## 1.0.6 - 2026-02-25
* Force Quill to preserve HTML structure and prevent extra line breaks
* Implement configurable HTML source editor toggle button for the Quill wysiwyg

## 1.0.5 - 2026-02-25
* Improve Quill wysiwyg's loading of initial HTML & reactiveness

## 1.0.4 - 2026-02-24
* Implement Recaptcha-field

## 1.0.3 - 2026-02-23
* Fix for setting a ->default(...) value in (multi)selects

## 1.0.2 - 2026-02-20
* Fix to avoid empty postdata
* Implement @succes event for closing modals, etc.

## 1.0.1 - 2026-02-20
* Improve handling of form values using Inertia's useForm
* This fixes an issue with the Quill wysiwyg values

## 1.0.0 - 2026-02-18
* Initial release
