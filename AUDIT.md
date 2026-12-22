# BatchIQ Audit (role-based)

Reviewed through the five standing roles in `.claude/roles/`. Users: factory operator, store/purchase staff, sales staff, owner.
Status: items marked **Fixed** are in this change; the rest are recommendations.

## 1. Principal Product Manager

**Verdict: Approve with Changes.**

- The scope is right for an MVP: production runs, stock ledger, purchases, sales, payments, expenses. Each module has a clear user and problem.
- Dashboard "today / week / month" filters were pinned to 18 Oct 2026, so the numbers were wrong on any other date. **Fixed** (real calendar, week starts Monday).
- The dashboard invented a 334 average cost per unit when no batches exist. A made-up number in a finance view erodes trust. **Fixed** (shows 0).
- A new sale defaulted to 20 units and silently sold 20 when the quantity was empty. That is a feed-factory assumption in a generic product. **Fixed** (default 1, no silent fallback).
- Document numbers (invoice, receipt, purchase, batch, expense) came from `list.length + 1` with a hardcoded year. Deleting or cancelling a record could produce duplicates, which is an accounting risk. **Fixed** (next number from the highest existing, current year).
- Persistence: **done (local-first)**. The database is saved on the device (`expo-sqlite/kv-store`, versioned snapshot, debounced after each API call) and restored at startup. Business, Sample Data, has a confirmed "Reset to Sample Data". Still needed for multi-user: a real backend behind `services/api` (the service layer is unchanged, so it can be swapped). Must have next after that: Should have: roles and permissions (owner vs. staff), because the product has no auth and every user can reverse batches and cancel invoices. Won't have now: more modules.
- Success metrics to track: time to record a purchase or sale, batch-reversal rate, and stock-adjustment frequency (a proxy for ledger trust).

## 2. Head of Product Design

**Readiness: 68/100. Approve with Changes.**

- Clear visual identity and one design system, with tokens for color, type, spacing and radii.
- Critical: no accessibility. No accessibility labels, roles or states anywhere, and the modal close target was 32pt. **Fixed** in the shared components (`Button`, `Card`, `ListItem`, `TabBar`, `ChipPicker`, `Header`, `FeedbackBanner`, `Modal`). The close target is now 44pt.
- High: 8 hardcoded colors bypassed the tokens, a second slate palette plus a duplicate amber. **Fixed** (token references).
- High: the modal sheet body was fixed at 460pt, which was cramped on tablets and landscape, and Android had no keyboard avoidance. **Fixed** (60% of window height, Android `height` behavior).
- Medium: about 115 inline spacing and font values bypassed the tokens. **Fixed** (all on `theme.spacing` / `theme.typography`; new `hairline`, `xsm`, `smd` steps added for the 1/6/10 values in use).
- Medium: light mode only. **Open** (deliberate for now).
- Inconsistency: both Uniwind `className` and `StyleSheet` are used. **Open**, pick one in the design system.

## 3. Senior UX Designer

- Forms: errors surface via banners and field messages. The sale form no longer pre-fills a misleading quantity. **Fixed**.
- Long modal forms are now three-step flows with a progress indicator, Back/Next, and per-step validation: **Fixed** for `CreateSetupModal` (Basics, Output, Ingredients) and `StartRunModal` (Recipe, Output, Materials & cost). The cost summary on the last step doubles as the review before stock changes.
- Ledger, invoice, purchase, payment, stock, supplier, recipe, batch, customer and expense lists are now windowed through `ScreenList` (`FlatList`). **Fixed**. The sold/received item tables and the dashboard's short recent lists stay as they are.
- Copy: empty states in `RecordPurchaseModal` used "Click"; changed to "Tap" for a mobile-first product. **Fixed**.

## 4. Information Architect

- Top level (Dashboard, Production, Stock, Sales, Business) matches intent. "More" was a catch-all label that hid customers, expenses and company profile; renamed **Business**. **Fixed**.
- Recommended tree: Dashboard / Production / Stock (materials, suppliers, purchases) / Sales (invoices, customers, payments) / More (expenses, company profile). Move Customers under Sales and Suppliers stays under Stock. **Open** (needs PM sign-off).
- Terminology: user-facing text now says **Recipe** (was setup / formula / formulation) and **Batch** (was run / production run). **Fixed**. Internal type and field names (`setup`, `bagQuantity`) are unchanged to avoid a risky data-model rename; remove them with the persistence work.
- Role separation (owner vs. staff) is not modeled anywhere. **Open**.

