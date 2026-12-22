# BatchIQ Design System

Single source of truth for how BatchIQ looks. The layout and component anatomy follow the Stitch
project **"BatchIQ Warehouse Operations Manager"**; the palette and shapes were refreshed to a modern
indigo look. When the design and this file disagree, update this file and `src/theme/tokens/` together.

## Principles

1. **Clear and calm.** Soft surfaces, generous radii, light shadows on cards only. Data is the hero.
2. **Mono for data, grotesk for words.** Labels, figures and codes are JetBrains Mono; headlines and
   reading text are Hanken Grotesk.
3. **One primary action per screen.** Everything else is secondary or ghost.
4. **Automatic light and dark.** The app follows the device appearance. Nothing is hard-wired to a mode.
5. **No baked-in business data.** Names, units, currency and the tax-number name come from the editable profile. Nothing assumes one industry, country or unit.

## Appearance (light and dark)

Colors are read with `useColors()` (from `src/theme`). Never import a color value directly and never
hard-code a hex in a component. Both palettes live in `src/theme/tokens/colors.ts`.

| Role | Light | Dark |
| --- | --- | --- |
| Brand primary (fills, active) | `#4f46e5` indigo | `#818cf8` |
| Brand accent text | `#4338ca` | `#a5b4fc` |
| Text on brand | `#ffffff` | `#1e1b4b` |
| Canvas | `#f6f7fb` | `#0b0e17` |
| Surface (cards) | `#ffffff` | `#131826` |
| Surface secondary (insets, segmented bg) | `#f1f3f9` | `#1a2033` |
| Surface tertiary (tracks) | `#e8ebf5` | `#232a40` |
| Text primary | `#0f172a` | `#e6e9f5` |
| Text secondary | `#475569` | `#aab2cf` |
| Text muted | `#64748b` | `#8790b0` |
| Border default | `#d5d9e6` | `#2d3550` |
| Border subtle | `#e7e9f3` | `#1f2638` |
| Success (emerald) | `#047857` | `#34d399` |
| Warning (amber) | `#b45309` | `#fbbf24` |
| Error (rose) | `#be123c` | `#fb7185` |
| Info (indigo) | `#4338ca` | `#a5b4fc` |

Both themes share one brand hue, so the app looks the same in light and dark.

Semantic groups: `colors.brand`, `colors.background`, `colors.text`, `colors.border`,
`colors.status.{success,warning,error,info,neutral}` (each with `text/bg/border/icon`),
`colors.accent` (solid fills for charts and bars), `colors.overlay`.

PanelUI components follow the same palettes through the CSS variables in `global.css`.

## Typography

Fonts are loaded in `src/app/_layout.tsx` and mapped per weight in `src/theme/tokens/typography.ts`
(custom fonts ignore `fontWeight`, so the family name carries the weight).

| Variant | Stitch token | Font | Size / line | Weight |
| --- | --- | --- | --- | --- |
| `display` | headline-xl | Hanken Grotesk | 36 / 44 | 700 |
| `h1` | headline-xl-mobile | Hanken Grotesk | 28 / 36 | 700 |
| `h2` | headline-lg-mobile | Hanken Grotesk | 22 / 30 | 600 |
| `h3` | headline-md | Hanken Grotesk | 20 / 28 | 600 |
| `title` | title-sm | Hanken Grotesk | 16 / 24 | 600 |
| `bodyLarge` | body-lg | Hanken Grotesk | 16 / 24 | 400 |
| `body`, `bodyMedium` | body-md | Hanken Grotesk | 14 / 20 | 400 |
| `bodySmall`, `caption` | body-sm | Hanken Grotesk | 12 / 16 | 400 / 500 |
| `label` | label-caps | JetBrains Mono | 11 / 16, +0.06em, uppercase | 600 |
| `dataLarge` | label-data-lg | JetBrains Mono | 18 / 24 | 600 |
| `dataMedium` | label-data-md | JetBrains Mono | 14 / 20 | 500 |
| `metric` | key figures | Hanken Grotesk | 22 / 30 | 700 |
| `badgeText` | badge | JetBrains Mono | 10 / 13, uppercase | 600 |

