# @zerpto/ui

The theme, shared React components and host/extension contract of Zerpto's web frontends. Used by
`web.app` (Next.js host) and by every federated extension (React, TypeScript, Rsbuild, Module
Federation 2.0).

It ships TypeScript source, with no build step. It is framework-agnostic: no `next/*`, no
`next-intl`, no data fetching. Links, texts and the 403 screen are injected with `UiProvider`.

## Setup in this package

```bash
pnpm install
pnpm typecheck
pnpm lint
```

## Exports

| Specifier                  | What                                                                                                                             |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `@zerpto/ui`               | All runtime components, `UiProvider`, `useUi`, `uiMessages`, the contract types. The only runtime path to import.                |
| `@zerpto/ui/extension`     | Contract types, plus the values of `@zerpto/ui/federation`.                                                                      |
| `@zerpto/ui/attachments`   | Attachment card and preview pane (`useAttachments`). Needs the optional peers `react-pdf` and `pdfjs-dist`. See below.           |
| `@zerpto/ui/extension-kit` | UI helpers for an extension's own pages: URL state, flash, dates. See below.                                                     |
| `@zerpto/ui/federation`    | Plain JavaScript for build configs: `ROUTES_EXPOSE`, `SCOPE_ATTRIBUTE`, `SHARED_DEPENDENCIES`, `remoteName()`, `remoteShared()`. |
| `@zerpto/ui/host.css`      | Host stylesheet entry.                                                                                                           |
| `@zerpto/ui/remote.css`    | Extension stylesheet entry.                                                                                                      |
| `@zerpto/ui/theme.css`     | Tokens and the `dark` / `loose` variants alone (included by both entries).                                                       |

Components: `Alert`, `Badge`, `Button`, `ButtonGroup`, `buttonStyles`, `CheckboxField`,
`ComboboxField`, `ConfirmDialog`, `CopyButton`, `DataTable`, `DateField`, `TableFrame`, `tableStyles`, `EditableTable`, `TableTotals`,
`Section` (with its parts), `DetailSection`, `DetailMeta`, `DetailSplit`, `DetailStats`,
`detailStyles`, `Dialog`, `DialogActions`, `ExtensionScope`, `useExtensionScope`, `PageContainer`,
`PageHeader`, `PageFooter`, `SettingsSection`, `Card`, `EmptyState`, `QueryError`,
`TableSkeleton`, `PasswordField`, `PhoneField`, `RadioCards`, `RowMenu`, `SearchField`, `SegmentedControl`,
`SelectField`, `Spinner`, `Stat`, `MoneyField`, `StepperField`, `SwitchField`, `TextField`, `TextAreaField`,
`TextLink`, `textLinkStyles`, `TimezoneField`, `useDebouncedValue`, the document kit (`DocumentPage`
and its parts, below), `FlowBar`, `StageMark`, `ActivityCard`, `RichPicker`, `HeroNameField`,
`LockedSource`, `LockedSourceList`, `UsedBy`, `SourcePicker`. From `@zerpto/ui/attachments`:
`useEditableAttachments`, `usePhotoGallery`.

`buttonStyles`, `textLinkStyles`, `Section`, `Badge`, `Alert` and `Spinner` can be used from a
React Server Component. Modules that need the browser carry `"use client"`.

### `Section`

Every block of a page. Two designs, chosen with `variant`:

- `bleed` (default): full width, running on under the frosted sidebar, with heavy top and bottom
  rules. Pad content with `--row-start` / `--gutter` (`Section.Content`, `detailStyles`).
- `card`: a rounded card inside the content area, beside the sidebar. The padding variables are
  reset inside it, so the same content lines up without changes. Its title row has a divider.

`<Section.Wrapper variant="card">` sets the design for the sections inside that have no `variant`
of their own (through a `data-sections` attribute and CSS, so it works in server components too).
Both designs take `title`, `subtitle`, `actions` (the title row) and an optional `footer`: a
right-aligned band at the bottom for totals, links or buttons.

### `DataTable`: frozen first column

A wide list scrolls sideways. Set `frozen: true` on the **first** column to pin it (from `sm` up;
ignored on any other column). As in `EditableTable`, a spacer column the width of the sidebar
(`--shell-rail`) comes first and the frozen column is sticky at `left: var(--shell-rail)`: it covers
only its own width, and the rest of the row keeps scrolling on under the frosted sidebar, still
faintly visible. With a selection checkbox, the checkbox is pinned too and the frozen column sits
right after it. Frozen cells have opaque backgrounds (zebra, hover and selected tints included), so a
`rowClassName` background does not show in them. An edge shadow appears once the table is scrolled.