## 5. Principal System Architect

- Boundaries are sound: `services/api` (business rules), `hooks/api` (React Query), `modules/*` (UI), `stores` (UI state), `theme`, `validation`.
- `as any` on all 9 `zodResolver` calls hid a real input/output type mismatch caused by `.default()`. **Fixed**: forms now use `useForm<Input, unknown, Output>` with exported `*FormInput` types, no casts.
- `EditIngredientModal` set state inside an effect (cascading renders, lint error). **Fixed** (derived during render).
- `closeModal` left `selectedCustomerId` behind, so later modals opened with a stale customer. **Fixed**.
- Haptics calls were wrapped in `try/catch` around promises, which cannot catch rejections. **Fixed** (`src/utils/haptics.ts`).
- Tooling: no `lint` or `typecheck` scripts or ESLint config. **Fixed** (`npm run lint`, `npm run typecheck`, `eslint.config.js`). Lint is 0 errors; 8 warnings remain, mostly React Compiler notices about react-hook-form's `watch()` that need `useWatch` per form.
- README claimed Expo SDK 54 (the project is on 58) and did not say data is in memory or that a development build is required. **Fixed**.
- Routing: **done**. Expo Router owns navigation (`src/app`: `(tabs)` group, root layout with providers). All 14 sheets are now routes at `/sheets/<name>?<params>` through one registry (`src/app/sheets/[sheet].tsx`), opened with `openSheet()` and closed with `closeSheet()` from `src/navigation/sheets.ts`. The store no longer holds modal state or selected ids, and chained flows (invoice, then payment) replace the sheet instead of stacking. Open: sheets have no slide-out animation on close, and the edit-material and nested create-material/supplier sheets still open from local state.
- Tests: **Fixed**. `npm test` runs 12 tests over document numbering, sales, purchases, adjustments and production. They found a real bug: reversing a batch after its output was sold clamped stock at 0 and left the ledger inflated. Reversal now refuses with a clear message. UI and form tests are still open.
- Open: split `SalesScreen` (669 lines) into list, filters and invoice table.

## 6. Modern UI refresh and editability (latest)

**Root cause of the clipped cards, rounded headings and highlighted first button:** the shared `Box` wrapped PanelUI's `Surface`, which adds `overflow-hidden` and a 12px radius to every wrapper. It clipped card borders and shadows, rounded text highlights, and cut long text. `Box` is now a plain `View`; `Card` has one radius source. **Fixed globally.**

**Design system (Head of Product Design):**
- Typography: Manrope (headings, metrics) and Inter (reading text), loaded in the root layout behind the splash screen. Weights map to loaded faces, not `fontWeight`.
- Softer radii (cards 20, sheets 28, inputs 12-14, pills full), softer shadows, pill chips and badges, filled-icon tab bar with a pill indicator, circular icon chips on stat cards.
- Headers wrap instead of overflowing; chip rows wrap; verified with no horizontal overflow on all five tabs at 390px width.

**Editability (Product Manager, no hardcoded business data):**
- The dashboard business name is tappable and opens the profile editor. The seed identity is generic ("My Business", blank address and bank details). PDF and screen fallbacks no longer name a company or city.
- New edit flows: customer, supplier, finished product (name, price, description). Issued invoices and bills keep the names they were issued with.
- Cattle-feed wording removed from user-facing copy.
- Still baked in and worth making settings: the currency symbol (the setting exists, but screens show the rupee sign), default units, and low-stock thresholds.

**Login and accounts: Won't Have (now).** Personal single-user use. Required before a public launch, together with a backend and owner/staff roles.

## 7. Stitch redesign (latest)

Source: Stitch project "BatchIQ Warehouse Operations Manager" (20 screens, light and dark). Full guide: `docs/design-system.md`.

