# Selection Fields

## Select

A dropdown for selecting one or multiple options.

```php
use TranquilTools\FormBuilder\Fields\Select;

Select::make('country')
    ->label('Country')
    ->options([
        'nl' => 'Netherlands',
        'de' => 'Germany',
        'fr' => 'France',
    ])
    ->required()
```

A select without options still opens, with "No options" ("Geen opties") instead of an empty list. That includes a select
[unique within a repeater](#unique-within-a-repeater) whose options the other rows have all taken. The text is the
`noOptions` message, see [Translations](../vue-usage.md#translations).

### Populating from a model

```php
Select::make('category_id')
    ->label('Category')
    ->options(
        Category::query()->pluck('name', 'id')->toArray()
    )
    ->rules('nullable', 'exists:categories,id')
```

### Options from a collection of objects

When your options are a collection of objects (or arrays), specify which properties to use:

```php
Select::make('user_id')
    ->label('Assigned to')
    ->options(User::query()->get())
    ->optionLabel('full_name')   // default: 'name'
    ->optionValue('id')          // default: 'id'
```

Options given as a map keep the order you give them. The schema also sends `optionOrder` (the keys as strings),
because a browser would sort numeric keys such as ids. Values of a map always reach the browser as strings.

### Option groups

`->optionGroups()` shows the options under a heading per group, in the plain dropdown, the searchable combobox and the
multi-select alike. Each group is a map or a list of rows, as `->options()` takes:

```php
Select::make('post_id')
    ->label('Post')
    ->optionGroups([
        'Costs' => [7 => 'Rent', 2 => 'Energy'],
        'Income' => FinancePost::query()->where('kind', 'income')->get(['id', 'name']),
    ])
    ->searchable()
```

The schema sends one flat `options` list of rows that each carry a `group`; a map becomes rows under the field's
`optionValue` and `optionLabel` keys (`id` and `name` unless set). Any option row may carry a `group`, also rows given
to `->options()` and the `[{value, label, group}]` a `searchUrl` returns. Options of one group must follow each other;
a group that comes back later gets a second heading.

### Option codes

`->optionCode()` shows a code in its own column in front of each label, for example a ledger number in front of the
name of a finance post. The codes sit in a fixed-width column with tabular figures, so the labels line up; an option
without a code gets an empty cell. The search matches the code and the label, each word on its own (`8010 rent`), and
the closed field shows the code with the label.

```php
Select::make('post_id')
    ->label('Post')
    ->optionGroups([
        'Income' => FinancePost::query()->where('kind', 'income')->get(['id', 'name', 'code']),
        'Costs' => FinancePost::query()->where('kind', 'expense')->get(['id', 'name', 'code']),
    ])
    ->optionCode()               // default: 'code'
    ->searchable()
```

The rows carry the code under the key given to `->optionCode()` (`'code'` unless set), in `->options()`,
`->optionGroups()` and `->optionsFor()` alike; a map has no room for a code. The schema sends `optionCode` and the rows
unchanged. Without `->optionCode()` a `code` key in a row is ignored. A `searchUrl` answers with
`[{value, label, code}]`, and `->selected($value, $label, $code)` passes the code of the stored value. Codes are always
rendered as text. Labels stay as they were: HTML in static options, text from a search. The search never matches the
markup of an HTML label. The multi-select shows the column too.

Requires `tranquil-tools/laravel-form-builder` 1.15 and `laravel-vue-form-builder` 1.20 or newer.

### Disabled options and separators

An option given as an array with `'disabled' => true` is shown but cannot be picked, in the plain dropdown, the
searchable combobox and the multi-select alike. Rows take `value` and `label` (as a [Radio](#radio--radios) does) or
the field's `optionValue` and `optionLabel` keys; a map takes an array as its value. `Select::separator()` puts a
divider line between two options. It has no value and is hidden while searching.

```php
Select::make('caliber')
    ->label('Caliber')
    ->options([
        ['value' => '22/24', 'label' => '22/24'],
        ['value' => '24/26', 'label' => '24/26', 'disabled' => true],
        Select::separator(),
        ['value' => 'other', 'label' => 'Other'],
    ])

Select::make('unit')->options([
    1 => 'Main hall',
    2 => ['label' => 'Attic', 'disabled' => true],
])
```

The field adds a `DisabledOption` rule (`TranquilTools\FormBuilder\Rules\DisabledOption`) that refuses a disabled
value, for a multiple select every value, from `->options()` and `->optionGroups()`. With `->optionsFor()` the
`DependentOption` rule refuses a value that is disabled in the list of the submitted other value; the same value may be
enabled in another list. A row's value is read from its `optionValue` key, then `value`, then the map key of a keyed
list, for disabled and dependent options alike (needs `tranquil-tools/laravel-form-builder` 1.26.9 or newer). A stored
value that has become disabled still shows as the chosen option, but saving the form with it fails validation: give
such a value its own enabled option when it has to stay. A select with a `searchUrl` has no options up front and gets
no such rule.

Requires `tranquil-tools/laravel-form-builder` 1.19 and `laravel-vue-form-builder` 1.24 or newer.

### Options that depend on another field

`->optionsFor(string $field, array $optionsPerValue)` shows the options listed for the current value of another field.
When that value changes, a choice that is no longer listed is cleared.

```php
Radio::make('direction')
    ->options(['expense' => 'Expense', 'income' => 'Income']),

Select::make('post_id')
    ->label('Post')
    ->optionsFor('direction', [
        'expense' => $expensePosts,
        'income' => $incomePosts,
    ])
    ->searchable()
    ->rules(['required', 'integer'])
```

Each list is a map or a list of rows (rows may carry a `group`). A row without a value key gets its map key as value
(needs `tranquil-tools/laravel-form-builder` 1.26.9 or newer). The field adds a `DependentOption` rule
(`TranquilTools\FormBuilder\Rules\DependentOption`) that only accepts a value listed for the submitted value of the
other field, for a multiple select every value. Inside a `Repeater` the other field is read from the same row. A
boolean value of the other field (checkbox or toggle) matches the keys `1` and `0`. A
dependent select cannot also use `->searchUrl()`.

### Unique within a repeater

`->uniqueInRepeater()` on a select inside a [repeater](repeater.md) hides an option from a row once another row of
the same repeater chose it in the same field. The row's own value always stays in its list, and an option shows again
as soon as the other row picks something else or is removed.

```php
Repeater::make('lines')->fields([
    Select::make('product_id')
        ->options($products)
        ->searchable()
        ->uniqueInRepeater()
        ->rules(['required', 'distinct']),
    Number::make('quantity'),
])
```

- With `->multiple()` every value another row chose is hidden.
- It works with `->optionGroups()` (a group whose options are all taken loses its heading), `->optionsFor()`,
  `->searchable()` and `->searchUrl()` results alike.
- A row whose select is hidden by `->if()` or a server condition does not count: its value is not submitted.
- Only rows of the same repeater count. In a nested repeater the rows of the inner repeater are compared with each
  other.
- It is a help in the form only and adds no rule. Add `distinct` to the sub-field to refuse a value chosen twice on
  the server. `->uniqueInRepeater(false)` removes the flag again.

Requires `tranquil-tools/laravel-form-builder` 1.28 and `laravel-vue-form-builder` 1.32 or newer.

### Multi-select

```php
Select::make('tags')
    ->label('Tags')
    ->options(Tag::query()->pluck('name', 'id')->toArray())
    ->multiple()
    ->rules('array')
```

### Searchable

Renders a combobox with a filter input instead of a plain dropdown. Not available combined with `->multiple()`.

```php
Select::make('country')
    ->label('Country')
    ->options(Country::query()->pluck('name', 'id')->toArray())
    ->searchable()
```

The search placeholder and "no results" text are translatable, see [Translations](#translations).

### Server-side search

When the list is too long or too private to send to the browser, give the select a search url instead of options. The
field renders the searchable combobox and fetches `GET {url}?q=<term>` 250 ms after the user stops typing, from
`minSearchLength` characters on (default `1`). The url answers with the matches only:

```json
[{"value": 5, "label": "Jane Doe"}, {"value": "group:2", "label": "Sales"}]
```

```php
Select::make('accessor')
    ->label('User or group')
    ->searchUrl(route('mailbox.settings.accessors', $mailbox))
    ->minSearchLength(2)
    ->selected($access?->accessor, $access?->accessor_name)
    ->rules('required', new ExistingAccessor)
```

- A select with a search url never sends its `options`, also when `->options()` was called.
- `->selected($value, $label)` sends the stored value with its label as `selected: {value, label}`, so an edit form
  shows the label without searching. With `->optionCode()`, a third argument adds its code: `selected: {value, label,
  code}`. Without a label the value itself is shown. `null` sends nothing. It only names
  the value: the field value itself still comes from the form defaults, as for any other field.
- The field adds no rule of its own, because the options are not known up front. Validate the value on the server with
  an `exists`-style rule.
- The request carries the session cookie and `Accept: application/json`, so a normal web route behind `auth` works.
  Check in that route that the user may see what it returns.
- Labels are rendered as text, never as HTML. A failing request shows "Searching failed, try again" ("Zoeken is mislukt,
  probeer het opnieuw"); below the minimum the list says "Type to search". The search input is named after its
  placeholder and the search state is announced through a polite live region.
- Not available combined with `->multiple()`: that throws a `LogicException`.

Requires `tranquil-tools/laravel-form-builder` 1.8 and `laravel-vue-form-builder` 1.13 or newer.

### Remote search

When the search needs more control than a url, hand the field a `search` function through `fieldOverrides`. The
field then renders the searchable combobox, calls `search(query)` 250 ms after the user stops typing and lists what it
returns, read through `optionLabel` / `optionValue` like static options. A function cannot travel in a PHP schema, so
the caller supplies it and keeps control over the request: authentication, base URL and response shape.

`minSearchLength` (default `1`) sets how many characters are needed before the first call. A stored value that is not
among the results is kept; pass its text as `selectedLabel` so the closed field shows a readable label instead of the
raw value.

```vue
<Form
    :schema="form"
    :field-overrides="{
        brand_id: {
            search: (query) => api.searchBrands(query),
            minSearchLength: 2,
            selectedLabel: record.brand?.name,
        },
    }"
/>
```

### Clearable

A single select keeps its value once something is picked, because a native select has no empty state to go back to. Pass `clearable` to add a cross inside the dropdown, before its arrow, that empties the field again. It works on a plain and on a searchable select, and is hidden while the field is empty, disabled or readonly.

From laravel-form-builder 1.9.0 the form class sets it with `->clearable()`. The cross then gets the translated "Clear field" label unless `clearLabel` is set:

```php
Select::make('country_id')
    ->options($countries)
    ->clearable();
```

Without that method, or to set it per page, pass it through `fieldOverrides`:

```vue
<template>
    <Form
        :schema="form"
        :field-overrides="{ country_id: { clearable: true, clearLabel: 'Clear country' } }"
    />
</template>
```

---

## Checkbox

A single checkbox for boolean values. Defaults to submitting `'1'` when checked and `'0'` when unchecked. A checkbox nobody touches submits its `falseValue` as well, so a `NOT NULL` boolean column never receives the `null` that `ConvertEmptyStringsToNull` would otherwise make of an empty value.

```php
use TranquilTools\FormBuilder\Fields\Checkbox;

Checkbox::make('active')
    ->label('Status')
    ->checkboxLabel('This account is active')
    ->checked()
```

The label of a single checkbox sits next to the box, once. With a `checkboxLabel()` as well, the label goes above the
field and the `checkboxLabel()` next to the box.

**Methods:**

| Method | Description |
|---|---|
| `->checkboxLabel(string)` | Label displayed next to the checkbox itself (separate from the field label) |
| `->checked()` | Pre-checks the checkbox (sets default to `true`) |
| `->value(mixed)` | Value submitted when checked (default: `'1'`) |
| `->falseValue(mixed)` | Value submitted when unchecked (default: `'0'`) |

```php
Checkbox::make('newsletter')
    ->label('Email preferences')
    ->checkboxLabel('Subscribe to the newsletter')
    ->value(true)
    ->falseValue(false)
```

---

## Checkboxes

Multiple checkboxes from an options list. Submits an array of selected values.

```php
use TranquilTools\FormBuilder\Fields\Checkboxes;

Checkboxes::make('permissions')
    ->label('Permissions')
    ->options([
        'read' => 'Read',
        'write' => 'Write',
        'delete' => 'Delete',
    ])
    ->inline()
    ->rules('array')
```

Without a value, with a stored `null` or without a `->default()`, the field starts as an empty list, also in a new repeater row. With nothing ticked
it submits `[]`, so `->rules('array')` passes.

**Methods:**

| Method | Description |
|---|---|
| `->options(array\|Collection)` | List of options |
| `->optionLabel(string)` | Property to use as label for object options (falls back to `label`, then `name`) |
| `->optionValue(string)` | Property to use as value for object options (falls back to `value`, then `id`) |
| `->inline()` | Display checkboxes horizontally instead of stacked vertically |
| `->buttons()` | Render options as toggle pill buttons instead of checkboxes |
| `->columns(array)` | Show the options as rows of a table with these columns, see [Table](#table) |
| `->selectAll()` | Add "Select all" and "Select none" buttons above the options |

An option given as an array with `'disabled' => true` is shown but cannot be ticked, as with a [Radio](#radio--radios).
That is a browser-side lock only: validate the values on the server, for example with `Rule::in()`.

The field label names the group of checkboxes (`role="group"` with `aria-labelledby`), so a screen reader announces it
when the first checkbox gets focus.

### Table

`->columns()` takes a map of option keys to column headings. Each option row carries those keys next to its `value`
and `label`; the cells show them as text. The checkbox in front of each row is named after the option's `label` for
screen readers, and clicking a cell ticks the row. A wide table scrolls sideways inside its box on a narrow screen.

```php
Checkboxes::make('barrels')
    ->label('Barrels')
    ->options($barrels->map(fn (Barrel $barrel): array => [
        'value' => $barrel->id,
        'label' => "Barrel {$barrel->number}",
        'lot' => $barrel->lot->name,
        'barrel' => $barrel->number,
        'caliber' => $barrel->caliber,
        'disabled' => ! $barrel->is_present,
    ]))
    ->columns([
        'lot' => 'Lot',
        'barrel' => 'Barrel',
        'caliber' => 'Caliber',
    ])
    ->selectAll()
    ->rules('array')
```

The schema sends the columns as `optionColumns: [{key, label}]`.

### Select all

`->selectAll()` adds "Select all" and "Select none" buttons, in a list, as buttons or as a table. Select all ticks
every enabled option, select none clears them, and a disabled option keeps its state either way. A button is disabled
while there is nothing left for it to do, or while the field is disabled or readonly. The labels are the messages
`selectAll` and `selectNone` ("Alles kiezen", "Niets kiezen" in Dutch); the hidden heading of the checkbox column in a
table is `selectOption`. See [Translations](../vue-usage.md#translations).

Requires `tranquil-tools/laravel-form-builder` 1.19 and `laravel-vue-form-builder` 1.24 or newer.

---

## Radio / Radios

A group of radio buttons where only one can be selected.

```php
use TranquilTools\FormBuilder\Fields\Radio;

Radio::make('plan')
    ->label('Plan')
    ->options([
        'starter' => 'Starter',
        'pro' => 'Pro',
        'enterprise' => 'Enterprise',
    ])
    ->rules('required')
```

Use `->inline()` to display the options horizontally:

```php
Radio::make('gender')
    ->label('Gender')
    ->options(['m' => 'Male', 'f' => 'Female', 'x' => 'Other'])
    ->inline()
```

### Tiles

Use `->tiles()` to show each option as a large card that is easy to tap on a phone, without a radio dot. The option's
`description` is shown as a second line. The selected card gets a bold label, an accent border and a light accent
background:

```php
Radio::make('unit_id')
    ->label('Room')
    ->options([
        ['value' => 1, 'label' => 'Main hall', 'description' => 'Up to 120 people'],
        ['value' => 2, 'label' => 'Attic', 'description' => 'Up to 20 people'],
    ])
    ->tiles()
```

- The cards sit in one column on a phone and side by side from 640 px: two columns for two options, three for three
  or more. Tiles work best for a handful of options; for a long list use a searchable `Select`.
- The keyboard works as in any radio group: Tab reaches the group, the arrow keys move the choice.
- A `disabled` option is shown dimmed and cannot be picked. A link of an option is shown under its description.
- The accent is the theme's `--primary`. Set the CSS variable `--form-tile-accent` on a parent (or `:root`) to use another
  colour, for example a brand colour: `--form-tile-accent: var(--brand);`.
- `->tiles()` overrides `->inline()`.

Requires `tranquil-tools/laravel-form-builder` 1.11 and `laravel-vue-form-builder` 1.16 or newer. An older renderer
shows plain radios.

### Descriptions and links per option

An option given as an array can carry a `description` (shown as text under the label) and a link next to it, for an
action that belongs to that option:

```php
Radio::make('unit_id')
    ->label('Unit')
    ->options([
        ['value' => 1, 'label' => 'Main hall', 'description' => '120 seats', 'href' => route('units.move', 1), 'linkLabel' => 'Move'],
        ['value' => 2, 'label' => 'Attic', 'description' => '20 seats'],
    ])

// Keyed options work too
Radio::make('plan')->options([
    'pro' => ['label' => 'Pro', 'description' => 'Billed monthly', 'href' => '/plans/pro', 'linkLabel' => 'Compare'],
    'starter' => 'Starter',
])
```

Separate radios take `->description('...')` and `->link($href, $label)`.

A separate radio keeps `->value(false)`, and `->disabled(false)` leaves it enabled (needs
`tranquil-tools/laravel-form-builder` 1.26.9 or newer).

A link opens in the same tab. Give an option a `target` to open it elsewhere, pass one as the third argument of
`->link()`, or open every link of the field in a new tab with `->openLinksInNewTab()` (an option with its own `target`
keeps it):

```php
Radio::make('unit_id')
    ->options([
        ['value' => 1, 'label' => 'Main hall', 'href' => route('units.show', 1), 'linkLabel' => 'View', 'target' => '_blank'],
    ])

Radio::make('plan')->value('pro')->label('Pro')->link('/plans/pro', 'Terms', Radio::NEW_TAB)

Radio::make('unit_id')->options($units)->openLinksInNewTab()
```

A link with a target other than `_self` renders as a plain anchor with `rel="noopener noreferrer"`, also when it starts
with `/`. Requires `tranquil-tools/laravel-form-builder` 1.5 and `laravel-vue-form-builder` 1.8 or newer.

Descriptions and link labels are rendered as text, never as HTML. A link only renders for a relative URL or an
`http`, `https`, `mailto` or `tel` URL; anything else (`javascript:`, `data:`, …) is dropped by the core and ignored by
the renderer. Both first strip what a browser strips: control characters and spaces around the URL, and tabs and
newlines inside it, so `java\tscript:` counts as `javascript:` (`tranquil-tools/laravel-form-builder` 1.26.4 and
`laravel-vue-form-builder` 1.29.1). A link starting with `/` navigates through Inertia, unless it has a target.

An option given as an array with `'disabled' => true` is shown but cannot be chosen. A [Select](#disabled-options-and-separators)
takes the same option shape.

`Radios` is an alias for `Radio` — both behave identically.

---

## Toggle

A toggle switch for boolean values. Behaves like a `Checkbox` but renders as a sliding toggle. Its label sits next to
the switch, once.

```php
use TranquilTools\FormBuilder\Fields\Toggle;

Toggle::make('notifications_enabled')
    ->label('Notifications')
    ->on('Enabled')
```

**Methods:**

| Method | Description |
|---|---|
| `->on(string)` | Label displayed when toggle is on |
| `->value(mixed)` | Value submitted when toggled on (default: `'1'`) |
| `->falseValue(mixed)` | Value submitted when toggled off (default: `'0'`) |

```php
Toggle::make('is_public')
    ->label('Visibility')
    ->on('Public')
    ->value(true)
    ->falseValue(false)
```

## Translations

The searchable `Select` combobox text is translatable. Publish the language files or add entries to your
`lang/vendor/vue-form-builder/` directory:

| Key                                          | Default (en)     |
|-----------------------------------------------|------------------|
| `vue-form-builder::fields.search-placeholder` | Search...        |
| `vue-form-builder::fields.no-results`         | No results       |
| `vue-form-builder::fields.choose-option`      | Choose an option |