Use `<Typography variant="…">`. Money and quantities use `tabular` so digits align.

## Shape, spacing, elevation

| Token | Value |
| --- | --- |
| Radii | `xs 4`, `sm 8`, `md 12`, `lg 12`, `xl 16`, `xxl 24`, `full 9999` |
| Cards `xl` (16). Buttons, inputs, selected cards `md` (12). Sheets `xxl` (24). Badges `xs` (4). Pills, avatars and dots `full`. |
| Spacing scale | 1, 2, 4, 6, 8, 10, 12, 16, 20, 24, 32, 40, 48, 64 (`theme.spacing.*`) |
| Touch targets | min 44. Buttons: sm 36, md 44, lg 52. Tab bar 64. |
| Elevation | `shadows.card` is a 2px offset, 5% opacity, 8px blur. Depth also comes from fills. |

Inline `padding`, `margin`, `gap` and `fontSize` must use these tokens.

## Components (measured from the Stitch markup)

| Component | Spec |
| --- | --- |
| `Card` | White, **no border**, radius 12, `shadows.card` (1px, 5%). Dark mode adds a hairline. `tone` = tinted alert card (no border). |
| `Button` | Primary: brand fill, 44 (48 large, 40 small), radius 8, soft shadow. `secondary`: white, shadow, no border. `subtle`: tonal fill, brand text. `tonalWarning`: tonal fill, amber text. `warning`: solid amber. `ghost`: text only. |
| `ChipPicker` | `pills` (default): separate rounded chips, mono label, scroll sideways; selected = brand fill. `segmented`: equal-width tabs in a tinted track; selected = white tab. |
| `Badge` | Mono caps, tinted. Sharp (2px) for status, `soft` (12px) for health labels like In stock. |
| `IconTile` | 28, 32 or 40px tinted rounded square holding one icon. |
| `AppTopBar` | 64px, flat with a soft shadow. BatchIQ + business chip, page subtitle, gear (Manage), 32px avatar (Settings). |
| `TabBar` | 64px, flat, soft shadow. Three 80x44 targets, 22px icons, 12px labels. |
| `SearchField` | Tinted, borderless, soft shadow, 22px icon. |
| `InsetStats`, `ProgressBar`, `StepIndicator`, `ScreenList`, `StackScreen`, `Modal` | As before. |

Type in use: key figures on cards are mono 18 (`dataLarge`); stock quantities and billed totals are
28 bold (`h1`); card titles 16/600 (`title`); secondary text 12 (`bodySmall`).

## Show less, open for more

Every list row shows only what you need to recognise it and act on it. Everything else lives in a
detail sheet that opens on tap, with the full picture and the less common actions.

| Row | Shows | Opens |
| --- | --- | --- |
| Stock item | name, status, quantity, Add / Use | `stock_detail`: value, safety level, cost, recent movements, count, edit |
| Invoice | customer, number, date, item line, total, one or two actions | `invoice_detail` |
| Batch | number, product, units, date, status | `batch_detail`: cost breakdown, ingredients used, reversal |
| Recipe | name, product, cost per unit, status | `recipe_detail`: formulation, cost, instructions, pause/start |
| Supplier | name, phone, what you owe | `supplier_detail`: contact, bills, edit |
| Customer | name, phone, what they owe | `customer_detail` |
| Profit card | one figure | `profit_detail`: the breakdown |

## Information architecture

Follows the Stitch **BatchIQ Lite** screens. Three daily tabs and one place for everything else:

- **Home**: today's overview, start a batch, low-stock alert, recent batch runs, money and profit.
- **Stock**: big Add Stock and Use Stock tiles, search, and simple quantity cards with + Add and - Use.
- **Invoices**: this month's billing, New Invoice, All / Unpaid / Paid, share, remind, record payment.
- **Manage** (gear icon in the top bar): Recipes & Batches, Stock Movements, Suppliers & Bills,
  Customers & Payments, Expenses, Financial Ledger, Profile & Settings.
- The avatar opens Profile & Settings directly.

Why three tabs: the daily jobs are start a batch, add or use stock, bill and collect, and check
alerts. Rarely used lists live under Manage so they never compete with those jobs.
Sheets are routes: `/sheets/<name>?<params>`. Manage screens are stack routes with a back arrow.

## Rules for contributors

- Read colors with `useColors()`; build style sheets with `createStyles(colors)` + `useMemo`.
- Use `Typography`, never raw `Text` with a hard-coded font.
- Use tokens for spacing, radii and sizes. No hex colors in screens.
- Show real data only. Do not add decorative telemetry, fake machines or placeholder numbers.
- Check both appearances before shipping a screen (device setting, or `colorScheme` in the browser).
- Changing a token means updating this file in the same commit.

## Not in the app (Stitch screens that need data BatchIQ does not have)

Equipment and machinery, facility and shifts, storage bins and pallets, barcode and bin scanning,
live line telemetry, QA gates, operator checklists, named staff greetings, production goals, carrier
and driver allocation on invoices. Add them only together with the data model and workflow behind them.

## Full-page action flows (Lite)

The main actions are full pages, not modals: **Add Stock**, **Use Stock**, **Start Batch**, **Create Invoice**, **Receive Payment**, **Add Expense**, **Add Customer**, **Count Stock** (`/sheets/<name>`, built from `src/components/flow/`).

- `FlowPage`: back arrow, BATCHIQ label, title, scrolling card stack.
- `FlowHeaderCard`, `FlowSection` (labelled card, optional right action link), `SelectedCard`, `QuantityStepper`, `OptionGrid`.
- One primary button at the bottom, with Cancel below. Amber (`warning`) tone is used only for stock going out.
- Defaults come from data (first active recipe or product); customers and materials are chosen explicitly. Nothing is hard-coded.
- Create Invoice supports payment terms (Immediate, Net 7/15/30), which sets `dueDate` on credit invoices.

## Shared components for list cards and errors

- `ActionCard`: a list card whose body opens details and whose buttons act (Edit, Run again). Use it instead of a pressable card containing buttons, which creates nested buttons on web.
- `ErrorState`: themed full-screen error with a retry. The root error boundary uses it.
- `src/constants/units.ts`: the only place unit presets live. They are suggestions; every unit field accepts custom text.
- `useNumber()` and `useMoney()`: all number and currency formatting follows the business currency. Never call `toLocaleString` with a fixed locale in a component.
- `useTaxIdLabel()`: what the business calls its tax number (GST, VAT, EIN). Never hard-code a tax name in a label.

## Look and feel, 2026 refresh

- **Floating pill tab bar.** The active tab opens to show its name; the others are icons. Five tabs: Home, Batches, Recipes, Stock, Invoices.
- **Hero card.** `HeroCard` is the one gradient (indigo to violet, `colors.hero`) and is used for the thing that matters most on a screen: profit on Home, the result on the calculator.
- **Quick actions.** Four big tiles for daily jobs on Home. Everything else is a normal card.
- **Press feedback.** Buttons, tiles and the hero card shrink slightly when pressed.
- **Real data only.** The little bars on the Home hero are the last seven days of real invoices.

## Writing rules (simple Indian English)

- Short, plain words. Write "profit", not "gain" or "margin"; "pending", not "outstanding" or "dues"; "stock received", not "inward"; "undo", not "reverse"; "running expenses", not "operating expenses".
- Indian spelling where it differs: labour, cheque, colour, organise.
- Say what will happen, in the order it happens. One idea per sentence.
- Never use accounting or factory jargon in a label. If a term is needed, explain it in one line under it.