- **Appearance:** automatic light and dark from the device setting. Light is blue-led (`#004ac6`), dark is amber-led (`#f59e0b`). Colors come from `useColors()`; the old static `theme.colors` was removed so the compiler flags any leftover.
- **Type:** Hanken Grotesk + JetBrains Mono with the exact Stitch sizes (36/28/22/20/16/14/12/11/18). One type system for both appearances.
- **Shape:** Stitch radii (2/4/8/12), flat bordered cards, segmented tabs, mono caps labels, 44px buttons.
- **Information architecture (Information Architect):** Dashboard, Production, Inventory, Procure, Ledger. Procure holds purchase bills and suppliers; Ledger holds invoices, payments, customers and expenses. The Business tab became **Settings** (avatar). The duplicate "Items Data Table" report was dropped.
- **Real data only (Product Manager):** the Stitch screens for equipment, shifts, storage bins, live telemetry, QA gates and plant data-flow need data BatchIQ does not collect. They are not built and no placeholder numbers are shown.
- **Still open:** currency symbol, default units and thresholds are shown in Settings but not yet editable (the rupee sign is used directly on screens); sheet forms use the new tokens but have not been re-laid-out screen by screen; PDF invoices keep their own print palette.

## 8. Editable preferences and web persistence (latest)

- **Preferences are real settings:** Profile > Preferences edits the currency symbol, default product unit, default measure, default pack size and the finished-goods low-stock level. Money formatting (`useMoney`), new-recipe defaults, the dashboard unit names and PDF documents all read them. Address and phone are now optional, so a name-only edit saves.
- **PDFs never invent details:** invoices and bills print only what the business entered; empty sections are hidden.
- **Web persistence fixed:** the SQLite key-value store has no synchronous API in the browser, so saves silently failed there. Web now uses `localStorage` (`deviceStore.web.ts`); phones keep SQLite. Verified by reloading after a save.
- **Still open:** the sheets (create and edit forms) have not been re-laid-out against Stitch one by one; `lowStockThresholdKg` remains in the type but is unused.

## 9. Stitch "BatchIQ Lite" navigation (latest)

- **Decision (Product Manager and Information Architect):** the newest Stitch screens are BatchIQ Lite, a 3-tab app. For personal daily use it fits better than five tabs, so navigation is **Home, Stock, Invoices** plus a **Manage** list (gear icon) and **Settings** (avatar). Barcode scanning was skipped by choice.
- **Stock:** Add Stock and Use Stock tiles. "Use stock" is a recorded movement (`stock_usage` / `stock_waste`) with tests, not a count overwrite.
- **Invoices:** month overview, filters, reminder (WhatsApp link or share sheet), share PDF, record payment, monthly summary PDF.
- **Financial Ledger:** receivables, payables, net position and a transaction queue from real invoices, bills and payments.
- **Sheets:** invoice sheet shows the customer's balance against their credit limit; batch step 3 shows a stock check (needed vs on hand).
- **Removed baked-in defaults:** forms no longer fall back to customer `cust-1`, product `prod-1`, price 500, pack size 20 or threshold 100.
- **Dependencies:** updated to SDK 58 latest; deprecated transitive packages removed with overrides; install scripts approved via `allowScripts`. ESLint stays on 9.39.5 until eslint-plugin-react supports 10. Remaining audit findings are in build tooling with no patched release.

## 10. Fidelity pass and progressive disclosure (latest)

- **Why it looked unchanged:** colors and fonts matched, but card anatomy did not. Measured from the Stitch markup: cards are borderless with a soft shadow and 12px radius, status chips 2px, key figures mono 18 (28 bold for quantities), tonal fill buttons, separate pill filters, flat 64px bars. All applied through shared components, so every screen inherits them.
- **Rebuilt to the Stitch markup:** Home, Stock, Invoices. Manage lists (recipes, batches, suppliers, bills, customers, payments, expenses) use the same compact rows.
- **Progressive disclosure:** rows show only the essentials; five new detail sheets (batch, profit, stock item, recipe, supplier) hold the rest. See `docs/design-system.md`.
- **Still open:** sheets are bottom sheets, whereas Stitch shows some flows (batch run, invoice generation) as full pages with a step bar; goal bars and hero imagery are skipped because the app has no such data.