Those backgrounds are not classes: frozen cells carry `data-frozen`, and `host.css` sets their
`--frozen-bg` (light, dark, and inside a section or card through `--table-base`). An extension's CSS
never holds them, so an extension built against an older `@zerpto/ui` cannot override a newer
host's colours. A standalone extension run has no `host.css`, so its frozen cells are transparent.

### Field sizes

`TextField`, `PasswordField`, `PhoneField`, `DateField`, `SearchField`, `SelectField`, `ComboboxField` and `TimezoneField` take
`size`: `sm` (filter bars), `md` (default) or `lg`. Except on `SearchField` and `TimezoneField`, `sm`
also hides the label visually, and `seamless` cells ignore `size`. `SearchField` is
monospace and fills its container; for the built-in search of `DataTable` use `searchSize`.

### `MoneyField`

A money amount typed with a thousands separator, so a missing zero shows: `1.234.567,50` in
Indonesian, `1,234,567.50` in English. Built on `TextField`, so it has every visual mode
(`compact`, `seamless`, `size`, `error`, `hint`, `disabled`). The separators follow `locale` from
`UiProvider` (the host passes the app's language); the `locale` prop overrides. No new texts.

The value in and out is a plain decimal string (`"1234567.50"`, `""` when empty), never a number:
parsing, grouping and rounding are done on strings (`money-input.ts`).

| Prop                    | Type                      | Default        | Meaning                                                                                      |
| ----------------------- | ------------------------- | -------------- | -------------------------------------------------------------------------------------------- |
| `value`                 | `string \| null`          | uncontrolled   | Plain decimal string. A change from outside (reset, load) is shown.                          |
| `onChange`              | `(value: string) => void` |                | Plain decimal string; `""` when empty; no trailing `.`.                                      |
| `onBlur`, `name`, `ref` |                           |                | Forwarded to the visible input (react-hook-form `Controller`).                               |
| `currency`              | `string`                  | none           | Code shown inside the field on the left (`prefix` of `TextField`). Announced with the field. |
| `decimals`              | `number`                  | `2`            | Typing stops there; leaving the field pads (or rounds half up) to it.                        |
| `allowNegative`         | `boolean`                 | `false`        | Allow a leading `-`.                                                                         |
| `maxIntegerDigits`      | `number`                  | none           | Most digits before the decimal separator.                                                    |
| `locale`                | `"en" \| "id"`            | the provider's | Separator style.                                                                             |
| `align`                 | `"left" \| "right"`       | `"right"`      | Right also sets tabular figures.                                                             |

Other `TextField` props pass through, except `type`, `inputMode` (`decimal`) and `prefix`.
While typing, only digits and the locale's decimal separator are taken. A pasted amount may be in
either style: `1,234.50`, `1.234,50`, `1234.5`; a single separator followed by exactly 3 digits
(`1.234`) is a group separator, and with `decimals` 0 every separator is one (rule in
`parsePasted`).

```tsx
<Controller
  control={control}
  name="amount"
  render={({ field, fieldState }) => (
    <MoneyField
      label="Amount"
      currency="IDR"
      decimals={0}
      value={field.value}
      onChange={field.onChange}
      onBlur={field.onBlur}
      ref={field.ref}
      name={field.name}
      error={fieldState.error?.message}
    />
  )}
/>

// In an EditableTable cell:
{ id: "price", header: "Price", align: "right", cell: ({ row, index }) => (
  <MoneyField seamless align="right" label="Price" currency="IDR" value={row.price} onChange={(v) => setPrice(index, v)} />
) }
```

`TextField` gained `prefix`: fixed text inside the field on the left (replaces `icon`), part of the
field's description for screen readers.

### `DateField`

A date picker in place of `<input type="date">`, drawn like `TextField`. Built on React Aria
(`react-aria-components`, a dependency of this package; Headless UI has no date picker).

- **Type or pick:** type the day, month and year (Tab moves between them, arrow keys step), or open
  the calendar with the icon. The calendar has a **Today** button.
- **Display:** `19-12-2026` in both languages. Month and weekday names follow `locale` from
  `UiProvider`.
- **Value:** a `YYYY-MM-DD` string in and out (`""` once cleared), the same as `type="date"`, so
  schemas don't change. It is controlled: use `Controller` with react-hook-form. `ref` focuses the
  first part of the date, so a form focuses it on error.
- **Props:** `min` and `max` (`YYYY-MM-DD`) limit the pickable days. It also takes `error`, `hint`,
  `disabled`, `required`, `autoFocus`, `name`, and the visual modes `compact`, `seamless` (table
  cells) and `size`.
- **Texts:** `today`.

```tsx
<DateField label="Order date" value={values.orderDate} onChange={(orderDate) => set({ orderDate })} />

<Controller
  control={control}
  name="dueDate"
  render={({ field, fieldState }) => (
    <DateField label="Due date" {...field} error={fieldState.error?.message} />
  )}
/>
```

### `PhoneField`

A phone number with a country code picker in front (`+62 ▾ | 812 3456 7890`). The picker is
searchable by country name, ISO code or calling code. The field only draws: it makes no API call.

- **The host loads the list** and passes it as `countries` (`{ code: "ID", name: "Indonesia",
dialCode: "62" }`). While it is empty the picker is off.
- **The country is controlled:** `country` (the ISO code, `""` for none) and `onCountryChange`.
- **The number input takes the rest props,** so `register("…")` works on it. It is `type="tel"`.
- **The host checks and joins:** for example no leading `0` (the country code replaces it), then
  `+${dialCode}${digits}` for the API.

- **`compact`** (default false) is for table cells: label screen-reader only, size `sm` unless
  `size` is given, a narrow picker (its list keeps its width), no hint, and no printed error (danger
  ring, `title`, `aria-invalid` and an sr-only description instead). It never overflows its cell.
- **`seamless`** (default false) is for `EditableTable` cells, like `TextField` and `SelectField`
  with `seamless`: it fills the cell edge to edge with the filled background and no border, and a
  brand or red inset ring shows focus or an error. It implies `compact`; `size` is ignored.

Texts: `phoneCountry` (the picker's screen-reader label), `phoneNoCountries`.

```tsx
<PhoneField
  label="Phone"
  countries={countries}
  country={watch("country")}
  onCountryChange={(code) => setValue("country", code, { shouldValidate: isSubmitted })}
  error={errors.number?.message ?? errors.country?.message}
  {...register("number")}
/>
```

### `EditableTable`

Controlled table of editable lines (invoice, order, journal lines). Full-bleed like `DataTable`: put
it directly in a `Section` (which bleeds), not in `Section.Content`. It does not bleed by itself. A
spacer column the width of the sidebar (`--shell-rail`) comes first, and one column (`frozen: true`,
else the first) is sticky at `left: var(--shell-rail)`, so it stays at the left edge of the content
area, never under the sidebar; the other columns scroll sideways under it. Both only line up when
the scroll container starts at the window edge, which the `Section` gives it. Below `sm` nothing is
frozen. Cells for inputs use `detailStyles.editCell`, so pass `seamless` fields. A `seamless` field is drawn as a box; plain
text in a cell reads as read-only. Cells don't wrap, as in `DataTable`: each row is one line and
the table scrolls sideways; cut long text in the frozen column with `truncate`. Boxes in next-door
cells are 1px apart. Every cell, the remove button included, sits on the row's first line, so a
hint under a field or a growing `TextAreaField` makes the row taller without moving the rest. Texts: `addLine`,
`removeLine`.

```tsx
<Section title="Lines">
  <EditableTable
    columns={[
      { id: "item", header: "Item", frozen: true, cell: ({ row, index, disabled }) => <ItemField ... /> },
      { id: "qty", header: "Qty", align: "right", cell: ({ row, index }) => <TextField seamless ... /> },
    ]}
    rows={lines}
    rowKey={(line) => line.key}
    onAddRow={addLine}
    onRemoveRow={removeLine}
    error={linesError}
    footer={<TableTotals rows={[{ label: "Subtotal", value: "1,000" }, { label: "Total", value: "1,100", strong: true }]} />}
  />
</Section>
```

### Document kit: `DocumentPage`

The view page of one business document (purchase order, goods receipt, bill, payment, quotation…).
Generic: it knows no document type. The page passes the domain parts in.

```tsx
<DocumentPage
  icon={DocumentTextIcon}
  kind="Purchase order"
  title="PO-2026-0241"
  pills={<Badge tone="brand">Approved</Badge>}
  action={<Button>Receive goods</Button>}
  onPrint={print}
  menu={[{ label: "Duplicate", onClick: duplicate }]}
  party={<PartyLine name="PT Sinar Baja" code="VEN-0012" facts={...} />}
  flow={<FlowBar stages={stages} current="purchase_order" compact />}
  figures={<><DocFigure label="Total" value="IDR 27.4M" /><DocFigure label="Received" value="60%" /></>}
  main={<><DocCard title="Items">{lines}</DocCard><DocFooter notes={notes} totals={totals} /></>}
  aside={<DocAside title="About this order"><DocAsideSection title="Dates"><FactRows rows={rows} /></DocAsideSection></DocAside>}
  after={<ActivityCard events={events} timeZone="Asia/Jakarta" />}
  overlay={attachments.preview}
/>
```

- The header is a card (number, pills, actions, party), then, apart on the page background, the
  flow bar (give it `compact`) and one card per `DocFigure`.
- `DocumentPage` = `PageContainer` + `StickyDocBar` (frosted, appears once the header scrolls away)
  - `DocHeader` + `DocBody` (main and aside side by side from `64rem`, animated when the preview
    pane changes the width). Use the parts alone when a page needs another layout (a list under a
    document header uses `DocHeader` only).
- Line tables: `lineTable` class strings (sticky heads at `top-14` under the bar, container
  queries on `@container/lines`, `groupRow`, `chip`), `LineItemHeads`, `LineItemCells`. Keep
  `overflow-hidden` off their ancestors, or the sticky heads stop working.
- `DocFooter`: notes on the left, a totals column on the right (`emphasis: "total" | "grand"`).
- Small parts: `DocCard`, `ProgressBar`, `Initials`, `PeopleSteps`, `BandHeading`, `docLabel`.
- The module is `"use client"`, `lineTable` and `docLabel` included: import them in client
  components.

### `FlowBar`

The chain a document sits in (quotation → order → receipt → bill → payment), one segment per
stage. A stage is `{ key, label, icon, state, documents, href?, listHref? }`, `state` is `done`,
`partial`, `open` or `none`. Show every step of the chain: one with nothing yet is `state: "none"` with
no documents, and one the page cannot read is `unavailable: true`; neither is clickable. A segment with one document links to it; with several it opens a menu
listing them (and "Open list" when `listHref` is set). Each segment shows how many documents it
has, except the current step with one or none (the page itself) and an unavailable one. The bar names no document type: the page
builds the stages from what the owning service returns (its related-documents endpoint).

| Prop      | Type          | Default | Meaning                                                                                                                                                                                                                           |
| --------- | ------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `stages`  | `FlowStage[]` |         | The chain, in order.                                                                                                                                                                                                              |
| `current` | `string`      |         | Key of the page's stage.                                                                                                                                                                                                          |
| `anchor`  | `string`      | none    | Key of the document the chain was read from ("This document").                                                                                                                                                                    |
| `compact` | `boolean`     | `false` | On a document page: page background, no padding.                                                                                                                                                                                  |
| `pending` | `string`      | none    | Key of the stage of a document being created (a "new" page). It becomes the current step with no documents, no link and state `none`, whatever `stages` say for it. Earlier stages link as usual; the page leaves out later ones. |

### `RichPicker`

The large searchable picker for the one record a new document starts from (a vendor, a customer, a
source order). First field of a form, so `size="lg"` (default) is tall with big type; `md` is a
regular field. Each option shows what the person needs to choose; the picked one stays under the
input as a compact summary. Search matches every word anywhere in what an option shows (title,
code, subtitle, tag, details, figure labels and values). The caller owns the value and passes every
text. Headless UI `Combobox`.

`RichOption`: `{ value, title, code?, subtitle?, tag?: { label, tone?: "neutral" | "brand" | "success" | "warning" }, details?: string[], stats?: { label, value, warning? }[], media?: ReactNode }`.

| Prop          | Type                      | Default | Meaning                                       |
| ------------- | ------------------------- | ------- | --------------------------------------------- |
| `label`       | `string`                  |         | Field label.                                  |
| `value`       | `string`                  |         | Picked option's `value`, `""` for none.       |
| `onChange`    | `(value: string) => void` |         | `""` when cleared.                            |
| `options`     | `RichOption[]`            |         |                                               |
| `placeholder` | `string`                  | none    |                                               |
| `emptyText`   | `string`                  |         | Shown when the search finds nothing.          |
| `hint`        | `ReactNode`               | none    | Under the field (hidden while `error` shows). |
| `error`       | `string`                  | none    |                                               |
| `disabled`    | `boolean`                 | `false` |                                               |
| `autoFocus`   | `boolean`                 | `false` |                                               |
| `size`        | `"lg" \| "md"`            | `"lg"`  |                                               |
| `maxResults`  | `number`                  | `100`   | Options listed at most.                       |

### `HeroNameField`

A record's name as the page's headline: very large type, edited in place, wraps instead of scrolling,
Enter does nothing. The first field of a new master-data form. Takes the props of a `textarea`
(`value`, `onChange`, `placeholder`, `name`, `ref`...) except `className`, `rows`, `onKeyDown`.

| Prop    | Type     | Default | Meaning                                                     |
| ------- | -------- | ------- | ----------------------------------------------------------- |
| `label` | `string` |         | Read by screen readers; sighted people see the placeholder. |
| `error` | `string` | none    | Under the field, red underline.                             |

### `LockedSource`, `LockedSourceList`, `UsedBy`, `SourcePicker`

The source documents a form's document was made from, shown read only or to pick. They name no
document type; the page passes every text and the number as a node (usually a `TextLink`).

| Component          | Props                                                                                                                                                                                                                                               |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LockedSource`     | `label`, `number: ReactNode`, `meta?`, `value?` (right-aligned amount), `hint` (why it cannot change). One source, with a lock icon.                                                                                                                |
| `LockedSourceList` | `label`, `items: SourceItem[]` (`{ id, number, meta?, value?, taken? }`), `hint`. One read-only line per source.                                                                                                                                    |
| `UsedBy`           | `label`, `children` (links to the documents made from this one).                                                                                                                                                                                    |
| `SourcePicker`     | `label`, `options: SourceOption[]` (`{ id, number, meta, value, checked, locked? }`), `empty`, `error?`, `selectLabel(id)`, `onToggle(id, checked)`, `lockedHint?` (under the list when an option is `locked`: shown checked, cannot be unchecked). |

### `useEditableAttachments` (`@zerpto/ui/attachments`)

The editable twin of the attachments card: a drag-and-drop bookshelf. Local files only: the caller
keeps them (object URLs; a file picked here has `local: true` and shows "Not uploaded"), nothing is
uploaded and no API is called. Each cover has a kind select under it, a remove button and opens in
`AttachmentPreview`. Shows which `required` / `recommended` kinds are missing, with an add link each.
Like `useAttachments` it returns `{ card, preview }`: `card` in the main column, `preview` as
`DocumentPage`'s `overlay`. PDF covers use the kit's own `PdfThumb`.

`EditableAttachment`: `{ id, kind ("" until picked), name, size (bytes), mime, url, by, at (YYYY-MM-DD), local }`.
Rules are `AttachmentRule` (`{ kind, label, need }`).

| Prop           | Type                                    | Default | Meaning                                                                                                                                                                                                   |
| -------------- | --------------------------------------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `title`        | `string`                                |         | Card heading.                                                                                                                                                                                             |
| `subtitle`     | `string`                                |         | Card subheading (count, missing, waiting).                                                                                                                                                                |
| `files`        | `EditableAttachment[]`                  |         |                                                                                                                                                                                                           |
| `rules`        | `AttachmentRule[]`                      |         | The kinds on offer, and how much each is needed.                                                                                                                                                          |
| `onAdd`        | `(files: File[], kind: string) => void` |         | `kind` is `""` when not added for a particular one. Only files that pass `accept`/`maxBytes`.                                                                                                             |
| `onRemove`     | `(id: string) => void`                  |         |                                                                                                                                                                                                           |
| `onKindChange` | `(id: string, kind: string) => void`    |         |                                                                                                                                                                                                           |
| `onReject`     | `(names: string[]) => void`             |         | Files turned away for type or size.                                                                                                                                                                       |
| `accept`       | `string[]`                              |         | Media types taken (e.g. PDF, JPEG, PNG).                                                                                                                                                                  |
| `maxBytes`     | `number`                                |         | Largest size.                                                                                                                                                                                             |
| `errors`       | `Record<string, string>`                | none    | What is wrong with a file, by id.                                                                                                                                                                         |
| `closedNote`   | `string`                                | none    | Why no file can be added now; also hides the drop zone.                                                                                                                                                   |
| `formatSize`   | `(bytes: number) => string`             |         |                                                                                                                                                                                                           |
| `formatDay`    | `(day: string) => string`               |         |                                                                                                                                                                                                           |
| `labels`       | `EditableAttachmentsLabels`             |         | `noKind`, `kind`, `choose`, `notUploaded`, `dropOrBrowse`, `dropHere`, `limits`, `add`, `remove(name)`; and optional `need`, `open(name)`, `missing(kind)` (default: the provider's attachment messages). |

### `usePhotoGallery` (`@zerpto/ui/attachments`)

A record's photos, read only: a grid of square thumbnails that open in `AttachmentPreview`. Returns
`{ card, preview }` like the hooks above. Takes `files: EditableAttachment[]`, `title`, `subtitle`,
`emptyText`, `kindLabel(kind)` (the caption under each photo) and `openLabel(name)`.

### `ActivityCard`

The document's activity log: the `recent` latest events in a card, "View all" opens a drawer with a
filter (`edits`, `workflow`, `documents`) and sticky day headings. Events are
`{ id, at, actor?, group, icon, sentence, changes? }`; `sentence` is a ready node, so the page owns
the wording. Times show in `timeZone`, with the zone named.

### `@zerpto/ui/attachments`

`useAttachments(files, rules)` returns `{ card, preview }`: render `card` in the aside and pass
`preview` as `DocumentPage`'s `overlay`. The preview is a resizable side pane (images, video,
PDF pages with zoom; a download card for sheets, email and other files). `rules` list the kinds a
document needs (`required`, `recommended`, `optional`), and the card flags missing ones.

- A sub-entry, not part of the root, so a remote without attachments does not bundle `react-pdf`.
  It imports `@zerpto/ui` for context, so it uses the host's shared instance.
- `react-pdf` and `pdfjs-dist` are optional peers: install them in the app that uses this entry.
  They are not shared through Module Federation (yet), so every remote that uses it bundles its own
  copy. The PDF worker is set inside the entry.
- Host obligations: the shell adds `var(--side-push)` to its right padding (the pane sets it while
  open), and passes `shell.holdSidebarCollapsed` to `UiProvider` so the sidebar folds while the
  pane is open. Without them the pane covers the page instead of pushing it.
- The pane takes 600ms to open and to close. Meanwhile it sets `--shell-motion` on `<html>`: use
  it as the duration of the sidebar's folding (with a fallback), so everything moves together.

### `@zerpto/ui/extension-kit`

UI helpers every remote's pages repeat: `useUrlParam`, `useUrlText`, `useUrlFlag` (state in the
query string through the host's `navigate`), `setFlash` / `takeFlash` / `announce`, `formatDate`,
`today`. Not shared through Module Federation: each remote bundles it (it is small and holds no
context of its own).

Nothing about the API lives here or anywhere in this package: calls, result and error types,
loading hooks, idempotency keys and API error texts stay in each remote.

### `UiProvider`

```tsx
<UiProvider
  locale="id"
  messages={{ retry: "..." }}
  Link={RouterLink}
  NoAccess={My403}
  pageIcon={Icon}
  formatDay={formatDay}
  shell={{ holdSidebarCollapsed }}
>
```

`pageIcon` is the icon `PageHeader` shows when it gets no `icon` prop (`icon={null}` shows none); the
host sets it to the page's menu icon. `formatDay` formats a date the way the host does (else `Intl`
with `locale`). `shell` (`UiShell`) holds what the host shell does for a component:
`holdSidebarCollapsed()` folds the sidebar and returns the function that releases it. Every prop is optional; what is left out comes from the outer provider, then the defaults (English,
a plain `<a>`, a built-in 403 message). `Link` takes `ExtensionLinkProps`. An extension running in
the host inherits the host's provider (same `@zerpto/ui` instance) and must not add its own. Only a
standalone run needs one.

### Not here (stays in `web.app`)

| What                                                             | Why                                                                                          |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| `Breadcrumbs`, the nav icon and `crumbs` of `PageHeader`         | Come from the app's menu, router and server menu.                                            |
| `Can`, permission filtering in `TextLink` / `RowMenu`            | The app's permission rules. `web.app` wraps the shared components.                           |
| `SidePanel`, `SidePanelLayout`                                   | Built on Next parallel routes and router.                                                    |
| `DateTimeField`                                                  | Needs `react-aria-components` and more injected texts; move when an extension needs it.      |
| `PasswordStrengthMeter`                                          | App scoring rules, auth screens only.                                                        |
| `skeletons.tsx`                                                  | Skeletons of specific app pages.                                                             |
| Charts, `--viz-*` tokens, app shell background, side panel width | Host only. (`--side-push` and `--preview-w` of the attachment pane are here, in `base.css`.) |
| `AddressFields`, `LineItemsEditor` and other domain components   | Fetch data through the SDK.                                                                  |

## Host setup (`web.app`)

`package.json`:

```json
"@zerpto/ui": "link:../web.ui"
```

Run `pnpm install` in this package too: its own imports resolve from its `node_modules`.

`next.config.ts`:

```ts
transpilePackages: ["@zerpto/ui"],
turbopack: {
  root: path.join(__dirname, ".."),
  resolveAlias: {
    "@headlessui/react": "./node_modules/@headlessui/react",
    "@heroicons/react/*": "./node_modules/@heroicons/react/*",
    clsx: "./node_modules/clsx",
    "react-aria-components": "./node_modules/react-aria-components",
    "@internationalized/date": "./node_modules/@internationalized/date",
  },
},
```

The aliases are required: without them the bundle holds two copies of Headless UI. React Aria
(`DateField`) is a dependency of this package; alias it too when the app has its own copy.

Global stylesheet:

```css
@import "tailwindcss";
@import "@zerpto/ui/host.css";
```

`host.css` brings the theme, utilities, `body` base styles, the `--gutter` variables and the
`@source` for this package. The host supplies `--font-geist-sans` / `--font-geist-mono` and toggles
`dark` on `<html>`.

## Extension setup (remote)

Replace `<key>` with the extension key, for example `sales-orders`.

`package.json` (adjust the relative path):

```json
"dependencies": {
  "@zerpto/ui": "link:../../web.ui",
  "@headlessui/react": "^2.2.10",
  "@heroicons/react": "^2.2.0",
  "clsx": "^2.1.1",
  "react": "^19.2.0",
  "react-dom": "^19.2.0"
},
"devDependencies": {
  "@module-federation/rsbuild-plugin": "^2.9.4",
  "@rsbuild/core": "^2.3.4",
  "@rsbuild/plugin-react": "^2.1.1",
  "@tailwindcss/postcss": "^4.3.3",
  "tailwindcss": "^4.3.3",
  "typescript": "^5.9.3",
  "@types/react": "^19.3.0",
  "@types/react-dom": "^19.3.0"
}
```

`rsbuild.config.ts`:

```ts
import { pluginModuleFederation } from "@module-federation/rsbuild-plugin";
import { defineConfig } from "@rsbuild/core";
import { pluginReact } from "@rsbuild/plugin-react";
import { remoteName, remoteShared, ROUTES_EXPOSE } from "@zerpto/ui/federation";

// `STANDALONE=true` bundles fallback copies of the shared libraries, to run without the host.
const standalone = process.env.STANDALONE === "true";

export default defineConfig({
  plugins: [
    pluginReact(),
    pluginModuleFederation({
      name: remoteName("<key>"),
      exposes: { [ROUTES_EXPOSE]: "./src/Routes.tsx" },
      shared: remoteShared({ fallback: standalone }),
      dts: false,
    }),
  ],
  resolve: { dedupe: ["react", "react-dom", "@headlessui/react", "@heroicons/react", "clsx"] },
  // The host loads the manifest and chunks from another origin.
  server: { port: 3101, cors: { origin: "http://localhost:3000" } },
  // Lazy compilation (Rsbuild 2.3.4) fails the first load with "Cannot read properties of
  // undefined (reading 'call')", and its on-demand modules don't load across the federation.
  dev: { assetPrefix: "auto", lazyCompilation: false },
  output: { assetPrefix: "auto" },
});
```

The static host serving a built remote must send CORS headers for the web app's origin.

`postcss.config.mjs`:

```js
export default { plugins: { "@tailwindcss/postcss": {} } };
```

`tsconfig.json` (both copies of the React types must be one, or `tsc` reports "Two different types
with this name exist"):

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "strict": true,
    "noEmit": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "isolatedModules": true,
    "skipLibCheck": true,
    "paths": {
      "react": ["./node_modules/@types/react"],
      "react/*": ["./node_modules/@types/react/*"]
    }
  },
  "include": ["src"]
}
```

Add `declare module "*.css";` in a `src/env.d.ts`.

`src/styles.css`:

```css
@layer theme, base, components, utilities;
@import "tailwindcss/theme.css" theme(reference);
@import "@zerpto/ui/remote.css";

@source "./";

@layer utilities {
  [data-zerpto-ext="<key>"] {
    @tailwind utilities source(none);
  }
}
```

Rules, so the extension never restyles the host:

- Never `@import "tailwindcss"` or `preflight.css`, and write no global selectors (`body`, `*`,
  bare elements).
- Keep every utility inside the `[data-zerpto-ext="<key>"]` block. Unscoped duplicates would
  reorder the host's cascade (a later `.hidden` beating the host's `lg:flex`).
- Do not remove the layer order line.
- Theme variables are not emitted: utilities read the host's (`var(--color-brand-600, <default>)`).
  A standalone run falls back to those defaults; the `--gutter` family and base styles are missing
  there, so a standalone entry may import its own preflight and variables (never the exposed
  module).
- Rebuild and redeploy extensions when `@zerpto/ui` or the host's own screens inside an extension
  change (see the limitation below).
- Classes on the scope element itself do not match (only its descendants).
- A `Dialog` from `@zerpto/ui` carries the scope into its portal. For a portal the extension
  renders itself (Headless UI `Dialog`, `MenuItems`, `PopoverPanel`...), put the classes on
  children of the portal root and spread `useExtensionScope()` on that root.

**Known limitation.** Scoped utilities outrank the host's plain ones inside the scope. On an element
the host renders there (a shared component, or the host's "no access" screen), a utility the
extension's CSS has (`.hidden`) beats a variant only the host's CSS has (`sm:block`), so the element
takes the wrong style. It can only happen with classes missing from the extension's build, which
scans this package: that is, when the host runs a newer `@zerpto/ui`, or in host-only markup. The
host's "no access" screen is unaffected today. Lowering the scope's specificity with `:where()` does
not help, because the extension's stylesheet loads last and wins the tie.

`src/Routes.tsx` (the exposed module; it imports the stylesheet):

```tsx
import { PageContainer, PageHeader } from "@zerpto/ui";
import type { ExtensionRoutesProps } from "@zerpto/ui/extension";
import "./styles.css";

export default function Routes({ path }: ExtensionRoutesProps) {
  return (
    <PageContainer>
      <PageHeader title={path} />
    </PageContainer>
  );
}
```

Entry: `src/index.ts` holds only `import("./bootstrap");` (shared modules need an async boundary).
`bootstrap.tsx` is the standalone run: render `Routes` with stand-in props inside
`<ExtensionScope name="<key>">`.

## Host and extension contract

Types: `src/extension.ts`. Values: `src/federation.js`.

- A remote exposes `./Routes`. Its default export is a React component with `ExtensionRoutesProps`:

| Prop          | Type                                 | Meaning                                                                                                                                                                                                                                                       |
| ------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `path`        | `string`                             | Whole current app pathname, starting with `/`.                                                                                                                                                                                                                |
| `search`      | `string`                             | As `location.search`: `""` or starting with `?`.                                                                                                                                                                                                              |
| `locale`      | `"en" \| "id"`                       | The app's language.                                                                                                                                                                                                                                           |
| `permissions` | `string[]`                           | Permission keys the user can use now: wildcards expanded, keys outside the plan left out, only `read` ones for a read-only user. UI only; the API enforces.                                                                                                   |
| `navigate`    | `(href, { replace? }) => void`       | Client navigation to an app path.                                                                                                                                                                                                                             |
| `Link`        | `ComponentType<ExtensionLinkProps>`  | The host's link: anchor props, `href: string`, `replace?`.                                                                                                                                                                                                    |
| `apiFetch`    | `(path, init?) => Promise<Response>` | Authorized `fetch`; `path` (`/v1/...`) is appended to the API base URL. Resolves for any status. The host handles the token and refresh; do not set `Authorization`. Rejects session calls (`/v1/auth/*` except `GET /v1/auth/me`, and creating a workspace). |

- Theme is not a prop: dark mode follows the host's `dark` class.
- MF remote name: the extension key with `-` replaced by `_` (`remoteName()`).
- Manifest: `frontend.mode` is `module-federation`, `frontend.remote` is the URL of the remote's
  `mf-manifest.json`, `frontend.expose` is `./Routes`, `frontend.shared` mirrors the table below.
- The host renders the component inside `<ExtensionScope name={key}>`.
- The component stays mounted while the path changes between the extension's own pages, and is
  remounted when the user switches workspace. Module-level state outlives that remount, so keep no
  workspace data there.
- `PageHeader` shows the page's menu icon by itself, and the host draws the breadcrumbs from the
  menu entry and the URL.
- The extension owns the paths under its menu entries' `route` and `create_route`.

### Shared singletons

Provided by the host; an extension bundles no copy (`import: false`) unless built standalone.

| Module                  | Accepted range |
| ----------------------- | -------------- |
| `react`                 | `^19.2.0`      |
| `react/jsx-runtime`     | `^19.2.0`      |
| `react/jsx-dev-runtime` | `^19.2.0`      |
| `react-dom`             | `^19.2.0`      |
| `react-dom/client`      | `^19.2.0`      |
| `@headlessui/react`     | `^2.2.0`       |
| `@zerpto/ui`            | `^0.1.0`       |

`@zerpto/ui` holds React context. Headless UI is shared because the shared components are built on
it: two copies would not see each other's fields, dialogs and portals.

Host obligations:

- Register every module above with the Module Federation runtime, using the instances the app itself
  imports, with `singleton: true`.
- State versions as plain releases (`19.2.8`, never `React.version`: Next's React is a canary
  pre-release, which fails `^19.2.0`).
- A production host has no working `react/jsx-dev-runtime`, so it can load production builds of
  extensions only. Use `next dev` to load an extension's dev server.

Because extensions use the host's `@zerpto/ui`, changes to it must be additive: an older extension
meets a newer host. Releasing an incompatible change means a new range and rebuilt extensions.
