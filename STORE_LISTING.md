# Chrome Web Store Listing — Monarch Budget Totals

## Short description (max 132 characters)

Adds a yearly "Total" column to Monarch Money's budget Plan view, summing each row's 12 monthly values.

## Detailed description

Monarch Budget Totals adds a "Total" column to the end of the yearly Plan
(budget) view on Monarch Money.

For every row in the budget grid — individual categories, group subtotals
("Fixed", "Flexible", "Non-Monthly", "Save up", "Pay down"), and section
totals ("Total Income", "Total Expenses", "Total Contributions", "Total
Left") — it sums the 12 monthly values and displays the result in a new
column at the end of the row. The total updates live as you edit budgeted
amounts.

No data ever leaves your browser. The extension only reads the numbers
already shown on the page and performs simple addition — it does not
collect, store, or transmit any information.

### Features
- Adds a "Total" column to every section of the yearly Plan view
- Works for category rows, group subtotal rows, and section footer rows
- Live updates as you type new budgeted amounts
- 100% local — no network access, no data collection

## Category

Productivity

## Permissions justification

This extension's content script runs only on `https://app.monarch.com/*`
pages. It needs this access to read the values displayed in the budget
grid and insert the additional "Total" column into the page's DOM. It does
not request any special Chrome permissions (no `storage`, `tabs`,
`scripting` API, host permissions beyond the content script match, etc.)
and makes no network requests of its own.

## Screenshots needed

Capture 1-2 screenshots (1280x800 or 640x400) of the Monarch Money Plan
page showing the new "Total" column in the budget grid — ideally one
showing a category row and one showing a section footer (e.g. "Total
Expenses") with a value in the Total column.

## Single purpose statement

Adds a calculated "Total" column to the Monarch Money yearly budget Plan
view.