## 11. Lite flows, running batches, data safety (latest)

- **Full-page flows:** Add Stock, Use Stock, Start Batch, Complete Batch, Create Invoice, Receive Payment, Add Expense, Add Customer, Count Stock, Recipe builder, Business Profile and the edit pages for customer, supplier, product and stock item. Only read-only detail sheets and the small Create Supplier/Material pop-ups (opened from inside a page) remain modals.
- **Batch lifecycle:** `in_progress` status. Starting loads inputs, completing records the output and books finished stock, packaging and final cost, cancelling restores the inputs. Recipes need inputs only. Dashboard totals count only confirmed batches.
- **Honest defaults:** removed invented values (output 50 units, 20 kg pack, ₹500 price, ₹20 packaging cost, 1,000 kg opening stock for new materials, ₹5,000 prefills).
- **Data safety:** versioned JSON backup and restore, and a start-fresh option that keeps business settings.
- **Web correctness:** pressable cards no longer wrap buttons (nested `<button>`); the self-recursive modal close handlers are gone.
- **Still open:** a React Native Web "text node" warning was reported once and could not be reproduced from a production build; sample data still loads on first run; no login or sync (planned for launch).

## 12. Empty start, search, report (latest)

- **Empty start:** a new install has no records, only editable default settings. Home shows a three-step "Get started" checklist (raw materials, recipe, first batch) until each exists. Sample data is opt-in from Settings ("Load sample data"); "Start fresh" clears it again.
- **Search:** top-bar search across customers, invoices, stock items, recipes, batches and suppliers (2+ characters, grouped, tap opens the detail sheet).
- **Report:** "Share report (PDF)" in the operating-profit sheet: profit breakdown, sales, production and the customers who owe the most, for the chosen period. Values come from the same dashboard metrics as the app, so the PDF always matches the screen.

## 13. Sheet gestures, run time and estimates (latest)

- **Sheets close by gesture:** the handle strip on every bottom sheet follows the finger and closes on a drag down (or a quick flick); a short drag springs back. Tapping outside still closes. Full-page flows keep their back arrow.
- **Run time and rate:** a recipe can store a speed (packs per hour). Start Batch takes either hours or expected output and fills in the other, shows the expected finish time, and records `startedAt`, `plannedHours` and `expectedUnits`. Complete Batch measures the real run time, shows output per hour, per minute and minutes per pack, and can save the measured speed back to the recipe.
- **Estimates:** Start and Complete both show materials, packaging, total cost, cost per pack, sales value at the product's selling price, estimated profit and margin. Without a selling price they ask for one instead of guessing. Batch details show run time, rate and profit for finished batches.

## 14. Batch breakdown (latest)

- One breakdown (`batchBreakdown` in `src/utils/batchEstimates.ts`, shown by `BatchBreakdownView`) is used on Start Batch (expected), Complete Batch (actual) and batch details: total production in packs and base unit, cost per item with its share, materials, packaging, total cost, cost per pack and per kg, sales value, **value added** (sales − materials), **gain** (sales − total cost), margin and gain per pack and per kg. Labour, power and other expenses stay under Expenses.

## 15. Batch edit, delete, run again; visible recipe actions (latest)

- **Batches:** Edit (finished: output, pack size, hours, wastage, date, notes, with finished stock and packaging moved to match; running: planned hours, expected output, notes), Delete (puts stock back and removes the batch and its ledger entries; refused if the output was already sold), and Run again (opens Start Batch pre-filled with the recipe, amounts, hours and output). Cancel and Reverse remain for keeping the record. Ingredient amounts of a finished batch are not editable; delete and rerun instead.
- **Recipes:** Edit and Start batch buttons are on every recipe row and at the top of the recipe sheet, next to Delete.
- **Fix:** the service now returns copies of batches and recipes, so a status change made in place (a batch completing) refreshes every screen, including the tab badge.

## 16. Production items and selling price (latest)

