(function () {
  "use strict";

  const HEADER_ROOT_SELECTOR = '[class*="PlanSectionHeader__Root"]';
  const GRID_ROW_SELECTOR = '[class*="PlanGrid__PlanGridRow"]';
  const GRID_COLUMN_SELECTOR = '[class*="PlanGrid__PlanGridColumn"]';
  const COLUMN_TITLE_SELECTOR = '[class*="PlanSectionHeader__ColumnTitle"]';
  const CELL_ROOT_SELECTOR = '[class*="PlanCell__Root"]';
  const AMOUNT_PILL_SELECTOR = '[class*="PlanCellAmountPill"]';

  function parseAmount(text) {
    if (text == null) return null;
    const trimmed = String(text).trim();
    if (trimmed === "" || trimmed === "-") return null;

    const negative = trimmed.indexOf("-") !== -1;
    const numeric = trimmed.replace(/[^0-9.]/g, "");
    if (numeric === "") return null;

    const value = parseFloat(numeric);
    if (isNaN(value)) return null;

    return negative ? -value : value;
  }

  function formatAmount(value) {
    if (value == null) return "-";
    const rounded = Math.round(value);
    const formatted = Math.abs(rounded).toLocaleString("en-US", {
      maximumFractionDigits: 0,
    });
    return (rounded < 0 ? "-$" : "$") + formatted;
  }

  function getCellValue(cell) {
    if (!cell) return null;

    const input = cell.querySelector("input");
    if (input) return parseAmount(input.value);

    const link = cell.querySelector("a");
    if (link) return parseAmount(link.textContent);

    const span = cell.querySelector("span");
    if (span) return parseAmount(span.textContent);

    return parseAmount(cell.textContent);
  }

  function getDirectColumns(row) {
    return Array.from(row.querySelectorAll(`:scope > ${GRID_COLUMN_SELECTOR}`));
  }

  function buildTotalCell(lastColumn, totalText) {
    const totalColumn = lastColumn.cloneNode(false);
    totalColumn.setAttribute("data-btx-total", "true");

    const sourceCellRoot = lastColumn.querySelector(`:scope > ${CELL_ROOT_SELECTOR}`);
    const valueSpan = document.createElement("span");
    valueSpan.className = "btx-total-value";
    valueSpan.textContent = totalText;

    if (!sourceCellRoot) {
      totalColumn.appendChild(valueSpan);
      return totalColumn;
    }

    const cellRoot = sourceCellRoot.cloneNode(false);

    const sourcePill = sourceCellRoot.querySelector(AMOUNT_PILL_SELECTOR);
    if (sourcePill) {
      const pill = sourcePill.cloneNode(false);
      pill.appendChild(valueSpan);
      cellRoot.appendChild(pill);
    } else {
      cellRoot.appendChild(valueSpan);
    }

    totalColumn.appendChild(cellRoot);
    return totalColumn;
  }

  function processHeaderRow(headerRow) {
    if (headerRow.querySelector("[data-btx-total]")) return;

    const columns = getDirectColumns(headerRow).filter((col) =>
      col.querySelector(COLUMN_TITLE_SELECTOR)
    );
    if (columns.length === 0) return;

    const lastColumn = columns[columns.length - 1];
    const totalColumn = lastColumn.cloneNode(true);
    totalColumn.setAttribute("data-btx-total", "true");

    const titleEl = totalColumn.querySelector(COLUMN_TITLE_SELECTOR);
    if (titleEl) titleEl.textContent = "Total";

    headerRow.appendChild(totalColumn);
  }

  function processDataRow(row) {
    const allColumns = getDirectColumns(row);
    if (allColumns.length === 0) return;

    const existingTotal = allColumns.find((col) => col.hasAttribute("data-btx-total"));
    const monthColumns = allColumns.filter((col) => !col.hasAttribute("data-btx-total"));

    if (monthColumns.length !== 12) return;

    let sum = 0;
    let allNull = true;
    for (const col of monthColumns) {
      const value = getCellValue(col);
      if (value != null) {
        sum += value;
        allNull = false;
      }
    }

    const totalText = allNull ? "-" : formatAmount(sum);

    if (!existingTotal) {
      const lastColumn = monthColumns[monthColumns.length - 1];
      const totalColumn = buildTotalCell(lastColumn, totalText);
      row.appendChild(totalColumn);
      return;
    }

    const valueSpan = existingTotal.querySelector(".btx-total-value");
    if (valueSpan && valueSpan.textContent !== totalText) {
      valueSpan.textContent = totalText;
    }
  }

  function isYearView() {
    const params = new URLSearchParams(window.location.search);
    return params.get("timeframe") === "monthly";
  }

  function removeTotals() {
    document.querySelectorAll("[data-btx-total]").forEach((el) => el.remove());
  }

  function processAll() {
    if (!isYearView()) {
      removeTotals();
      return;
    }

    document.querySelectorAll(HEADER_ROOT_SELECTOR).forEach(processHeaderRow);
    document.querySelectorAll(GRID_ROW_SELECTOR).forEach(processDataRow);
  }

  let debounceTimer = null;
  function scheduleProcessAll() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(processAll, 200);
  }

  const observer = new MutationObserver(scheduleProcessAll);
  observer.observe(document.body, { childList: true, subtree: true });

  document.addEventListener("input", (event) => {
    const target = event.target;
    if (!target || target.name !== "budgeted") return;

    const row = target.closest(GRID_ROW_SELECTOR);
    if (row) processDataRow(row);
  });

  processAll();
})();