- **Labelling:** what batches make is shown in Stock as a **Production item** (filter "Production items"), kept apart from raw material and packaging, and left out of the raw-material value line.
- **Selling price lives in one place:** the production item. Stock details show "Selling price" with Add selling price / Change price; batch screens show the same button whenever the item has no price, so profit and value added can be shown. Recipes and raw materials never ask for a selling price.

## 17. Generic app, modern UI (latest)

**Findings**
- *Industry lock-in:* the UI said "mixer" and "feed", placeholders named cattle-feed items and Indian suppliers, the sample data was a cattle-feed factory in Pune, "bags" was the fallback unit in five places and the unit presets were copied into three files, the PDF printed "Factory standard batch production unit", and the tax number was always called GSTIN.
- *Region lock-in:* 30 places formatted numbers with the Indian locale whatever the currency.
- *UI consistency:* the root error screen used hard-coded colors and ignored dark mode; the "tappable card with buttons" pattern was rebuilt by hand in several screens; a long hint beside a section label wrapped into the label.

**Changes**
- *Vocabulary:* "mixer" is gone. Runs are described as batches, and "Mixer loads" is now "Cycles". Placeholders are neutral (Flour, Sugar, Standard blend). Sample data is a generic ready-mix maker with neutral names, phones and addresses.
- *Units:* presets live only in `src/constants/units.ts`; fallbacks come from the business's default unit, then `units`.
- *Tax number:* editable name (GST, VAT, EIN, ...) in the business profile (`taxIdLabel`), used in every form, sheet and PDF.
- *Numbers:* `useNumber()` formats by currency; no fixed locale in components.
- *Look:* modern indigo palette on slate neutrals with emerald, amber and rose status, one brand hue in light and dark, larger radii (cards 16, buttons and inputs 12, sheets 24) and softer shadows. Tokens and `global.css` updated together.
- *Shared components:* `ActionCard` (batches and recipes), `ErrorState` (themed error boundary), `FlowSection` hint layout.

**Still open**
- Internal names that predate the generic app are kept so saved data and backups still load: `finished_feed`, `bagWeightKg`, `bagsPacked`, `factoryName`. A versioned data migration should rename them before launch.
- Invoices, Stock and Home still build their own tappable cards; moving them onto `ActionCard` is the next consolidation.
- The default currency symbol is `₹` until the profile is edited; a first-run currency picker would remove that assumption.

## 18. Fresh start, no sample data (latest)

- **No sample data anywhere in the app.** The sample business moved to `src/services/api/__fixtures__/sampleDatabase.ts` and is used only by tests. A new install is empty, with neutral settings (no business name, `$`, unit `units`, no alert levels) that the business edits.
- **First run:** Home shows a welcome card with a progress bar and four steps (name the business, add materials, create a recipe, start a batch). Zero tiles, period chips and money cards stay hidden until there is data. Stock, Recipes, Invoices and Batches each have their own empty state with one clear action; the controls that do nothing yet (hero tiles, filters, summary) are hidden.
- **Settings:** "Load sample data" is gone; "Start fresh" became "Erase all data".

## 19. Linked costs, profit calculator, redesign (latest)

- **One set of costing rules** (`src/utils/costing.ts`): a batch costs its materials, packing and every expense attached to it; a product's unit cost is the weighted average of its finished batches; an invoice locks the unit cost at the time of sale (`unitCostAtSale`); an expense attached to a finished batch is part of that batch's cost and is never counted again as a running expense. The dashboard now uses these rules. Before, cost of goods sold used one average for the whole period.
- **Costs are linked.** The Add expense page can attach a cost to a batch; Complete batch takes labour, power and other costs and saves them as attached expenses; the batch sheet lists them and offers "Add a cost to this batch"; deleting a batch removes its attached costs.
- **Profit calculator** (Home quick action and Manage list): start from a recipe or blank, edit materials, rates and other costs, add this month's running expenses per pack, enter output and selling price, then see profit, profit %, cost per pack, the no-profit-no-loss price and the price to charge for a wanted profit %. It uses the same calculation as the batch screens, so the numbers match.
- **Redesign:** floating pill tab bar, gradient profit hero with real 7-day bars, quick actions, compact set-up banner, gradient result card on the calculator.
- **Language:** plain, simple Indian English across labels and messages.

## 20. Same design on every tab (latest)

- **Batches, Recipes, Stock, Invoices** now open with the same gradient hero as Home (`HeroSummary`: one big figure, two small figures, up to two buttons). Batches shows what is running and what was made this month; Recipes shows how many are ready to make with today's stock; Stock shows the value of stock and what is running low; Invoices shows the month's sales, pending and received.
- **Running batches** show a progress bar of time used against planned time, and finished batches show output and cost each.
- **Recipe cards** list the materials and the cost of one round and per pack. The recipe and batch sheets open with the same hero.
- **Number box (`QuantityStepper`)** is smaller and centred, with the unit small at the right edge. This applies to every place it is used.

## 21. Role-based working audit (personal use)

Method: the five roles each checked their part. Business logic was run end to end from an empty business in `src/services/api/__tests__/workflow.test.ts`, which re-checks the books after every step (stock equals everything in minus everything out; a customer owes exactly what their invoices say; a supplier is owed exactly what the bills say; invoices and batches add up; no NaN). The real screens were then driven in a browser from a fresh install through the whole flow (profile, supplier, material, purchase, recipe, batch, complete, expense, calculator, search, reload), with no page errors.

| Role | Checked | Result |
| --- | --- | --- |
| Principal Product Manager | Does a person get from nothing to a profit figure without help? | Yes. One real blocker found and fixed: a supplier was compulsory for every purchase. Cash and market buying now works (it must be paid in full). |
| Head of Product Design | Consistency, empty states, wording | Consistent across the five tabs. A loss showed as `₹-500`; it is now `-₹500`. |
| Senior UX Designer | Forms, defaults, errors | Removed invented defaults that created false alerts: a 100-unit low-stock level on new materials and a 100-unit level on finished products (the first screen showed "2 stock alerts" for no reason). An alert level is now optional; 0 means no alert. |
| Information Architect | Where things live, names | Fine. Recipes, Batches, Stock, Invoices and Home each have one job; search and the calculator are reachable from the top bar and Home. |
| Principal System Architect | Data integrity, persistence, dates, money | Four defects fixed (below). |

**Defects found and fixed**
1. **Wrong day in India.** Dates were saved as the UTC day, so anything done between midnight and 5:30 am was stamped yesterday and missed "today" on Home. All dates now use the local day (`src/utils/dates.ts`). Tests now run in India time to keep this from coming back.
2. **Cost used the last price paid.** A cheaper or dearer purchase replaced the cost of stock already held. It is now the weighted average of what is held and what came in, so batch cost, profit and the calculator use a fair cost.
3. **Money drift.** Floating point could leave a tiny balance, so 3 x 33.33 paid as 99.99 showed as part paid. Money is now kept to whole paise on invoices, payments and bills.
4. **Last change could be lost.** Saving waited 300 ms; if the phone closed the app in that time, the last entry was lost. The app now saves the moment it leaves the screen.

**Smaller fixes:** a hard-coded `₹` in a stock note; starting currency now follows the phone's region instead of always `₹`; invented fall-backs (50 output, 20 pack size, 100 alert level) removed.

**Verified working:** stock movements balance after purchases, batches, sales, cancellations and deletions; a failed action leaves data untouched; an invoice locks the cost at sale; costs attached to a batch are counted once; backup and restore return identical books; the profit on Home equals sales minus cost of items sold minus running expenses.

**Follow-up fixes (second pass)**
- **Backup reminder.** Home now shows "Save a backup" when there is data and the last backup is missing or a week old; saving from Home or Settings records the date. This answers the one-device risk.
- **Packages.** The 18 out-of-date Expo SDK 58 packages were updated to the compatible versions (`npx expo install --fix`); `expo-doctor` now passes 20 of 20 checks, and the books test, lint, types and the 17-step browser run all pass on the new versions.

**Still not verified**
- Nothing has been run on a phone or in a release build (gradient cards, pill tab bar, sheet dragging, PDF sharing, file picker). That needs a device.
- Data still lives on one phone; the reminder helps, but a backup file kept off the phone is the real protection.
