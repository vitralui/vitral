import {
    clampFirst,
    dropTarget,
    en,
    formatMessage,
    getField,
    normalizeText,
    layoutFor,
    loadStyle,
    moveColumn,
    orderColumns,
    pageCount,
    pageOf,
    MIN_COLUMN_WIDTH,
    pinColumn,
    resizeColumn,
    selectRows,
    tableBus,
    toggleColumn,
    toggleSelection,
    toggleSort,
    createFocusTrap,
    type ColumnLayout,
    type FocusTrap,
    type FilterConstraint,
    type FilterMeta,
    type Locale
} from '@vitral/core';
import { createDatePicker, createDateRange, createMenu, createOverlay, createSelect, createTooltips, type DateRangeHandle, type DatePickerHandle, type MenuItem, type SelectHandle } from '@vitral/controls';
import { createRoot, partResolver, scrollbarSlot, type ScrollbarInset } from '@vitral/dom';
import { bookOpen, columns as columnsIcon, download, info as infoIcon, layoutGrid, layoutList, pin, registerIcons, rows as rowsIcon, sigma, table as tableIcon } from '@vitral/icons';
import { baseStyle, buttonStyle, datagridLayoutStyle, datagridStyle, drawerStyle, paginatorStyle, scrollpanelStyle, toggleswitchStyle } from '@vitral/styles';
import type { ColumnsDrawerView, DrawerTab } from './render/drawer';
import {
    allSelectedState,
    declaredColumns,
    fixedColumn,
    defaultModels,
    hasActiveFilter,
    isComposite,
    expansionKey,
    isExpanded,
    loadRequest,
    modeOf,
    linesOf,
    pinnedRowsOf,
    resolveRows,
    rowKey,
    rowSelected,
    selectionKind,
    sortsOf,
    tableColumns,
    tableLayout,
    type ResolvedColumn,
    treeKey,
    type ResolvedRows
} from './engine/state';
import { offsetsOf, windowOf, type VirtualWindow } from './engine/virtual';
import { cellValue, createEditHistory, editorKind, editorText, isEditable, parseEdit, validateEdit, writeCell, type EditRecord } from './engine/edit';
import type { Content, Row, RowsPerPageContext, DataGridColumn, DataGridAggregate, DataGridColumnAbout, DataGridConfig, DataGridModels, DataGridToolbarItem, GridMenuItem, StatusContext } from './engine/types';
import { toCSV, type DataGridCsvOptions } from './engine/export';
import { childrenOf, groupFields, groupKeys, treeKeys } from './engine/rows';
import { fillSeries, parseClipboard, rangeBox, rangeStats, toClipboard, type CellRef, type RangeBox } from './engine/range';
import { toXlsx, type DataGridXlsxOptions } from './engine/xlsx';
import { pivotOf, PIVOT_KEY, type PivotConfig } from './engine/pivot';
import { distinctValues, filterKind, isSpanMode, optionLabel, filterText as filterBoxText, filterValue as readFilterValue, fromPanel, matchModesFor, panelFilter, spanText, spanTexts, type FilterKind } from './engine/filters';
import { columnAbout, columnInfoView, hasDescription, type DictionaryEntry, type PivotPanelView, type PivotZone, type SideBarView, type SidePanel, type ToolbarView } from './render/grid';
import { chooserView, filterPanelView, filtersByMenu, frameRows, gridView, offersMenu, type FilterPanelView, type DataGridActions, type DrawnColumn, type EditingView, type ViewContext, type VirtualRows } from './render/grid';

/**
 * A data table with no framework in it: it is handed a configuration, it draws
 * a real `<table>` into the element it is given, and it reports what the
 * reader did. The Vue, React and Angular components wrap this; so can a page
 * with no framework at all.
 *
 * Everything the reader can change — the page, the sort, the filters, the
 * selection, the column layout — is state the table keeps and publishes, so a
 * host can bind it, store it and hand it back.
 */

export interface DataGridHandle<T = Row> {
    /** Changes part of the configuration; what did not change is not redrawn. */
    update(config: Partial<DataGridConfig<T>>): void;
    /** The models as they stand: the page, the sort, the filters, the selection, the layout. */
    state(): DataGridModels;
    /** Draws again, for data that changed underneath. */
    refresh(): void;
    /** Asks the data source again, for rows that changed where they came from. */
    reload(): void;
    /**
     * Scrolls the grid until a row is in view: by its place among the rows on
     * show (on the page, with a paginator), sorted and filtered. In a virtual
     * grid this is how to reach a row that is not drawn yet.
     */
    scrollToIndex(index: number): void;
    /** Opens a cell's editor (in `editMode: 'row'`, its row's), by the row's place among the rows on show and the column's key. */
    startEdit(index: number, key: string): void;
    /** Closes the editors: keeping what was typed, if it passes, or with `cancel`, dropping it. Whether they closed. */
    stopEdit(cancel?: boolean): boolean;
    /** Puts the keyboard on a cell, scrolling it into view. */
    focusCell(index: number, key: string): void;
    /** Marks the block of cells from one to another, by row index among the rows on show and column key. */
    selectRange(anchor: CellRef, focus?: CellRef): void;
    clearRange(): void;
    /** The block marked, its rows by index among every row, and the values in it. */
    getRange(): { rows: number[]; keys: string[]; values: unknown[][] } | null;
    /** The rows as the bytes of an Excel workbook, with numbers, dates and booleans kept as such. */
    toXlsx(options?: DataGridXlsxOptions & Pick<DataGridExportOptions, 'scope' | 'rows'>): Uint8Array;
    /** Downloads the rows as an Excel workbook. */
    exportExcel(options?: DataGridXlsxOptions & Pick<DataGridExportOptions, 'scope' | 'rows'> & { filename?: string }): void;
    /** Opens every group, or every row of a tree that holds rows; and shuts them all. */
    expandAll(): void;
    collapseAll(): void;
    /** Undoes the last edit, or does the last undone one again. */
    undo(): void;
    redo(): void;
    /**
     * The table as CSV, in the columns and order on show. `scope` is every row
     * the filters let through (the default), the page on show, or the
     * selection; with a data source or `lazy`, "every row" is the rows loaded.
     */
    toCSV(options?: DataGridExportOptions): string;
    /** Hands the reader the CSV as a file to save, `table.csv` unless `filename` says otherwise. */
    exportCSV(options?: DataGridExportOptions & { filename?: string }): void;
    /**
     * Opens a panel of the side bar — the data dictionary from a button of
     * the page's own, say — or, given null, shuts the one open.
     */
    openSidePanel(panel: SidePanel | null): void;
    /** Opens the columns drawer, on one of its tabs; or shuts it, as "Cancel" does. */
    openColumnsDrawer(tab?: DrawerTab | false): void;
    /** Removes everything this table added to the element. */
    destroy(): void;
    readonly element: HTMLElement;
}

export interface DataGridExportOptions extends DataGridCsvOptions {
    scope?: 'all' | 'page' | 'selection';
    /** The rows to write, in place of the ones `scope` picks: every row a server holds, say. */
    rows?: readonly unknown[];
    /** Start the file with a byte-order mark, which is what makes Excel read UTF-8. Defaults to true for `exportCSV`. */
    bom?: boolean;
}

let counter = 0;

export function createDataGrid<T = Row>(element: HTMLElement, config: DataGridConfig<T> = {}): DataGridHandle<T> {
    // The menus and the side bar name their icons; the ones the base set lacks are made known.
    registerIcons([pin, columnsIcon, tableIcon, bookOpen, download, infoIcon, rowsIcon, sigma, layoutGrid, layoutList]);
    // What the host handed in, and what the grid works from: the same, or its pivot.
    let own: DataGridConfig<T> = { ...config };
    let current: DataGridConfig<T> = pivoted(own);
    // What the reader left last time, under the grid's `stateKey`, over the starting values handed in.
    const kept = readState(config.stateKey);
    let models: DataGridModels = { ...defaultModels(), ...pickModels(config), ...kept?.models };
    if (kept?.size !== undefined) {
        own = { ...own, size: kept.size ?? undefined };
        current = pivoted(own);
    }
    if (kept?.layout) {
        own = { ...own, layout: kept.layout };
        current = pivoted(own);
    }
    let destroyed = false;
    // The last value the host handed in for each thing the reader can also choose.
    const hostGave: Record<string, unknown> = Object.fromEntries(READER_CHOICES.map((name) => [name, (config as Record<string, unknown>)[name]]));
    /** The filters the rows are computed from: at once for local data, after `filterDelay` for a server. */
    let applied: FilterMeta = cloneFilters(models.filters);
    let remote: { items: T[]; total: number } | undefined;
    let chooserOpen = false;
    let chooserEl: HTMLElement | null = null;
    // The filter panel and the menus: the column they are open for, and what the panel holds.
    let menuKey: string | null = null;
    // A row being dragged by its handle, and where it would land.
    let rowDrag: { index: number; over: number | null; after: boolean } | null = null;
    // The block of cells marked, from the cell it started at to the one it reaches; and the cells a fill would write.
    let range: { anchor: CellRef; focus: CellRef; box: RangeBox } | null = null;
    let fillTo: RangeBox | null = null;
    let stopPointer: (() => void) | null = null;
    // What each cell on show last held, for a cell that changes to flash.
    const seen = new Map<string, unknown>();
    let flashed = 0;
    // What the cells marked as a range add up to, once ranges can be marked.
    const rangeTotals = (): StatusContext<T>['range'] => (range && boxSize(range.box) > 1 ? rangeStats(boxValues(range.box).flat()) : undefined);
    // The row whose handle keeps the keyboard once the host has put it in its new place.
    let movedRow: T | null = null;
    let draft: FilterDraft | null = null;
    // The side bar: the panel open, the columns panel's search, a column of its list being dragged.
    let sidePanel: SidePanel | null = config.sideBarOpen ?? null;
    let sideSearch = '';
    // The columns drawer while it is open: what the reader changes in it, kept apart until "Apply".
    let drawerDraft: {
        tab: DrawerTab;
        order: string[];
        hidden: string[];
        pivot: boolean;
        groupBy: string[];
        pivotColumns: string[];
        aggregates: Record<string, DataGridAggregate>;
        search: string;
        dragging: string | null;
        dropOn: string | null;
    } | null = null;
    let drawerTrap: FocusTrap | null = null;
    /** Whether the data dictionary's drawer is open, and the trap that keeps focus in it. */
    /** The side panel open last, which a press on the strip opens again. */
    let lastSidePanel: SidePanel | null = null;
    /** How wide the box shows, which the empty message is as wide as to stay in the middle of the view (`emptyInView`). */
    let emptyWidth = 0;
    /** Whether columns are scrolled under the pinned ones at the start and at the end (`markUnder`), which is when their edge casts a shadow. */
    let under = { start: false, end: false };
    /** The widest each column of no width has been drawn while the rows are virtual (`fitFloors`). */
    let floors: Record<string, number> = {};
    /** The empty rows' height and stripe, as last read (`fitFill`). */
    let fill = { height: 0, odd: false };
    /** Whether the rows are drawn as cards: `layout: 'cards'`, or `responsiveLayout: 'stack'` and the grid narrower than its breakpoint. */
    let stacked = false;
    /** Narrower than the breakpoint: cards whatever the reader picked, and no button to pick the table. */
    let narrow = false;
    const stackWatch =
        typeof ResizeObserver === 'undefined'
            ? null
            : new ResizeObserver(() => {
                  const next = isStacked();
                  const nextNarrow = isNarrow();
                  if (next === stacked && nextNarrow === narrow) return;
                  narrow = nextNarrow;
                  if (next === stacked) return render();
                  stacked = next;
                  // A panel open beside the rows is shut rather than turned into a drawer over the page by a narrower window;
                  // a drawer the window widens out of becomes the panel beside them again, with focus free.
                  if (next && sidePanel) return showPanel(null);
                  sideTrap?.deactivate();
                  sideTrap = null;
                  render();
              });
    stackWatch?.observe(element);
    function isStacked() {
        // Cards are the stacked layout at any width.
        return current.layout === 'cards' || isNarrow();
    }
    /**
     * A table on a narrow screen is the sideways scroll the cards are there to spare, so there the cards are
     * the only way: the reader's own pick is left as it was, and comes back when the grid widens.
     */
    function isNarrow() {
        if (current.responsiveLayout !== 'stack') return false;
        const below = typeof current.breakpoint === 'number' ? current.breakpoint : Number.parseFloat(current.breakpoint ?? '') || 960;
        return element.clientWidth > 0 && element.clientWidth < below;
    }
    let dictionaryOpen = false;
    let dictionaryTrap: FocusTrap | null = null;
    /** Keeps focus in the side bar's panel while it is a drawer, as it is over rows drawn as cards. */
    let sideTrap: FocusTrap | null = null;
    let sideDragging: string | null = null;
    let sideDropOn: string | null = null;
    // The pivot panel: a field being dragged, where it would land, and the selects that say how each value is worked out.
    let pivotDrag: { field: string; from: PivotZone | 'fields' } | null = null;
    let pivotDrop: { zone: PivotZone | 'fields'; before: string | null } | null = null;
    const howSelects = new Map<string, { host: HTMLElement; select: ReturnType<typeof createSelect> }>();
    const modeHosts: HTMLElement[] = [];
    const modeSelects: (SelectHandle | undefined)[] = [];
    const dateHosts: HTMLElement[] = [];
    const datePickers: (DatePickerHandle | undefined)[] = [];
    // A condition comparing with a span (between two dates) takes a range field rather than a date field.
    const rangeHosts: HTMLElement[] = [];
    const rangePickers: (DateRangeHandle | undefined)[] = [];
    /** The date fields of the cells being edited, by column key; let go when the editing stops. */
    const dateEditors = new Map<string, { host: HTMLElement; picker: DatePickerHandle }>();

    function dateEditor(key: string, text: string, attrs: Record<string, unknown>): Content {
        const settings = {
            value: isoDate(text),
            size: 'small' as const,
            fluid: true,
            invalid: attrs['aria-invalid'] === 'true',
            locale: locale(),
            unstyled: current.unstyled,
            overlayTarget: current.overlayTarget,
            zIndex: current.zIndex,
            nonce: current.nonce,
            cssLayer: current.cssLayer,
            inputAttrs: attrs,
            pt: { root: { class: 'vt-datagrid-editor-date' } }
        };
        const kept = dateEditors.get(key);
        if (kept) {
            kept.picker.update(settings);
            return kept.host;
        }
        const host = document.createElement('span');
        const picker = createDatePicker(host, { ...settings, onChange: (date) => actions.editInput(key, date ? isoText(date) : '', true) });
        dateEditors.set(key, { host, picker });
        return host;
    }

    function releaseDateEditors() {
        for (const { picker } of dateEditors.values()) picker.destroy();
        dateEditors.clear();
    }
    /** The context the last draw produced, which the column list draws from. */
    let drawn: ViewContext<T> | null = null;
    let pageSizeHost: HTMLElement | null = null;
    let pageSize: SelectHandle | null = null;
    let dragging: string | null = null;
    let dropOn: string | null = null;
    /** The column whose edge is being dragged. */
    let resizing: string | null = null;
    let activeRow = 0;
    let filterTimer: ReturnType<typeof setTimeout> | undefined;
    let sourceRun = 0;
    let sourceLoading = false;
    let shared: ColumnLayout | null = null;
    let echo = false;
    let stopGroup: (() => void) | null = null;
    /** The box the table scrolls in, as last drawn. */
    let container: HTMLElement | null = null;
    let watcher: ResizeObserver | null = null;
    /** Where the box is scrolled to, and how much of it shows: what a virtual grid draws from. */
    let scrollTop = 0;
    let scrollLeft = 0;
    let viewHeight = 0;
    let viewWidth = 0;
    /** The height each line was drawn at, by its key, once it has been drawn: rows keep their own heights. */
    const heights = new Map<unknown, number>();
    let heightsVersion = 0;
    /** The height a line not drawn yet is taken to have: the first ones drawn, on average. */
    let estimate = 0;
    /** Which rows and columns the last draw covered, so a scroll that stays inside them draws nothing. */
    let drawnWindow = '';
    let scrollFrame = 0;
    /** The cell the keyboard is on, when it moves through cells. */
    let cellAt: { index: number; key: string } | null = null;
    /** The cells open for editing, and the row they belong to. */
    let editing: (EditingView & { rowData: T; originals: Record<string, unknown> }) | null = null;
    /** The editor to focus once it is drawn, and whether to select its text. */
    let focusEditor: { key: string; select: boolean } | null = null;
    let announcement = '';
    const history = createEditHistory<T>();

    const id = config.id ?? `vt-table-${++counter}`;
    const ids = { table: `${id}-table`, list: `${id}-columns`, caption: `${id}-caption` };
    const root = createRoot(element);

    const locale = (): Locale => current.locale ?? en;
    const part = partResolver({
        style: datagridStyle,
        unstyled: () => !!current.unstyled,
        classes: () => current.classes,
        pt: () => current.pt,
        props: () => current as Record<string, unknown>
    });

    /**
     * The paginator keeps its own parts, as it does in the framework
     * components: there it is a Paginator the table draws, so its buttons
     * carry the paginator's classes and only its root also carries the
     * table's `paginator` part.
     */
    const pagePart = partResolver({
        style: paginatorStyle,
        unstyled: () => !!current.unstyled,
        props: () => current as Record<string, unknown>
    });

    const styleOptions = () => ({ nonce: current.nonce, cssLayer: current.cssLayer });

    /**
     * What of the table stays put while its rows scroll — the sticky head
     * (with the rows pinned to the top), the sticky foot, the pinned columns —
     * so the drawn bars run beside the rows that move, the vertical one below
     * the head as a native bar of a grid does, and no header covers its thumb.
     */
    function stuck(box: HTMLElement): ScrollbarInset {
        const held = (node: Element | null) => (node && getComputedStyle(node).position === 'sticky' ? (node as HTMLElement).offsetHeight : 0);
        const room: ScrollbarInset = { top: held(box.querySelector(':scope [data-section="head"]')), bottom: held(box.querySelector(':scope [data-section="foot"]')) };
        const row = Array.from(box.querySelectorAll('[data-section="head"] > [role="row"]')).at(-1);
        if (row) {
            const edge = box.getBoundingClientRect();
            const rtl = getComputedStyle(box).direction === 'rtl';
            const left = edge.left + box.clientLeft;
            const right = left + box.clientWidth;
            let start = 0;
            let end = 0;
            for (const cell of Array.from(row.children) as HTMLElement[]) {
                if (cell.style.position !== 'sticky') continue;
                const at = cell.getBoundingClientRect();
                const leading = cell.style.getPropertyValue('inset-inline-start') !== '';
                if (leading === !rtl) start = Math.max(start, rtl ? right - at.left : at.right - left);
                else end = Math.max(end, rtl ? at.right - left : right - at.left);
            }
            // Pinned columns that fill the box leave nothing to scroll beside: the bar keeps its length.
            if (start + end < box.clientWidth - 40) Object.assign(room, { start, end });
        }
        return room;
    }

    // The drawn scrollbars wear the ScrollPanel's classes, so one theme dresses every bar.
    const barOptions = () => ({ mode: current.scrollbar, arrows: current.scrollbarArrows, style: scrollpanelStyle, unstyled: current.unstyled, ...styleOptions() });
    const tableBars = scrollbarSlot(() => ({ ...barOptions(), inset: stuck, gutter: current.scrollbarGutter !== false }));
    const chooserBars = scrollbarSlot(barOptions);

    // The boxes' layout is how the grid works, not how it looks: an unstyled grid has it too.
    loadStyle(datagridLayoutStyle.name, datagridLayoutStyle.css, styleOptions());
    if (!config.unstyled) {
        // The shared rules too: the table's own icons, fields and screen-reader
        // text are the ones every Vitral control uses.
        loadStyle(baseStyle.name, baseStyle.css, styleOptions());
        loadStyle(datagridStyle.name, datagridStyle.css, styleOptions());
        if (config.paginator) loadStyle(paginatorStyle.name, paginatorStyle.css, styleOptions());
        if (config.columnsDrawer || config.dictionaryDrawer) drawerStyles();
    }

    // ---- what the host hears ------------------------------------------------------

    function emit<K extends keyof NonNullable<DataGridConfig<T>['on']>>(name: K, payload: Parameters<NonNullable<NonNullable<DataGridConfig<T>['on']>[K]>>[0]) {
        const handler = current.on?.[name] as ((value: unknown) => void) | undefined;
        handler?.(payload);
    }

    /** Every change to a model is published, so a host can bind them. */
    function change(next: Partial<DataGridModels>) {
        models = { ...models, ...next };
        keepState();
        current.on?.change?.({ ...models });
        render();
    }

    /** What the reader arranged, kept under the grid's `stateKey` for the next visit. */
    function keepState() {
        if (current.stateKey) writeState(current.stateKey, models, current.size, current.layout);
    }

    // ---- the rows -----------------------------------------------------------------

    const mode = () => modeOf(current);

    /**
     * The rows, sorted, filtered and paged, worked out again only when
     * something they come from has changed: a virtual grid draws on every
     * scroll, and sorting a hundred thousand rows each time would be felt.
     */
    let rowsMemo: { inputs: unknown[]; rows: ResolvedRows<T> } | null = null;
    function rowsNow(): ResolvedRows<T> {
        const inputs = [
            current.value,
            current.dataSource,
            current.lazy,
            current.totalRecords,
            current.paginator,
            current.sortMode,
            current.globalFilterFields,
            current.locale,
            models.first,
            models.rows,
            models.sortField,
            models.sortOrder,
            models.multiSortMeta,
            applied,
            remote,
            current.treeData,
            models.expandedTree
        ];
        if (rowsMemo && rowsMemo.inputs.every((value, index) => value === inputs[index])) return rowsMemo.rows;
        const rows = resolveRows(current, models, applied, remote);
        rowsMemo = { inputs, rows };
        return rows;
    }

    function requestSource() {
        const source = current.dataSource;
        if (!source) return;
        const run = ++sourceRun;
        const request = loadRequest(current, models, applied);
        sourceLoading = true;
        void Promise.resolve(source.load(request)).then(
            (answer) => {
                // A slow answer that arrives after a newer one is thrown away.
                if (run !== sourceRun) return;
                sourceLoading = false;
                remote = answer as { items: T[]; total: number };
                if (!clampPage()) render();
            },
            () => {
                if (run !== sourceRun) return;
                sourceLoading = false;
                render();
            }
        );
        render();
    }

    /**
     * When the rows shrink under the page being read — a filter, a delete, a
     * smaller answer — the table moves to the last page there is. Answers with
     * nothing in them are left alone: a lazy table reports a total of 0 before
     * its first page arrives.
     */
    function clampPage(): boolean {
        if (!current.paginator) return false;
        const total = rowsNow().total;
        if (!(total > 0)) return false;
        const first = clampFirst(models.first, models.rows, total);
        if (first >= models.first) return false;
        change({ first });
        emit('page', { first, rows: models.rows, page: pageOf(first, models.rows), pageCount: pageCount(total, models.rows) });
        return true;
    }

    function requestRows() {
        if (mode() === 'source') requestSource();
        else if (mode() === 'lazy') emit('lazy-load', loadRequest(current, models, applied));
    }

    function applyFilters(next: FilterMeta) {
        clearTimeout(filterTimer);
        const run = () => {
            applied = cloneFilters(next);
            if (current.paginator) models = { ...models, first: 0 };
            const rows = rowsNow();
            emit('filter', { filters: cloneFilters(next), filteredValue: mode() === 'local' ? rows.all : rows.page });
            requestRows();
            render();
        };
        const delay = current.filterDelay ?? 300;
        if (mode() !== 'local' && delay > 0) filterTimer = setTimeout(run, delay);
        else run();
    }

    // ---- what the reader does ------------------------------------------------------

    const actions: DataGridActions<T> = {
        sort(column, event) {
            const multiple = current.sortMode === 'multiple';
            const next = toggleSort(sortsOf(current, models), column.sortField, { multiple, additive: event.ctrlKey || event.metaKey, removable: current.removableSort });
            const models_: Partial<DataGridModels> = multiple
                ? { multiSortMeta: next }
                : { sortField: next[0]?.field ?? null, sortOrder: next[0]?.order ?? null, multiSortMeta: next };
            if (current.paginator) models_.first = 0;
            change(models_);
            emit('sort', { originalEvent: event, sortField: next[0]?.field ?? null, sortOrder: next[0]?.order ?? null, multiSortMeta: next });
            requestRows();
        },
        setFilter(column, value) {
            const existing = models.filters[column.filterField];
            const entry =
                existing && isComposite(existing)
                    ? { ...existing, constraints: [{ ...existing.constraints[0], value }, ...existing.constraints.slice(1)] }
                    : { matchMode: column.column.filterMatchMode, ...existing, value };
            const filters = { ...models.filters, [column.filterField]: entry } as FilterMeta;
            models = { ...models, filters };
            current.on?.change?.({ ...models });
            applyFilters(filters);
        },
        page(first, rows) {
            const total = rowsNow().total;
            const next = clampFirst(first, rows, total);
            change({ first: next, rows });
            emit('page', { first: next, rows, page: pageOf(next, rows), pageCount: pageCount(total, rows) });
            requestRows();
        },
        // A new page size keeps the first row on screen, rather than jumping back to page one.
        pageSize(size) {
            if (!(size > 0) || size === models.rows) return;
            const total = rowsNow().total;
            const first = pageOf(models.first, size) * size;
            change({ first, rows: size });
            emit('page', { first, rows: size, page: pageOf(first, size), pageCount: pageCount(total, size) });
            requestRows();
        },
        toggleRow(row, index, event, type) {
            const kind = selectionKind(current, columnsNow());
            if (!kind) return;
            const was = rowSelected(current, models, kind, row);
            change({ selection: toggleSelection(models.selection, row, kind, current.dataKey) });
            emit(was ? 'row-unselect' : 'row-select', { originalEvent: event, data: row, index, type });
        },
        toggleAll(event) {
            const rows = rowsNow();
            const cover = mode() === 'local' ? rows.all : rows.page;
            const select = allSelectedState(current, models, cover) !== 'all';
            change({ selection: selectRows(models.selection, cover, select, current.dataKey) });
            emit(select ? 'row-select-all' : 'row-unselect-all', { originalEvent: event, data: cover });
        },
        rowClick(row, index, event) {
            const rows = rowsNow();
            emit('row-click', { originalEvent: event, data: row, index: rows.offset + index });
            if (!current.selectionMode) return;
            // A press on a control inside a cell is that control's, not the row's.
            if ((event.target as Element).closest('button, input, select, textarea, a, [role="button"]')) return;
            actions.toggleRow(row, rows.offset + index, event, 'row');
        },
        rowKeydown(event, index) {
            if (!current.selectionMode || event.target !== event.currentTarget) return;
            const rows = rowsNow();
            const last = rows.page.length - 1;
            const go = (to: number) => {
                event.preventDefault();
                activeRow = Math.max(0, Math.min(last, to));
                // In a virtual grid the row may not be drawn yet: bring it into view first.
                scrollToIndex(activeRow);
                (element.querySelector(`[data-section="body"] > [role="row"][data-index="${activeRow}"]`) as HTMLElement | null)?.focus({ preventScroll: !!current.virtualScroll });
            };
            switch (event.key) {
                case 'ArrowDown':
                    return go(index + 1);
                case 'ArrowUp':
                    return go(index - 1);
                case 'Home':
                    return go(0);
                case 'End':
                    return go(last);
                // In a tree, right opens a row's rows and left shuts them, as in any tree.
                case 'ArrowRight':
                case 'ArrowLeft': {
                    const row = rows.page[index];
                    const place = row === undefined ? undefined : rows.tree?.get(row);
                    if (!place?.hasChildren || place.expanded === (event.key === 'ArrowRight')) return;
                    event.preventDefault();
                    return actions.toggleTree(row!, place.key, event);
                }
                case ' ':
                case 'Enter': {
                    event.preventDefault();
                    const row = rows.page[index];
                    if (row !== undefined) actions.toggleRow(row, rows.offset + index, event, 'row');
                    return;
                }
            }
        },
        resizeStart(column, event) {
            const start = measured();
            const next = columnAfter(column);
            const from = event.clientX;
            const rtl = getComputedStyle(element).direction === 'rtl';
            // Every column gets its measured width first: from here the table
            // is laid out by the widths alone, so the edge stays under the pointer.
            const base: ColumnLayout = { ...tableLayout(current, withShared()), widths: { ...start, ...tableLayout(current, withShared()).widths } };
            writeLayout(base);
            resizing = column.key;
            document.documentElement.classList.add('vt-column-resizing');
            render();
            // The width follows the distance from where the drag began, not the
            // sum of each step: a step lost against the minimum would leave the
            // edge behind the pointer for the rest of the drag.
            let pending: PointerEvent | null = null;
            let frame = 0;
            const flush = () => {
                frame = 0;
                if (!pending) return;
                const moved = pending;
                pending = null;
                applyResize(column, (moved.clientX - from) * (rtl ? -1 : 1), next, start, moved, base);
            };
            const move = (moved: PointerEvent) => {
                pending = moved;
                // One layout a frame: a pointer reports faster than the screen draws.
                frame ||= requestAnimationFrame(flush);
            };
            const stop = () => {
                if (frame) cancelAnimationFrame(frame);
                flush();
                resizing = null;
                document.documentElement.classList.remove('vt-column-resizing');
                document.removeEventListener('pointermove', move);
                document.removeEventListener('pointerup', stop);
                document.removeEventListener('pointercancel', stop);
                render();
            };
            // From the document: a capture on the header is dropped when the
            // header is redrawn, which is every step of the drag.
            document.addEventListener('pointermove', move);
            document.addEventListener('pointerup', stop);
            document.addEventListener('pointercancel', stop);
            event.preventDefault();
        },
        resizeKey(column, event) {
            const step = event.shiftKey ? 48 : 16;
            const delta = event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0;
            if (!delta) return;
            event.preventDefault();
            const rtl = getComputedStyle(element).direction === 'rtl';
            applyResize(column, delta * (rtl ? -1 : 1), columnAfter(column), measured(), event);
        },
        headerKeydown(column, event) {
            if (!current.reorderableColumns || fixedColumn(column.column) || !(event.ctrlKey || event.metaKey)) return;
            const rtl = getComputedStyle(element).direction === 'rtl';
            const back = event.key === (rtl ? 'ArrowRight' : 'ArrowLeft');
            const forward = event.key === (rtl ? 'ArrowLeft' : 'ArrowRight');
            if (!back && !forward) return;
            event.preventDefault();
            const order = columnsNow().map((entry) => entry.key);
            const at = order.indexOf(column.key);
            if ((back && at === 0) || (forward && at >= order.length - 1)) return;
            move(column.key, (back ? order[at - 1] : order[at + 2]) ?? null, event);
            requestAnimationFrame(() => (element.querySelector(`[data-column="${cssEscape(column.key)}"]`) as HTMLElement | null)?.focus());
        },
        dragStart(column, event) {
            if (!current.reorderableColumns || fixedColumn(column.column)) return;
            dragging = column.key;
            event.dataTransfer?.setData('text/plain', column.key);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
        },
        dragOver(event) {
            if (!dragging) return;
            event.preventDefault();
            // The columns drawn: one left out of view is no place to drop.
            const edges = columnsNow().flatMap((column) => {
                const rect = headerOf(column.key)?.getBoundingClientRect();
                return rect ? [{ key: column.key, left: rect.left, right: rect.right }] : [];
            });
            const next = dropTarget(edges, event.clientX);
            if (next !== dropOn) {
                dropOn = next;
                render();
            }
        },
        drop(event) {
            const key = dragging;
            const before = dropOn;
            dragging = null;
            dropOn = null;
            if (!key) return;
            event.preventDefault();
            move(key, before, event);
        },
        dragEnd() {
            dragging = null;
            dropOn = null;
            render();
        },
        pin(column, side, event) {
            const layout = { ...tableLayout(current, withShared()), widths: { ...measured(), ...tableLayout(current, withShared()).widths } };
            const next = pinColumn(layout, column.key, side);
            writeLayout(next);
            emit('column-pin', { originalEvent: event, key: column.key, side, layout: next });
        },
        setVisible(key, visible, event) {
            const next = toggleColumn(tableLayout(current, withShared()), key, visible);
            writeLayout(next);
            emit('column-toggle', { originalEvent: event, key, visible, layout: next });
        },
        toggleChooser() {
            setChooser(!chooserOpen);
        },
        chooserButton(el) {
            chooserEl = el as HTMLElement | null;
        },
        tip(el, text) {
            tooltips.attach(el, text);
        },
        scroller(el) {
            tableBars.ref(el);
            watch(el as HTMLElement | null);
        },
        chooserScroller: chooserBars.ref,
        toggleGroup(key) {
            const shut = models.collapsedGroups ?? [];
            change({ collapsedGroups: shut.includes(key) ? shut.filter((k) => k !== key) : [...shut, key] });
        },
        toggleExpansion(key) {
            const open = models.expandedRows ?? [];
            change({ expandedRows: isExpanded(open, key) ? open.filter((k) => String(k) !== String(key)) : [...open, key] });
        },
        openFilter(column, event) {
            if (draft?.key === column.key) return filterOverlay.close('request');
            openFilter(column, event.currentTarget as HTMLElement);
        },
        openColumnMenu(column, event) {
            if (columnMenu.isOpen && menuKey === column.key) return columnMenu.close();
            closeMenus();
            menuKey = column.key;
            columnMenu.update({ ...menuSettings(), items: menuItems(columnItems(column), (items) => (typeof current.columnMenu === 'function' ? current.columnMenu({ column: column.column, key: column.key, items }) : items)), ariaLabel: formatMessage(locale().datagrid.columnMenu, { column: column.header }) });
            render();
            columnMenu.open(event.currentTarget as HTMLElement);
        },
        filterText(at, text) {
            if (!draft || draft.kind === 'set') return;
            draft.texts[at] = text;
            applyDraft();
        },
        filterOperator(operator) {
            if (!draft) return;
            draft.operator = operator;
            applyDraft();
        },
        filterSearch(text) {
            if (!draft) return;
            draft.search = text;
            render();
        },
        filterTick(index, checked) {
            const at = draft?.shown[index];
            if (!draft || at === undefined) return;
            if (checked) draft.checked.add(at);
            else draft.checked.delete(at);
            applyDraft();
        },
        // Select-all ticks what the search found, or every value while there is no search.
        filterAll(checked) {
            if (!draft) return;
            for (const at of matching(draft)) {
                if (checked) draft.checked.add(at);
                else draft.checked.delete(at);
            }
            applyDraft();
        },
        clearFilter() {
            if (!draft) return;
            const column = columnByKey(draft.key);
            draft.texts = ['', ''];
            draft.search = '';
            draft.operator = 'and';
            draft.matchModes = [draft.modes[0]!, draft.modes[0]!];
            draft.checked = new Set(draft.options.map((_, at) => at));
            if (column) writeFilter(column.filterField, undefined);
            render();
            ((draft.inline ? element : filterOverlay.element())?.querySelector('[data-filter-value="0"], [data-filter-search]') as HTMLElement | null)?.focus();
        },
        gridContextmenu(event) {
            const target = event.target as Element;
            if (target.closest('[data-editing]')) return;
            const row = target.closest('[role="row"][data-index]') as HTMLElement | null;
            if (!row || !element.contains(row)) return;
            const at = cellOf(target) ?? { index: Number(row.dataset.index), key: columnsNow()[0]?.key ?? '' };
            const cell = cellNode(at.index, at.key);
            if (!cell) return;
            event.preventDefault();
            openCellMenu(at, cell);
        },
        pivotEnable(on) {
            setPivot({ ...pivotNow(), enabled: on });
        },
        pivotTick(field, on) {
            placeField(field, on ? (numeric(field) ? 'values' : 'rows') : 'fields', null);
            focusPivot(field, 'fields');
        },
        pivotFieldMenu(field, event) {
            const words = locale().datagrid;
            const pivot = pivotNow();
            const header = pivotFields().find((entry) => entry.field === field)?.header ?? field;
            const now = zoneOf(pivot, field);
            const zones: [PivotZone, string][] = [
                ['rows', words.pivotRows],
                ['columns', words.pivotColumns],
                ['values', words.pivotValues]
            ];
            const items: GridMenuItem[] = zones.map(([zone, name]) => ({ label: formatMessage(words.pivotAddTo, { zone: name }), disabled: now === zone, onSelect: () => placeField(field, zone, null) }));
            if (now) items.push({ separator: true }, { label: formatMessage(words.pivotRemove, { field: header, zone: zones.find(([zone]) => zone === now)![1] }), icon: 'close', onSelect: () => placeField(field, 'fields', null) });
            closeMenus();
            cellMenu.update({ ...menuSettings(), ariaLabel: formatMessage(words.pivotFieldOptions, { field: header }), items: menuItems(items, (base) => base) });
            cellMenu.open(event.currentTarget as HTMLElement);
        },
        pivotRemove(zone, at) {
            const field = zoneFields(pivotNow(), zone)[at];
            if (field === undefined) return;
            placeField(field, 'fields', null);
            focusPivot(field, 'fields');
        },
        pivotMoveKey(zone, at, event) {
            const fields = zoneFields(pivotNow(), zone);
            const field = fields[at];
            if (field === undefined) return;
            if (event.key === 'Delete' || event.key === 'Backspace') {
                event.preventDefault();
                placeField(field, 'fields', null);
                focusPivot(field, 'fields');
                return;
            }
            if (!(event.ctrlKey || event.metaKey) || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
            event.preventDefault();
            if (event.key === 'ArrowUp' ? at === 0 : at === fields.length - 1) return;
            placeField(field, zone, event.key === 'ArrowUp' ? fields[at - 1]! : (fields[at + 2] ?? null));
            focusPivot(field, zone);
        },
        pivotDragStart(field, from, event) {
            pivotDrag = { field, from };
            event.dataTransfer?.setData('text/plain', field);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
            render();
        },
        pivotDragOver(zone, before, event) {
            if (!pivotDrag) return;
            event.preventDefault();
            // A field's own line answers first; the list around it must not undo where it said.
            event.stopPropagation();
            if (pivotDrop?.zone === zone && pivotDrop.before === before) return;
            pivotDrop = { zone, before };
            render();
        },
        pivotDrop(event) {
            const drag = pivotDrag;
            const drop = pivotDrop;
            pivotDrag = null;
            pivotDrop = null;
            event.preventDefault();
            if (!drag || !drop || drop.before === drag.field) return render();
            placeField(drag.field, drop.zone, drop.before);
        },
        pivotDragEnd() {
            if (!pivotDrag) return;
            pivotDrag = null;
            pivotDrop = null;
            render();
        },
        sideTab(panel) {
            showPanel(sidePanel === panel ? null : panel);
        },
        sideStrip() {
            const panels = sidePanels();
            showPanel(sidePanel ? null : lastSidePanel && panels.includes(lastSidePanel) ? lastSidePanel : (panels[0] ?? null));
        },
        openInfo(column, event) {
            if (infoKey === column.key) return infoOverlay.close('request');
            closeMenus();
            infoKey = column.key;
            infoAnchor = event.currentTarget as HTMLElement;
            render();
            infoOverlay.open();
        },
        toolbar(key, event) {
            const item = toolbarItems().find((entry) => (typeof entry === 'string' ? entry : entry.key) === key);
            if (!item) return;
            if (typeof item === 'object') return item.onClick(event);
            if (item === 'dictionary') return current.dictionaryDrawer ? showDictionary(!dictionaryOpen) : showPanel(sidePanel === 'dictionary' ? null : 'dictionary');
            if (item === 'columns') {
                if (current.columnsDrawer) return openDrawer('visible');
                return sidePanels().includes('columns') ? showPanel(sidePanel === 'columns' ? null : 'columns') : setChooser(!chooserOpen);
            }
            if (item === 'layout') {
                setLayout(current.layout === 'cards' ? 'table' : 'cards');
                // The button stays under the reader's finger, now saying the other way back.
                (element.querySelector('[data-toolbar="layout"]') as HTMLElement | null)?.focus();
                return;
            }
            const words = locale().datagrid;
            if (item === 'pivot') {
                const on = !(own.pivot && own.pivot.enabled !== false);
                setPivot({ ...pivotNow(), enabled: on });
                // A pivot with nothing in it yet is built in its panel.
                const { rows, columns, values } = pivotNow();
                if (on && !rows?.length && !columns?.length && !values?.length) showPanel('pivot');
                return;
            }
            if (item === 'export') {
                // The rows the host hands over for a download (every row a server holds), or the ones the grid has.
                const write = async (excel: boolean) => {
                    const rows = current.exportRows ? await current.exportRows() : undefined;
                    if (excel) handle.exportExcel({ rows });
                    else handle.exportCSV({ rows });
                };
                closeMenus();
                cellMenu.update({
                    ...menuSettings(),
                    ariaLabel: words.download,
                    items: menuItems(
                        [
                            { label: words.excelFile, icon: 'download', onSelect: () => void write(true) },
                            { label: words.csvFile, icon: 'download', onSelect: () => void write(false) }
                        ],
                        (base) => base
                    )
                });
                cellMenu.open(event.currentTarget as HTMLElement);
                return;
            }
            // How close the rows sit: a menu of the three, the one in use ticked.
            const now = current.size ?? 'normal';
            closeMenus();
            cellMenu.update({
                ...menuSettings(),
                ariaLabel: words.density,
                items: menuItems(
                    (['small', 'normal', 'large'] as const).map((size) => ({ label: words.densities[size], icon: now === size ? 'check' : undefined, onSelect: () => setSize(size === 'normal' ? undefined : size) })),
                    (base) => base
                )
            });
            cellMenu.open(event.currentTarget as HTMLElement);
        },
        drawerTab(tab, focus) {
            if (!drawerDraft) return;
            drawerDraft.tab = tab;
            render();
            if (focus) (element.querySelector(`[data-drawer-tab="${tab}"]`) as HTMLElement | null)?.focus();
        },
        drawerToggle(key, visible) {
            if (!drawerDraft) return;
            const hidden = drawerDraft.hidden.filter((entry) => entry !== key);
            // The table keeps a column: the last one shown cannot be hidden.
            if (!visible && drawerDraft.order.length - hidden.length > 1) hidden.push(key);
            drawerDraft.hidden = hidden;
            render();
        },
        drawerAll(visible) {
            if (!drawerDraft) return;
            drawerDraft.hidden = visible ? [] : drawerDraft.order.slice(1);
            render();
        },
        drawerMoveKey(key, event) {
            if (!drawerDraft || !(event.ctrlKey || event.metaKey) || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
            event.preventDefault();
            const order = drawerDraft.order;
            const at = order.indexOf(key);
            const to = event.key === 'ArrowUp' ? at - 1 : at + 1;
            if (to < 0 || to >= order.length) return;
            order.splice(at, 1);
            order.splice(to, 0, key);
            render();
            (element.querySelector(`[data-drawer-column="${cssEscape(key)}"] [role="button"]`) as HTMLElement | null)?.focus();
        },
        drawerDragStart(key, event) {
            if (!drawerDraft) return;
            drawerDraft.dragging = key;
            event.dataTransfer?.setData('text/plain', key);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
            render();
        },
        drawerDragOver(key, event) {
            if (!drawerDraft?.dragging) return;
            event.preventDefault();
            if (drawerDraft.dropOn === key) return;
            drawerDraft.dropOn = key;
            render();
        },
        drawerDrop(event) {
            if (!drawerDraft) return;
            const { dragging, dropOn, order } = drawerDraft;
            drawerDraft.dragging = drawerDraft.dropOn = null;
            if (dragging && dropOn && dragging !== dropOn) {
                event.preventDefault();
                // Taken out and put where the card it was dropped on stood: after it when it came from above, before it from below.
                const to = order.indexOf(dropOn);
                order.splice(order.indexOf(dragging), 1);
                order.splice(to, 0, dragging);
            }
            render();
        },
        drawerDragEnd() {
            if (!drawerDraft?.dragging) return;
            drawerDraft.dragging = drawerDraft.dropOn = null;
            render();
        },
        drawerPivot(on) {
            if (!drawerDraft) return;
            drawerDraft.pivot = on;
            render();
        },
        drawerGroup(level, field) {
            if (!drawerDraft) return;
            const next = drawerDraft.groupBy.slice(0, level);
            if (field) next.push(field);
            // A subgroup stays when its group is changed to another field.
            if (level === 0 && field && drawerDraft.groupBy[1] && drawerDraft.groupBy[1] !== field) next.push(drawerDraft.groupBy[1]);
            drawerDraft.groupBy = next;
            render();
        },
        drawerPivotColumn(field) {
            if (!drawerDraft) return;
            drawerDraft.pivotColumns = field ? [field] : [];
            render();
        },
        drawerAggregate(key, how) {
            if (!drawerDraft) return;
            const next = { ...drawerDraft.aggregates };
            if (how) next[key] = how;
            else delete next[key];
            drawerDraft.aggregates = next;
            render();
        },
        drawerSearch(text) {
            if (!drawerDraft) return;
            drawerDraft.search = text;
            render();
        },
        drawerClear() {
            if (!drawerDraft) return;
            drawerDraft.aggregates = {};
            render();
        },
        drawerApply: applyDrawer,
        drawerCancel: () => closeDrawer(),
        dictionaryDrawer: (open) => showDictionary(open),
        pageInput(page) {
            const size = models.rows;
            const count = pageCount(rowsNow().total, size);
            if (!Number.isFinite(page) || !count) return render();
            actions.page((Math.min(count, Math.max(1, Math.round(page))) - 1) * size, size);
            render();
        },
        sideSearch(text) {
            sideSearch = text;
            render();
        },
        sideAll(visible, event) {
            const layout = tableLayout(current, withShared());
            const keys = sideColumns().map((entry) => entry.key);
            // Every column can be shown; hiding them all keeps the first, as a grid with no columns says nothing.
            const hidden = visible ? (layout.hidden ?? []).filter((key) => !keys.includes(key)) : [...new Set([...(layout.hidden ?? []), ...keys.slice(1)])];
            const next = { ...layout, hidden };
            writeLayout(next);
            emit('column-toggle', { originalEvent: event, key: keys[0] ?? '', visible, layout: next });
        },
        sideMoveKey(key, event) {
            if (!(event.ctrlKey || event.metaKey) || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
            event.preventDefault();
            const keys = sideColumns().map((entry) => entry.key);
            const at = keys.indexOf(key);
            const before = event.key === 'ArrowUp' ? keys[at - 1] : keys[at + 2] ?? null;
            if (before === undefined || (event.key === 'ArrowDown' && at === keys.length - 1)) return;
            move(key, before, event);
            requestAnimationFrame(() => (element.querySelector(`[data-side-column="${cssEscape(key)}"] [role="button"]`) as HTMLElement | null)?.focus());
        },
        sideDragStart(key, event) {
            sideDragging = key;
            event.dataTransfer?.setData('text/plain', key);
            if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
            render();
        },
        sideDragOver(key, event) {
            if (!sideDragging) return;
            event.preventDefault();
            if (sideDropOn === key) return;
            sideDropOn = key;
            render();
        },
        sideDrop(event) {
            const key = sideDragging;
            const before = sideDropOn;
            sideDragging = null;
            sideDropOn = null;
            if (!key || !before || key === before) return render();
            event.preventDefault();
            move(key, before, event);
        },
        sideDragEnd() {
            if (!sideDragging) return;
            sideDragging = null;
            sideDropOn = null;
            render();
        },
        sideFilter(key) {
            if (draft?.inline && draft.key === key) {
                draft = null;
                return render();
            }
            const column = columnByKey(key) ?? tableColumns(current, withShared()).find((entry) => entry.key === key);
            if (column) openFilter(column, null, true);
        },
        clearAllFilters() {
            const kept = Object.fromEntries(Object.entries(models.filters).filter(([field]) => !sideFilterColumns().some((column) => column.filterField === field)));
            if (draft) {
                draft.texts = ['', ''];
                draft.search = '';
                draft.checked = new Set(draft.options.map((_, at) => at));
            }
            models = { ...models, filters: kept };
            current.on?.change?.({ ...models });
            applyFilters(kept);
        },
        toggleTree(row, key, event) {
            const open = models.expandedTree ?? [];
            const expanded = !isExpanded(open, key);
            change({ expandedTree: expanded ? [...open, key] : open.filter((k) => String(k) !== String(key)) });
            emit('tree-toggle', { originalEvent: event, row, key, expanded });
        },
        rowDragStart(index, event) {
            rowDrag = { index, over: null, after: false };
            event.dataTransfer?.setData('text/plain', String(index));
            if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                // The whole row goes with the pointer, not just its handle.
                const tr = (event.target as Element).closest('[role="row"]');
                if (tr) event.dataTransfer.setDragImage?.(tr, 16, 16);
            }
            render();
        },
        rowDragOver(event) {
            if (!rowDrag) return;
            const tr = (event.target as Element).closest?.('[data-section="body"] > [role="row"][data-index]') as HTMLElement | null;
            if (!tr) return;
            event.preventDefault();
            if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
            const rect = tr.getBoundingClientRect();
            const over = Number(tr.dataset.index);
            const after = event.clientY > rect.top + rect.height / 2;
            if (over === rowDrag.over && after === rowDrag.after) return;
            rowDrag = { ...rowDrag, over, after };
            render();
        },
        rowDrop(event) {
            const drag = rowDrag;
            rowDrag = null;
            if (!drag || drag.over === null) return render();
            event.preventDefault();
            moveRow(drag.index, drag.over, drag.after, event);
        },
        rowDragEnd() {
            if (!rowDrag) return;
            rowDrag = null;
            render();
        },
        rowMoveKey(index, event) {
            if (!(event.ctrlKey || event.metaKey) || (event.key !== 'ArrowUp' && event.key !== 'ArrowDown')) return;
            event.preventDefault();
            event.stopPropagation();
            const rows = walkable();
            const at = rows.indexOf(index);
            const to = rows[at + (event.key === 'ArrowUp' ? -1 : 1)];
            if (to === undefined) return;
            moveRow(index, to, event.key === 'ArrowDown', event);
        },
        gridPointerdown(event) {
            if (!current.cellSelection || event.button !== 0) return;
            const target = event.target as Element;
            if (target.closest('[data-fill-handle]')) return startFill(event);
            if (target.closest('[data-editing], button, input, select, textarea, a, [data-row-drag], [data-tree-toggle]')) return;
            const at = cellOf(target);
            if (!at) return;
            if (editing && !commitEdit(event)) return;
            setRange(event.shiftKey && range ? range.anchor : at, at);
            follow_((cell) => setRange(range?.anchor ?? at, cell));
        },
        gridCopy(event) {
            if (editing || !cellNav() || (event.target as Element).closest('input, textarea, select, [contenteditable]')) return;
            const box = range?.box ?? (cellAt ? { rows: [cellAt.index], keys: [cellAt.key] } : null);
            if (!box || !event.clipboardData) return;
            event.preventDefault();
            event.clipboardData.setData('text/plain', toClipboard(boxValues(box).map((line) => line.map((value) => editorText(value, locale().code)))));
        },
        gridPaste(event) {
            if (editing || !cellNav() || current.clipboard === false || (event.target as Element).closest('input, textarea, select, [contenteditable]')) return;
            const text = event.clipboardData?.getData('text/plain');
            const start = range?.box ?? (cellAt ? { rows: [cellAt.index], keys: [cellAt.key] } : null);
            if (!text || !start) return;
            event.preventDefault();
            const table = parseClipboard(text);
            const rows = walkable();
            const keys = columnsNow().map((column) => column.key);
            const r0 = rows.indexOf(start.rows[0]!);
            const c0 = keys.indexOf(start.keys[0]!);
            // One value over a block fills the block, as a spreadsheet does; otherwise the text lands from the block's corner.
            const one = table.length === 1 && table[0]!.length === 1;
            const height = one ? start.rows.length : table.length;
            const width = one ? start.keys.length : Math.max(...table.map((line) => line.length));
            const cells: { index: number; key: string; text: string }[] = [];
            for (let r = 0; r < height; r++)
                for (let c = 0; c < width; c++) {
                    const index = rows[r0 + r];
                    const key = keys[c0 + c];
                    const value = one ? table[0]![0] : table[r]?.[c];
                    if (index !== undefined && key !== undefined && value !== undefined) cells.push({ index, key, text: value });
                }
            writeCells(cells, 'paste', event);
            const last = cells.at(-1);
            if (last && !one && (table.length > 1 || width > 1)) setRange({ index: rows[r0]!, key: keys[c0]! }, last);
        },
        gridKeydown: (event) => keydown(event),
        gridClick(event) {
            const at = cellOf(event.target);
            if (!at) return;
            const inEditor = !!(event.target as Element).closest('[data-editing]');
            // A press on another cell keeps what was typed first, or stays if it is refused.
            if (editing && !inEditor && !(editing.row && editing.index === at.index) && !commitEdit(event)) return;
            if (!cellNav() || inEditor) return;
            const moved = !cellAt || cellAt.index !== at.index || cellAt.key !== at.key;
            cellAt = at;
            const column = columnByKey(at.key);
            const row = rowsNow().page[at.index];
            if (current.editOnClick && column && row !== undefined && isEditable(column.column, row) && !(event.target as Element).closest('button, input, select, textarea, a')) startEdit(at.index, at.key, event);
            else if (moved) render();
        },
        gridDblclick(event) {
            const at = cellOf(event.target);
            if (!at || editing || (event.target as Element).closest('button, input, select, textarea, a')) return;
            startEdit(at.index, at.key, event);
        },
        editInput(key, value, redraw) {
            if (!editing) return;
            editing.values[key] = value;
            if (redraw) render();
        },
        commitEdit: (event) => void commitEdit(event),
        cancelEdit: (event) => cancelEdit(event),
        editRow(index, event) {
            const first = columnsNow().find((column) => isEditable(column.column, rowsNow().page[index]!));
            if (first) startEdit(index, first.key, event, undefined, true);
        },
        scrolled(event) {
            const box = event.currentTarget as HTMLElement;
            scrollTop = box.scrollTop;
            scrollLeft = box.scrollLeft;
            if (current.virtualScroll || current.virtualColumns) scheduleScroll();
            else markUnder();
            if (!current.group || echo) return;
            tableBus.publish(current.group, { kind: 'scroll', source: id, left: box.scrollLeft });
        }
    };

    /**
     * The column list hangs from its button in an overlay, so it is not cut off
     * by the table it covers, and it closes the way any panel does — which is
     * `@vitral/controls`' business, not the table's.
     */
    const chooser = createOverlay({
        anchor: () => chooserEl,
        render: () => chooserView(drawn!),
        placement: 'bottom-end',
        target: () => current.overlayTarget,
        zIndex: current.zIndex,
        onClose: () => {
            chooserOpen = false;
            render();
        }
    });

    /**
     * A column's filter panel hangs from its header's button, as the column
     * list does: conditions on the column's values, or a list of them to
     * tick, applied as they change.
     */
    const filterOverlay = createOverlay({
        anchor: () => (draft && !draft.inline ? (element.querySelector(`[data-filter-button="${cssEscape(draft.key)}"]`) as HTMLElement | null) : null),
        render: () => (drawn ? filterPanelView(drawn) : null),
        placement: 'bottom-start',
        target: () => current.overlayTarget,
        zIndex: current.zIndex,
        onOpen: (panel) => (panel.querySelector('[data-filter-value="0"], [data-filter-search]') as HTMLElement | null)?.focus(),
        onClose: () => {
            draft = null;
            menuKey = null;
            render();
        }
    });

    // What each button that shows only an icon is, the way every other Vitral control says it —
    // rather than the browser's own `title`, which waits a second, wears the system's colours and never shows for a keyboard.
    const tooltips = createTooltips(() => ({ placement: 'bottom', unstyled: current.unstyled, nonce: current.nonce, cssLayer: current.cssLayer, zIndex: current.zIndex }));
    const menuSettings = () => ({ locale: locale(), unstyled: current.unstyled, overlayTarget: current.overlayTarget, zIndex: current.zIndex, nonce: current.nonce, cssLayer: current.cssLayer });

    // A header's menu, and a cell's: the kit's menu, which takes the keyboard and gives it back.
    const columnMenu = createMenu({
        placement: 'bottom-end',
        onClose: () => {
            if (draft) return;
            menuKey = null;
            render();
        }
    });
    const cellMenu = createMenu({ placement: 'bottom-start' });

    // A header's description, in a popover by its info button: opened by a press, a tap or the keyboard.
    let infoKey: string | null = null;
    let infoAnchor: HTMLElement | null = null;
    const infoOverlay = createOverlay({
        anchor: () => (infoKey ? ((element.querySelector(`[data-info-button="${cssEscape(infoKey)}"]`) as HTMLElement | null) ?? infoAnchor) : null),
        render: () => {
            const column = infoKey ? columnsNow().find((entry) => entry.key === infoKey) : undefined;
            return drawn && column ? columnInfoView(drawn, column) : null;
        },
        placement: 'bottom-start',
        target: () => current.overlayTarget,
        zIndex: current.zIndex,
        onClose: () => {
            infoKey = null;
            infoAnchor = null;
            render();
        }
    });

    /** A side panel opened or shut, from its tab, the toolbar or the host; the panel opened takes the keyboard. */
    function showPanel(panel: SidePanel | null) {
        const next = panel && sidePanels().includes(panel) ? panel : null;
        if (next === sidePanel) return;
        const prev = sidePanel;
        sidePanel = next;
        if (next) lastSidePanel = next;
        if (draft?.inline) draft = null;
        if (next && stacked && !current.unstyled) drawerStyles();
        sideTrap?.deactivate();
        sideTrap = null;
        render();
        emit('side-panel-change', { panel: sidePanel });
        const drawer = sidePanel && stacked ? (element.querySelector('[data-side-drawer]') as HTMLElement | null) : null;
        if (drawer) {
            sideTrap = createFocusTrap(drawer, { initialFocus: '[data-side-search], [data-side-filter]' });
            sideTrap.activate();
        } else if (sidePanel) (element.querySelector('[data-side-search], [data-side-filter]') as HTMLElement | null)?.focus();
        // Shut, the focus goes back to the tab that opened it.
        if (!sidePanel && prev) (element.querySelector(`[data-side-tab="${prev}"]`) as HTMLElement | null)?.focus();
    }

    /** How close the rows sit, as the reader picked it; kept until the host hands another. */
    function setSize(size: 'small' | 'large' | undefined) {
        own = { ...own, size };
        current = { ...current, size };
        keepState();
        render();
        emit('size-change', { size });
    }

    /** A table or cards, as the reader picked it; kept until the host hands another. */
    function setLayout(layout: 'table' | 'cards') {
        own = { ...own, layout };
        current = { ...current, layout };
        stacked = isStacked();
        // A panel beside the rows would be a drawer over the cards: shut rather than turned into one.
        if (stacked && sidePanel) showPanel(null);
        keepState();
        render();
        emit('layout-change', { layout });
    }

    /** Whether a column says where it goes on a card: then cards read as more than a list of labelled lines. */
    function hasCardRoles() {
        const walk = (list: DataGridColumn<T>[] | undefined): boolean => (list ?? []).some((column) => !!column.stackRole || walk(column.columns));
        return walk(current.columns);
    }

    /** The toolbar's buttons, as asked for: `true` is the ones that apply. */
    function toolbarItems(): DataGridToolbarItem[] {
        const asked = current.toolbar;
        if (!asked) return [];
        const items: DataGridToolbarItem[] = asked === true ? ['dictionary', 'export', 'pivot', 'density', 'layout', 'columns'] : asked;
        return items.filter((item) => {
            // Only when a column has a place on a card (without one, a card is a list of labelled lines), and where the table is a choice: a narrow grid has its cards and nothing else.
            if (item === 'layout') return hasCardRoles() && !narrow;
            if (item === 'dictionary') return !!current.dictionaryDrawer || sidePanels().includes('dictionary');
            if (item === 'pivot') return sidePanels().includes('pivot');
            if (item === 'columns') return sidePanels().includes('columns') || !!current.columnToggle || !!current.columnsDrawer;
            return true;
        });
    }

    function toolbarView(): ToolbarView[] | undefined {
        const items = toolbarItems();
        if (!items.length) return undefined;
        const words = locale().datagrid;
        return items.map((item): ToolbarView => {
            if (typeof item === 'object') return { key: item.key, label: item.label, icon: item.icon, showLabel: !item.icon || !!item.showLabel };
            if (item === 'dictionary') return { key: item, label: words.dictionaryPanel, icon: 'bookOpen', showLabel: true, pressed: current.dictionaryDrawer ? dictionaryOpen : sidePanel === 'dictionary' };
            if (item === 'columns')
                return {
                    key: item,
                    label: words.columnsPanel,
                    icon: 'columns',
                    showLabel: false,
                    pressed: current.columnsDrawer ? !!drawerDraft : sidePanels().includes('columns') ? sidePanel === 'columns' : chooserOpen
                };
            if (item === 'export') return { key: item, label: words.download, icon: 'download', showLabel: false, popup: 'menu' };
            if (item === 'pivot') return { key: item, label: words.pivotMode, icon: 'table', showLabel: false, pressed: !!own.pivot && own.pivot.enabled !== false };
            // Says what a press does: the other way of drawing the rows.
            if (item === 'layout')
                return current.layout === 'cards'
                    ? { key: item, label: words.layoutTable, icon: 'layoutList', showLabel: false }
                    : { key: item, label: words.layoutCards, icon: 'layoutGrid', showLabel: false };
            return { key: item, label: words.density, icon: 'rows', showLabel: false, popup: 'menu' };
        });
    }

    function closeMenus() {
        filterOverlay.close('request');
        columnMenu.close();
        cellMenu.close();
    }

    /** The rows a filter's values come from: every row handed in, before any filter. */
    const sourceRows = (): T[] => (current.value ?? []) as T[];

    function openFilter(column: ResolvedColumn<T>, anchor: HTMLElement | null, inline = false) {
        closeMenus();
        const rows = sourceRows();
        const kind = filterKind(column.column, rows, column.filterField);
        const modes = matchModesFor(column.column, kind);
        const existing = models.filters[column.filterField];
        const options = kind === 'set' ? distinctValues(column.column, rows, column.filterField, locale().code) : [];
        const ticked = existing && !('constraints' in existing) && Array.isArray(existing.value) ? (existing.value as unknown[]) : null;
        const panel = panelFilter(existing, modes);
        draft = {
            key: column.key,
            inline,
            kind,
            modes,
            operator: panel.operator,
            matchModes: [panel.constraints[0].matchMode ?? modes[0]!, panel.constraints[1].matchMode ?? modes[0]!],
            texts: [filterBoxText(panel.constraints[0].value, locale().code), filterBoxText(panel.constraints[1].value, locale().code)],
            search: '',
            options,
            labels: options.map((value) => optionLabel(column.column, value) ?? valueLabel(value)),
            checked: new Set(options.flatMap((value, at) => (!ticked || ticked.some((item) => same(item, value)) ? [at] : []))),
            shown: []
        };
        menuKey = inline ? null : column.key;
        render();
        if (!inline && anchor?.isConnected) filterOverlay.open();
    }

    /** A value as a list filter shows it: a blank as the word for one, a number or a date as the reader writes them. */
    function valueLabel(value: unknown): string {
        if (value === null || value === undefined || value === '') return locale().datagrid.blank;
        if (value instanceof Date) return value.toLocaleDateString(locale().code);
        if (typeof value === 'number') return value.toLocaleString(locale().code);
        return String(value);
    }

    /** The values a list filter's search lets through, by their place among its values. */
    function matching(state: FilterDraft): number[] {
        const search = normalizeText(state.search.trim(), locale().code);
        return state.options.flatMap((_, at) => (!search || normalizeText(state.labels[at]!, locale().code).includes(search) ? [at] : []));
    }

    /** The panel's state as the filter the grid keeps: every value ticked, or no condition with a value, is no filter. */
    function applyDraft() {
        if (!draft) return;
        const column = columnByKey(draft.key);
        if (!column) return;
        if (draft.kind === 'set') {
            const all = draft.checked.size === draft.options.length;
            writeFilter(column.filterField, all ? undefined : { value: draft.options.filter((_, at) => draft!.checked.has(at)), matchMode: 'anyOf' });
        } else {
            const constraints = draft.texts.map((text, at) => ({ matchMode: draft!.matchModes[at], value: readFilterValue(text, draft!.kind, locale(), draft!.matchModes[at]) })) as [FilterConstraint, FilterConstraint];
            const empty = constraints.every((constraint) => constraint.value === null);
            writeFilter(column.filterField, empty ? undefined : fromPanel({ operator: draft.operator, constraints }));
        }
        render();
    }

    /** Sets one column's filter, or takes it away, and applies the filters as one the reader typed. */
    function writeFilter(field: string, entry: FilterMeta[string] | undefined) {
        const filters = { ...models.filters };
        if (entry) filters[field] = entry;
        else delete filters[field];
        models = { ...models, filters };
        current.on?.change?.({ ...models });
        applyFilters(filters);
    }

    /** The control choosing how a condition compares: the kit's select, as the page size is. */
    function modeControl(at: 0 | 1, state: FilterDraft, header: string): Content {
        const host = (modeHosts[at] ??= document.createElement('span'));
        const settings = {
            options: state.modes.map((mode) => ({ label: locale().datagrid.matchModes[mode] ?? mode, value: mode })),
            optionValue: 'value',
            value: state.matchModes[at],
            size: 'small' as const,
            ariaLabel: `${header}: ${locale().datagrid.condition} ${at + 1}`,
            locale: locale(),
            unstyled: current.unstyled,
            overlayTarget: current.overlayTarget,
            zIndex: current.zIndex,
            nonce: current.nonce,
            cssLayer: current.cssLayer,
            pt: { root: { class: 'vt-datagrid-filter-mode' } }
        };
        const select = modeSelects[at];
        if (select) select.update(settings);
        else
            modeSelects[at] = createSelect(host, {
                ...settings,
                onChange: (value) => {
                    if (!draft) return;
                    const mode = String(value);
                    // From a span to one value, the start is kept; from one value to a span, it is the start.
                    if (isSpanMode(draft.matchModes[at]) && !isSpanMode(mode)) draft.texts[at] = spanTexts(draft.texts[at])[0];
                    draft.matchModes[at] = mode;
                    applyDraft();
                }
            });
        return host;
    }

    /** A date condition's value: the kit's date field, as the Vue DatePicker looks, rather than the browser's. */
    function dateControl(at: 0 | 1, state: FilterDraft, header: string): Content {
        if (isSpanMode(state.matchModes[at])) return rangeControl(at, state, header);
        const host = (dateHosts[at] ??= document.createElement('span'));
        const settings = {
            value: isoDate(state.texts[at]),
            size: 'small' as const,
            fluid: true,
            ariaLabel: `${header}: ${locale().datagrid.filterValue} ${at + 1}`,
            locale: locale(),
            unstyled: current.unstyled,
            overlayTarget: current.overlayTarget,
            zIndex: current.zIndex,
            nonce: current.nonce,
            cssLayer: current.cssLayer,
            inputAttrs: { 'data-filter-value': String(at) },
            pt: { root: { class: 'vt-datagrid-filter-date' } }
        };
        const picker = datePickers[at];
        if (picker) picker.update(settings);
        else datePickers[at] = createDatePicker(host, { ...settings, onChange: (date) => actions.filterText(at, date ? isoText(date) : '') });
        return host;
    }

    /** A between condition's value: the kit's range field, one month in the panel's room, as the Vue DateRange looks. */
    function rangeControl(at: 0 | 1, state: FilterDraft, header: string): Content {
        const host = (rangeHosts[at] ??= document.createElement('span'));
        const [start, end] = spanTexts(state.texts[at]);
        const settings = {
            value: { start: isoDate(start), end: isoDate(end) },
            months: 1,
            size: 'small' as const,
            fluid: true,
            ariaLabel: `${header}: ${locale().datagrid.filterValue} ${at + 1}`,
            locale: locale(),
            unstyled: current.unstyled,
            overlayTarget: current.overlayTarget,
            zIndex: current.zIndex,
            nonce: current.nonce,
            cssLayer: current.cssLayer,
            inputAttrs: { 'data-filter-value': String(at) },
            pt: { root: { class: 'vt-datagrid-filter-date' } }
        };
        const picker = rangePickers[at];
        if (picker) picker.update(settings);
        else
            rangePickers[at] = createDateRange(host, {
                ...settings,
                onChange: (range) => actions.filterText(at, spanText(range.start ? isoText(range.start) : '', range.end ? isoText(range.end) : ''))
            });
        return host;
    }

    function panelView(state: FilterDraft): FilterPanelView | undefined {
        const column = columnByKey(state.key);
        if (!column) return undefined;
        const found = state.kind === 'set' ? matching(state) : [];
        state.shown = found.slice(0, LIST_LIMIT);
        const ticked = found.filter((at) => state.checked.has(at)).length;
        return {
            key: state.key,
            header: column.header,
            kind: state.kind,
            operator: state.operator,
            texts: state.texts,
            modes: state.kind === 'set' ? [null, null] : [modeControl(0, state, column.header), modeControl(1, state, column.header)],
            dates: state.kind === 'date' ? [dateControl(0, state, column.header), dateControl(1, state, column.header)] : undefined,
            values: state.shown.map((at) => ({
                label: state.labels[at]!,
                checked: state.checked.has(at),
                content: column.column.filterOptionContent?.({ value: state.options[at], label: state.labels[at]!, column: column.column }) ?? undefined
            })),
            more: found.length - state.shown.length,
            search: state.search,
            all: ticked === 0 ? 'none' : ticked === found.length ? 'all' : 'some'
        };
    }

    /** Sorts by one column, one way, or takes its sort away: what the column's menu does. */
    function setSort(column: ResolvedColumn<T>, order: 1 | -1 | null, event?: Event) {
        const multiple = current.sortMode === 'multiple';
        const sorts = sortsOf(current, models);
        const kept = multiple ? sorts.filter((sort) => sort.field !== column.sortField) : [];
        const at = multiple ? sorts.findIndex((sort) => sort.field === column.sortField) : 0;
        const next = order ? [...kept.slice(0, at < 0 ? kept.length : at), { field: column.sortField, order }, ...kept.slice(at < 0 ? kept.length : at)] : kept;
        const models_: Partial<DataGridModels> = multiple ? { multiSortMeta: next } : { sortField: next[0]?.field ?? null, sortOrder: next[0]?.order ?? null, multiSortMeta: next };
        if (current.paginator) models_.first = 0;
        change(models_);
        emit('sort', { originalEvent: event as MouseEvent, sortField: next[0]?.field ?? null, sortOrder: next[0]?.order ?? null, multiSortMeta: next });
        requestRows();
    }

    /**
     * What a column's menu offers: sort it, filter it, pin it, how its values are worked out, fit it to what it
     * holds, move it, hide it, pick the columns, or put every column back as it was.
     */
    function columnItems(column: ResolvedColumn<T>): GridMenuItem[] {
        const words = locale().datagrid;
        const sorted = sortsOf(current, models).find((sort) => sort.field === column.sortField);
        const side = column.sticky?.side ?? null;
        const event = () => new Event('menu');
        const layout = tableLayout(current, withShared());
        const shown = columnsNow().filter((entry) => !fixedColumn(entry.column));
        const at = shown.findIndex((entry) => entry.key === column.key);
        const how = typeof column.column.aggregate === 'string' ? column.column.aggregate : null;
        const hows: (DataGridAggregate | null)[] = [null, 'sum', 'min', 'max', 'avg', 'count', 'first', 'last'];
        const canPick = current.columnsDrawer || sidePanels().includes('columns') || !!current.columnToggle;
        return [
            ...(column.column.sortable
                ? [
                      { label: words.sortAscending, icon: 'arrowUp', disabled: sorted?.order === 1, onSelect: () => setSort(column, 1) },
                      { label: words.sortDescending, icon: 'arrowDown', disabled: sorted?.order === -1, onSelect: () => setSort(column, -1) },
                      ...(sorted ? [{ label: words.clearSort, icon: 'close', onSelect: () => setSort(column, null) }] : []),
                      { separator: true }
                  ]
                : []),
            ...(filtersByMenu(current, column) ? [{ label: formatMessage(locale().aria.filterColumn, { column: column.header }), icon: 'filter', onSelect: () => openFilter(column, element.querySelector(`[data-filter-button="${cssEscape(column.key)}"]`)) }, { separator: true }] : []),
            {
                label: words.pinColumn,
                icon: 'pin',
                items: [
                    { label: words.pinStart, checked: side === 'left', onSelect: () => actions.pin(column, 'left', event()) },
                    { label: words.pinEnd, checked: side === 'right', onSelect: () => actions.pin(column, 'right', event()) },
                    { label: words.noPin, checked: !side, onSelect: () => actions.pin(column, null, event()) }
                ]
            },
            // Numbers can be worked out over the rows: summed under each group and in the totals row.
            ...(typeof column.field === 'string' && numeric(column.field) && !pivotOn()
                ? [
                      {
                          label: words.valueAggregation,
                          icon: 'sigma',
                          items: hows.map((each) => ({
                              label: each ? words.aggregates[each as 'sum'] : words.drawerNone,
                              checked: how === each,
                              onSelect: () => setAggregates({ ...(own.aggregates ?? {}), [column.key]: each ?? undefined } as Record<string, DataGridAggregate>)
                          }))
                      }
                  ]
                : []),
            { separator: true },
            { label: words.fitColumn, onSelect: () => fitColumns([column.key]) },
            { label: words.fitAllColumns, onSelect: () => fitColumns(shown.map((entry) => entry.key)) },
            { separator: true },
            ...(fixedColumn(column.column)
                ? []
                : [
                      { label: words.moveLeft, icon: 'arrowLeft', disabled: at <= 0, onSelect: () => move(column.key, shown[at - 1]!.key, event()) },
                      { label: words.moveRight, icon: 'arrowRight', disabled: at < 0 || at >= shown.length - 1, onSelect: () => move(column.key, shown[at + 2]?.key ?? null, event()) },
                      { separator: true }
                  ]),
            ...(column.column.toggleable !== false && !fixedColumn(column.column) ? [{ label: words.hideColumn, icon: 'eyeOff', disabled: shown.length <= 1, onSelect: () => actions.setVisible(column.key, false, event()) }] : []),
            ...(canPick ? [{ label: words.pickColumns, icon: 'columns', onSelect: () => actions.toolbar('columns', new MouseEvent('menu')) }] : []),
            {
                label: words.resetColumns,
                icon: 'refresh',
                disabled: !Object.values(layout).some((value) => (Array.isArray(value) ? value.length : value && Object.keys(value).length)),
                onSelect: () => writeLayout({})
            }
        ];
    }

    /**
     * Widens or narrows columns to what they hold: the header and the rows drawn, each laid out on one line
     * in a box of its own beside the table, so the table's own widths do not hold them in.
     */
    function fitColumns(keys: string[]) {
        const table = element.querySelector('[data-grid-table]');
        if (!table) return;
        const box = document.createElement('div');
        box.setAttribute('aria-hidden', 'true');
        box.style.cssText = 'position:absolute;visibility:hidden;inset-inline-start:-99999px;top:0;width:max-content;contain:layout';
        table.appendChild(box);
        const widths: Record<string, number> = {};
        for (const key of keys) {
            let widest = 0;
            for (const cell of Array.from(element.querySelectorAll(`[data-section] [data-column="${cssEscape(key)}"], [data-section] [data-col="${cssEscape(key)}"]`))) {
                const copy = cell.cloneNode(true) as HTMLElement;
                copy.removeAttribute('id');
                copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'));
                copy.style.cssText += ';display:flex;width:max-content;white-space:nowrap;position:static';
                box.appendChild(copy);
                widest = Math.max(widest, Math.ceil(copy.getBoundingClientRect().width));
                copy.remove();
            }
            const column = columnByKey(key);
            if (widest > 0) widths[key] = Math.max(widest + 2, column?.column.minWidth ?? MIN_COLUMN_WIDTH);
        }
        box.remove();
        if (!Object.keys(widths).length) return;
        const now = tableLayout(current, withShared());
        const next = { ...now, widths: { ...measured(), ...now.widths, ...widths } };
        writeLayout(next);
        for (const key of Object.keys(widths)) emit('column-resize', { originalEvent: new Event('fit'), key, width: widths[key]!, layout: next });
    }

    /** The items as the menu takes them: what the host's function made of them, with no separator at either end or two together. */
    function menuItems(items: GridMenuItem[], customise: (items: GridMenuItem[]) => GridMenuItem[]): MenuItem[] {
        const out: MenuItem[] = [];
        for (const item of customise(items)) {
            if (item.separator && (!out.length || out.at(-1)!.separator)) continue;
            out.push({ ...item } as MenuItem);
        }
        while (out.at(-1)?.separator) out.pop();
        return out;
    }

    /** What a cell's menu offers: copy the cell, copy its row, export the rows. */
    function openCellMenu(at: { index: number; key: string }, cell: HTMLElement) {
        closeMenus();
        const row = rowsNow().page[at.index];
        const column = columnByKey(at.key);
        if (row === undefined || !column) return;
        const words = locale().datagrid;
        const tr = cell.closest('[role="row"]')!;
        const text = (td: Element) => (td as HTMLElement).innerText?.trim() ?? td.textContent?.trim() ?? '';
        const items: GridMenuItem[] = [
            // Over a marked block, Copy takes the block, as Ctrl+C does.
            range && boxSize(range.box) > 1 && range.box.rows.includes(at.index) && range.box.keys.includes(at.key)
                ? { label: words.copy, icon: 'copy', onSelect: () => copyText(toClipboard(boxValues(range!.box).map((line) => line.map((value) => editorText(value, locale().code))))) }
                : { label: words.copy, icon: 'copy', onSelect: () => copyText(text(cell)) },
            { label: words.copyRow, icon: 'copy', onSelect: () => copyText(Array.from(tr.querySelectorAll('[data-col]'), text).join('\t')) },
            { separator: true },
            { label: words.exportCsv, icon: 'download', onSelect: () => handle.exportCSV() },
            { label: words.exportExcel, icon: 'download', onSelect: () => handle.exportExcel() }
        ];
        const value = cellValue(column.column, row);
        cellMenu.update({
            ...menuSettings(),
            ariaLabel: column.header,
            items: menuItems(items, (base) => (typeof current.contextMenu === 'function' ? current.contextMenu({ row, index: rowsNow().offset + at.index, column: column.column, key: at.key, value, items: base }) : base))
        });
        cellMenu.open(cell);
    }

    function copyText(text: string) {
        void navigator.clipboard?.writeText(text).catch(() => {});
    }

    /**
     * A row put before or after another: the rows handed in, in their new
     * order, for the host to keep. The grid does not reorder what it does not
     * own; the handle keeps the keyboard once the rows come back.
     */
    function moveRow(from: number, over: number, after: boolean, event: Event) {
        const page = rowsNow().page;
        const row = page[from];
        const target = page[over];
        if (row === undefined || target === undefined || row === target) return render();
        const value = [...((current.value ?? []) as T[])];
        const dragIndex = value.indexOf(row);
        if (dragIndex < 0) return render();
        value.splice(dragIndex, 1);
        const dropIndex = value.indexOf(target) + (after ? 1 : 0);
        value.splice(dropIndex, 0, row);
        movedRow = event instanceof KeyboardEvent ? row : null;
        announcement = formatMessage(locale().datagrid.moved, { position: dropIndex + 1, count: value.length });
        emit('row-reorder', { originalEvent: event, row, dragIndex, dropIndex, value });
        render();
    }

    // ---- a block of cells ---------------------------------------------------------------

    const boxSize = (box: RangeBox) => box.rows.length * box.keys.length;

    /** Marks the block from one cell to another, or lets it go, and says what it holds. */
    function setRange(anchor: CellRef | null, focus?: CellRef) {
        const box = anchor && focus ? rangeBox(anchor, focus, walkable(), columnsNow().map((column) => column.key)) : null;
        const next = box ? { anchor: anchor!, focus: focus!, box } : null;
        const same = (a: typeof range, b: typeof range) => a === b || (!!a && !!b && a.box.rows.join() === b.box.rows.join() && a.box.keys.join() === b.box.keys.join());
        if (same(range, next)) return;
        range = next;
        emit('range-change', { range: range ? { rows: range.box.rows.map((index) => rowsNow().offset + index), keys: [...range.box.keys] } : null, values: range ? boxValues(range.box) : [] });
        render();
    }

    /** The values in a block, a list a row. */
    function boxValues(box: RangeBox): unknown[][] {
        const page = rowsNow().page;
        return box.rows.map((index) =>
            box.keys.map((key) => {
                const column = columnByKey(key);
                const row = page[index];
                if (!column || row === undefined) return undefined;
                return column.column.exportValue ? column.column.exportValue(row) : cellValue(column.column, row);
            })
        );
    }

    /**
     * Follows the pointer over the cells while a button is held: each cell it
     * reaches is handed on. The listeners go when the button comes up.
     */
    function follow_(over: (cell: CellRef) => void, done?: () => void) {
        stopPointer?.();
        const move = (event: PointerEvent) => {
            const hit = document.elementFromPoint?.(event.clientX, event.clientY) ?? (event.target as Element);
            const cell = cellOf(hit);
            if (cell) over(cell);
        };
        const up = () => {
            stopPointer?.();
            done?.();
        };
        document.addEventListener('pointermove', move);
        document.addEventListener('pointerup', up);
        element.classList.add('vt-datagrid-selecting');
        stopPointer = () => {
            document.removeEventListener('pointermove', move);
            document.removeEventListener('pointerup', up);
            element.classList.remove('vt-datagrid-selecting');
            stopPointer = null;
        };
    }

    /**
     * The fill handle at the block's corner, dragged down or across: the cells
     * it passes over take the block's values carried on — numbers that step go
     * on stepping, anything else repeats.
     */
    function startFill(event: PointerEvent) {
        if (!range) return;
        event.preventDefault();
        event.stopPropagation();
        const from = range.box;
        const rows = walkable();
        const keys = columnsNow().map((column) => column.key);
        const bottom = rows.indexOf(from.rows.at(-1)!);
        const right = keys.indexOf(from.keys.at(-1)!);
        follow_(
            (cell) => {
                const r = rows.indexOf(cell.index);
                const c = keys.indexOf(cell.key);
                // The block grown to take in the cell under the pointer: down, across, or both at once.
                const next =
                    r > bottom || c > right
                        ? { rows: r > bottom ? [...from.rows, ...rows.slice(bottom + 1, r + 1)] : from.rows, keys: c > right ? [...from.keys, ...keys.slice(right + 1, c + 1)] : from.keys }
                        : null;
                if (JSON.stringify(next) === JSON.stringify(fillTo)) return;
                fillTo = next;
                render();
            },
            () => {
                const target = fillTo;
                fillTo = null;
                if (!target) return render();
                // Each column carried down its new rows, then every row — the new ones too — across its new columns.
                const lines = boxValues(from);
                const extraRows = target.rows.slice(from.rows.length);
                const extraKeys = target.keys.slice(from.keys.length);
                const cells: { index: number; key: string; value: unknown }[] = [];
                from.keys.forEach((key, c) => {
                    const run = fillSeries(lines.slice(0, from.rows.length).map((line) => line[c]), extraRows.length);
                    extraRows.forEach((index, r) => {
                        cells.push({ index, key, value: run[r] });
                        (lines[from.rows.length + r] ??= [])[c] = run[r];
                    });
                });
                target.rows.forEach((index, r) => {
                    const run = fillSeries(lines[r]!, extraKeys.length);
                    extraKeys.forEach((key, c) => cells.push({ index, key, value: run[c] }));
                });
                writeCells(cells, 'fill', event);
                setRange(range!.anchor, { index: target.rows.at(-1)!, key: target.keys.at(-1)! });
            }
        );
    }

    /**
     * Writes many cells as one step — a paste, a fill, a block emptied: text
     * read as the kind of value each cell held, checked by its column, and a
     * cell that cannot be edited or refuses its value left as it was.
     */
    function writeCells(cells: ({ index: number; key: string } & ({ text: string } | { value: unknown }))[], source: 'paste' | 'fill' | 'clear', event: Event) {
        const page = rowsNow().page;
        const records: EditRecord<T>[] = [];
        let refused = 0;
        for (const cell of cells) {
            const row = page[cell.index];
            const column = columnByKey(cell.key);
            if (row === undefined || !column || !isEditable(column.column, row)) continue;
            const before = cellValue(column.column, row);
            let value: unknown;
            if ('text' in cell) {
                const parsed = editorKind(before) === 'checkbox' ? { value: cell.text === '' ? null : /^(true|1|yes|x)$/i.test(cell.text.trim()) } : parseEdit(cell.text, before, column.column, row, locale());
                if ('error' in parsed) {
                    refused++;
                    continue;
                }
                value = parsed.value;
            } else value = cell.value;
            if (validateEdit(value, column.column, row)) {
                refused++;
                continue;
            }
            if (same(before, value)) continue;
            writeCell(column.column, row, value);
            records.push({ row, key: cell.key, column: column.column, value: before, newValue: value });
        }
        if (!records.length && !refused) return;
        if (current.undoRedo !== false) history.push(records);
        const changes = records.map((record) => ({ originalEvent: event, row: record.row, index: rowsNow().offset + page.indexOf(record.row), key: record.key, field: record.column.field, value: record.value, newValue: record.newValue }));
        const words = locale().datagrid;
        announcement = formatMessage(refused ? words.cellsChangedRefused : words.cellsChanged, { count: records.length, refused }, locale().code);
        forget();
        emit('cells-change', { originalEvent: event, source, changes });
        render();
    }

    /**
     * A cell whose value changed since it was last drawn flashes: up or down
     * for a number, so a reader watching live values sees which moved and how.
     */
    function flashChanges() {
        const option = current.flashCells;
        if (!option) {
            if (seen.size) seen.clear();
            return;
        }
        const rows = rowsNow();
        const columns = columnsNow();
        const now = Date.now();
        for (const tr of element.querySelectorAll<HTMLElement>('[data-section="body"] > [role="row"][data-index]')) {
            const index = Number(tr.dataset.index);
            const row = rows.page[index];
            if (row === undefined) continue;
            const id = rowKey(current, row, index, rows.offset);
            for (const column of columns) {
                if (!column.field) continue;
                const value = cellValue(column.column, row);
                const key = `${id}\u0001${column.key}`;
                const had = seen.has(key);
                const before = seen.get(key);
                seen.set(key, value instanceof Date ? value.getTime() : value);
                const after = seen.get(key);
                if (!had || Object.is(before, after)) continue;
                const td = tr.querySelector<HTMLElement>(`[data-col="${cssEscape(column.key)}"]`);
                if (!td) continue;
                const way = typeof before === 'number' && typeof after === 'number' ? (after > before ? 'up' : 'down') : 'change';
                // The attribute again, after a reflow, starts the animation over.
                td.removeAttribute('data-flash');
                void td.offsetWidth;
                td.setAttribute('data-flash', way);
                td.style.setProperty('--vt-datagrid-flash-duration', `${typeof option === 'number' ? option : 1000}ms`);
            }
        }
        // Keys of rows long gone are dropped now and then, so the map does not grow without end.
        if (seen.size > 20_000 && now - flashed > 10_000) {
            flashed = now;
            seen.clear();
        }
    }

    function setChooser(open: boolean) {
        if (open === chooserOpen) return;
        chooserOpen = open;
        render();
    }

    /**
     * The page size, where the host has not handed one in: the kit's select,
     * so a page with no framework gets the control a framework would draw
     * rather than the browser's own.
     */
    function pageSizeControl(context: RowsPerPageContext): Content {
        const options = context.options.map((rows) => ({ label: String(rows), value: rows }));
        if (!pageSizeHost) pageSizeHost = document.createElement('span');
        const settings = {
            options,
            optionValue: 'value',
            value: context.rows,
            size: 'small' as const,
            ariaLabel: locale().rowsPerPage,
            locale: locale(),
            unstyled: current.unstyled,
            overlayTarget: current.overlayTarget,
            zIndex: current.zIndex,
            nonce: current.nonce,
            cssLayer: current.cssLayer,
            // The paginator lays this place out; the control keeps its own look.
            pt: { root: { class: 'vt-paginator-rows-per-page' } }
        };
        if (pageSize) pageSize.update(settings);
        else pageSize = createSelect(pageSizeHost, { ...settings, onChange: (value) => actions.pageSize(Number(value)) });
        return pageSizeHost;
    }

    // ---- the column layout ----------------------------------------------------------

    function writeLayout(next: ColumnLayout) {
        change({ columnLayout: next });
        if (current.group) {
            tableBus.lastLayout.set(current.group, next);
            tableBus.publish(current.group, { kind: 'layout', source: id, layout: next });
        }
    }

    function move(key: string, before: string | null, event: Event) {
        const declared = declaredColumns(current);
        const keys = declared.map((entry) => entry.key);
        const fixed = new Set(declared.filter((entry) => fixedColumn(entry.column)).map((entry) => entry.key));
        if (fixed.has(key)) return;
        const layout = tableLayout(current, withShared());
        const moved = moveColumn(layout, keys, key, before);
        if (!moved.order) return;
        // The machinery columns go back to the places they held, and the others fill around them.
        const was = orderColumns(keys, { ...layout, hidden: [] });
        const free = moved.order.filter((k) => !fixed.has(k));
        const order = was.map((k) => (fixed.has(k) ? k : free.shift()!));
        if (order.every((k, index) => k === was[index])) return;
        const next = { ...moved, order };
        writeLayout(next);
        emit('column-reorder', { originalEvent: event, key, order: next.order, layout: next });
    }

    /**
     * `base` is the layout the drag began on, when there is one: the delta is
     * then the whole distance from there. The keyboard steps from the layout
     * as it stands.
     */
    function applyResize(column: ResolvedColumn<T>, delta: number, next: string | undefined, start: Record<string, number>, event: Event, base?: ColumnLayout) {
        if (!delta && !base) return;
        const layout = resizeColumn(base ?? tableLayout(current, withShared()), column.key, delta, {
            min: column.column.minWidth,
            mode: current.columnResizeMode ?? 'fit',
            next: (current.columnResizeMode ?? 'fit') === 'fit' ? next : undefined,
            measured: start
        });
        writeLayout(layout);
        emit('column-resize', { originalEvent: event, key: column.key, width: layout.widths?.[column.key] ?? 0, layout });
    }

    /**
     * What each column measures right now, for arithmetic that needs a width
     * the layout has not got. A column left out of view keeps the width it is
     * laid out at, which every column of such a grid has.
     */
    function measured(): Record<string, number> {
        return Object.fromEntries(columnsNow().map((column) => [column.key, Math.round(headerOf(column.key)?.getBoundingClientRect().width ?? column.width ?? 0)]));
    }

    /** A column's own header, wherever the groups put it. */
    const headerOf = (key: string) => element.querySelector(`[data-section="head"] [data-column="${cssEscape(key)}"]`) as HTMLElement | null;

    const columnsNow = () => tableColumns(current, withShared());

    /**
     * The column drawn after this one, by key: the resolved columns are made
     * afresh every render, so the one a handler was given is never the same
     * object as the one in the list.
     */
    function columnAfter(column: ResolvedColumn<T>): string | undefined {
        const columns = columnsNow();
        const at = columns.findIndex((entry) => entry.key === column.key);
        return at < 0 ? undefined : columns[at + 1]?.key;
    }

    /** The models as the group has agreed them: its layout, for the columns this table has. */
    function withShared(): DataGridModels {
        if (!current.group || !shared) return models;
        const keys = declaredColumns(current).map((entry) => entry.key);
        return { ...models, columnLayout: layoutFor(keys, shared, models.columnLayout) };
    }

    function joinGroup() {
        stopGroup?.();
        stopGroup = null;
        if (!current.group) return;
        shared = tableBus.lastLayout.get(current.group) ?? null;
        stopGroup = tableBus.subscribe(current.group, (message) => {
            if (message.source === id) return;
            if (message.kind === 'scroll') {
                echo = true;
                const container = element.querySelector('.vt-datagrid-table-container') as HTMLElement | null;
                if (container) container.scrollLeft = message.left;
                requestAnimationFrame(() => (echo = false));
            } else {
                shared = message.layout;
                render();
            }
        });
    }

    // ---- cells, and editing them -----------------------------------------------------

    /** Whether the keyboard moves through cells: as told, or because a column can be edited. */
    const cellNav = () => (current.navigation ? current.navigation === 'cell' : !!current.cellSelection || declaredColumns(current).some(({ column }) => !!column.editable));
    const columnByKey = (key: string) => columnsNow().find((column) => column.key === key);

    /** The cell an event happened in, by the row's index and the column's key. */
    function cellOf(target: EventTarget | null): { index: number; key: string } | null {
        const cell = (target as Element | null)?.closest?.('[data-col]') as HTMLElement | null;
        const row = cell?.closest('[role="row"][data-index]') as HTMLElement | null;
        if (!cell || !row || !element.contains(cell)) return null;
        return { index: Number(row.dataset.index), key: cell.dataset.col! };
    }

    /** The rows the keyboard walks, in the order drawn: a shut group's rows are not among them. */
    const walkable = () => linesNow(rowsNow()).flatMap((line) => (line.kind === 'row' ? [line.index] : []));

    const cellNode = (index: number, key: string) => element.querySelector(`[data-section="body"] > [role="row"][data-index="${index}"] [data-col="${cssEscape(key)}"]`) as HTMLElement | null;

    /** The cell the keyboard lands on for a column: the one covering it, when a cell before it spans over it. */
    function coveringKey(index: number | undefined, keys: string[], at: number): string | undefined {
        const row = index === undefined ? null : element.querySelector(`[data-section="body"] > [role="row"][data-index="${index}"]`);
        if (!row?.querySelector('[aria-colspan]') || cellNode(index!, keys[at]!)) return keys[at];
        for (let back = at - 1; back >= 0; back--) {
            const cell = cellNode(index!, keys[back]!);
            if (cell) return back + Number(cell.getAttribute('aria-colspan') ?? 1) > at ? keys[back] : keys[at];
        }
        return keys[at];
    }

    /** Puts the keyboard on a cell: scrolled into view (and drawn, in a virtual grid), then focused. */
    function moveTo(index: number, key: string) {
        cellAt = { index, key };
        scrollToIndex(index);
        showColumn(key);
        cellNode(index, key)?.focus({ preventScroll: !!(current.virtualScroll || current.virtualColumns) });
    }

    /** Scrolls a grid that draws its columns as they come into view until this one is drawn. */
    function showColumn(key: string) {
        if (!current.virtualColumns || !container) return;
        const columns = columnsNow();
        const middle = columns.filter((column) => !column.sticky);
        const at = middle.findIndex((column) => column.key === key);
        if (at < 0) return;
        const start = middle.slice(0, at).reduce((sum, column) => sum + (column.width ?? 0), 0);
        const end = start + (middle[at]!.width ?? 0);
        const room = (viewWidth || 1200) - columns.filter((column) => column.sticky).reduce((sum, column) => sum + (column.width ?? 0), 0);
        const from = Math.abs(scrollLeft);
        let next = from;
        if (start < from) next = start;
        else if (end > from + room) next = end - room;
        if (next === from) return;
        scrollLeft = next;
        container.scrollLeft = getComputedStyle(element).direction === 'rtl' ? -next : next;
        render();
    }

    /**
     * Opens a cell for editing — or, editing whole rows, every editable cell of
     * its row — with what it holds as the editor's text, or with what the
     * reader started typing.
     */
    function startEdit(index: number, key: string, event?: Event, typed?: string, wholeRow?: boolean) {
        const row = rowsNow().page[index];
        const column = columnByKey(key);
        if (row === undefined || !column) return;
        const byRow = wholeRow || current.editMode === 'row';
        const open = byRow ? columnsNow().filter((entry) => isEditable(entry.column, row)) : isEditable(column.column, row) ? [column] : [];
        if (!open.length) return;
        if (editing && !commitEdit(event)) return;
        const values: Record<string, unknown> = {};
        const kinds: EditingView['kinds'] = {};
        const originals: Record<string, unknown> = {};
        for (const entry of open) {
            const value = cellValue(entry.column, row);
            originals[entry.key] = value;
            kinds[entry.key] = editorKind(value);
            values[entry.key] = kinds[entry.key] === 'checkbox' ? !!value : editorText(value, locale().code);
        }
        const target = open.some((entry) => entry.key === key) ? key : open[0]!.key;
        if (typed !== undefined && kinds[target] !== 'checkbox') values[target] = typed;
        editing = { index, keys: open.map((entry) => entry.key), values, kinds, errors: {}, row: byRow, rowData: row, originals };
        cellAt = { index, key: target };
        focusEditor = { key: target, select: typed === undefined };
        emit('cell-edit-start', { originalEvent: event, row, index: rowsNow().offset + index, key: target, field: columnByKey(target)?.field, value: originals[target] });
        render();
    }

    const same = (a: unknown, b: unknown) => Object.is(a, b) || (a instanceof Date && b instanceof Date && a.getTime() === b.getTime());

    /**
     * Keeps what the editors hold, if every value passes: read back as values
     * of the kinds the cells held, checked by the columns, and written into
     * the row. A value that is refused keeps its editor open, saying why.
     */
    function commitEdit(event?: Event): boolean {
        if (!editing) return true;
        const { rowData: row, keys, values, originals } = editing;
        const parsed: Record<string, unknown> = {};
        const errors: Record<string, string> = {};
        for (const key of keys) {
            const column = columnByKey(key);
            if (!column) continue;
            const result = parseEdit(values[key], originals[key], column.column, row, locale());
            if ('error' in result) errors[key] = result.error;
            else {
                const refused = validateEdit(result.value, column.column, row);
                if (refused) errors[key] = refused;
                else parsed[key] = result.value;
            }
        }
        if (Object.keys(errors).length) {
            editing.errors = errors;
            focusEditor = { key: Object.keys(errors)[0]!, select: false };
            render();
            return false;
        }
        const records: EditRecord<T>[] = [];
        for (const key of keys) {
            const column = columnByKey(key)!;
            if (!(key in parsed) || same(originals[key], parsed[key])) continue;
            writeCell(column.column, row, parsed[key]);
            records.push({ row, key, column: column.column, value: originals[key], newValue: parsed[key] });
        }
        if (current.undoRedo !== false) history.push(records);
        const wasRow = editing.row;
        const index = rowsNow().offset + editing.index;
        const key = cellAt?.key ?? keys[0]!;
        editing = null;
        // The row may have moved: a sorted column was edited, or a filter no longer lets it through.
        forget();
        follow(row, key);
        const changes = records.map((record) => ({ originalEvent: event, row, index, key: record.key, field: record.column.field, value: record.value, newValue: record.newValue }));
        if (wasRow) emit('row-edit-save', { originalEvent: event, row, index, changes });
        else emit('cell-edit-complete', changes[0] ?? { originalEvent: event, row, index, key, field: columnByKey(key)?.field, value: originals[key], newValue: originals[key] });
        render();
        refocus(wasRow);
        return true;
    }

    function cancelEdit(event?: Event) {
        if (!editing) return;
        const { rowData: row, row: wasRow, index } = editing;
        const key = cellAt?.key ?? editing.keys[0]!;
        editing = null;
        if (wasRow) emit('row-edit-cancel', { originalEvent: event, row, index: rowsNow().offset + index });
        else emit('cell-edit-cancel', { originalEvent: event, row, index: rowsNow().offset + index, key, field: columnByKey(key)?.field, value: cellValue(columnByKey(key)!.column, row) });
        render();
        refocus(wasRow);
    }

    /** Keeps the keyboard on a row that moved, by finding it again among the rows on show. */
    function follow(row: T, key: string) {
        const at = rowsNow().page.indexOf(row);
        if (at >= 0) cellAt = { index: at, key };
    }

    /** After an editor closes, the keyboard goes back where it was: the cell, or the row's Edit button. */
    function refocus(wasRow: boolean) {
        if (!cellAt) return;
        if (cellNav()) return moveTo(cellAt.index, cellAt.key);
        if (wasRow) (element.querySelector(`[data-section="body"] > [role="row"][data-index="${cellAt.index}"] [data-row-editor="edit"]`) as HTMLElement | null)?.focus();
    }

    /** Tab out of an editor: on to the next cell that can be edited, in reading order, and open it. */
    function tabFrom(from: { index: number; key: string }, back: boolean) {
        const rows = walkable();
        const page = rowsNow().page;
        const keys = columnsNow().map((column) => column.key);
        const cells = rows.flatMap((index) => keys.map((key) => ({ index, key })));
        let at = cells.findIndex((cell) => cell.index === from.index && cell.key === from.key);
        while (at >= 0) {
            at += back ? -1 : 1;
            const cell = cells[at];
            if (!cell) break;
            if (isEditable(columnByKey(cell.key)!.column, page[cell.index]!)) {
                moveTo(cell.index, cell.key);
                return startEdit(cell.index, cell.key);
            }
        }
        moveTo(from.index, from.key);
    }

    /** Undoes the last step of edits, or does it again, and says so. */
    function replay(redo: boolean) {
        if (editing || current.undoRedo === false) return;
        const step = redo ? history.redo() : history.undo();
        if (!step) return;
        const page = rowsNow().page;
        for (const record of step) {
            writeCell(record.column, record.row, redo ? record.newValue : record.value);
            emit('cell-edit-undo', {
                row: record.row,
                index: rowsNow().offset + page.indexOf(record.row),
                key: record.key,
                field: record.column.field,
                value: redo ? record.value : record.newValue,
                newValue: redo ? record.newValue : record.value,
                redo
            });
        }
        const last = step.at(-1)!;
        const header = last.column.header ?? last.column.field ?? last.key;
        // A trailing space when the words repeat, so a reader hears it again.
        const said = formatMessage(redo ? locale().datagrid.redone : locale().datagrid.undone, { column: header });
        announcement = said === announcement ? `${said}\u00a0` : said;
        forget();
        follow(last.row, last.key);
        render();
        if (cellAt && cellNav()) moveTo(cellAt.index, cellAt.key);
    }

    /**
     * The keyboard over the grid. In an editor: Enter keeps, Escape drops, Tab
     * keeps and moves on. On a cell: the arrows, Home, End and the page keys
     * move, Enter and F2 open the editor, typing opens it with what was typed,
     * Delete empties the cell and Space selects the row. Anywhere but an
     * editor, Ctrl+Z and Ctrl+Y undo and redo.
     */
    function keydown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        const mod = event.ctrlKey || event.metaKey;
        if (editing) {
            // A key the editor took for itself (a select choosing an option on Enter) is the editor's.
            if (!target.closest('[data-editing]') || event.defaultPrevented) return;
            if (event.key === 'Escape') {
                event.preventDefault();
                cancelEdit(event);
            } else if (event.key === 'Enter' && !event.isComposing) {
                event.preventDefault();
                commitEdit(event);
            } else if (event.key === 'Tab' && !editing.row) {
                event.preventDefault();
                const from = { index: editing.index, key: cellAt?.key ?? editing.keys[0]! };
                if (commitEdit(event)) tabFrom(from, event.shiftKey);
            }
            return;
        }
        if (mod && !event.altKey && /^[zy]$/i.test(event.key) && !target.closest('input, textarea, select, [contenteditable]')) {
            if (current.undoRedo === false) return;
            event.preventDefault();
            return replay(event.key.toLowerCase() === 'y' || (event.key.toLowerCase() === 'z' && event.shiftKey));
        }
        if (!cellNav()) return;
        const at = cellOf(target);
        // A control inside a cell keeps its own keys.
        if (!at || target !== cellNode(at.index, at.key)) return;
        const rows = walkable();
        const keys = columnsNow().map((column) => column.key);
        const r = rows.indexOf(at.index);
        const c = keys.indexOf(at.key);
        const rtl = getComputedStyle(element).direction === 'rtl';
        // A cell covering the columns beside it is left by the one past them.
        const across = Number(cellNode(at.index, at.key)?.getAttribute('aria-colspan') ?? 1);
        const go = (row: number, column: number) => {
            event.preventDefault();
            const index = rows[Math.max(0, Math.min(rows.length - 1, row))];
            const key = coveringKey(index, keys, Math.max(0, Math.min(keys.length - 1, column)));
            if (index === undefined || key === undefined) return;
            // Shift carries the block with the keyboard; a move without it lets the block go.
            if (event.shiftKey && current.cellSelection) setRange(range?.anchor ?? at, { index, key });
            else if (range) setRange(null);
            moveTo(index, key);
        };
        const page = Math.max(1, Math.floor((viewHeight || fallbackHeight()) / (current.rowHeight ?? (estimate || 40))) - 1);
        const row = rowsNow().page[at.index];
        const column = columnByKey(at.key);
        const editable = row !== undefined && !!column && isEditable(column.column, row);
        if (current.cellSelection && mod && !event.altKey && event.key.toLowerCase() === 'a') {
            event.preventDefault();
            return setRange({ index: rows[0]!, key: keys[0]! }, { index: rows.at(-1)!, key: keys.at(-1)! });
        }
        if (event.key === 'Escape' && range) {
            event.preventDefault();
            return setRange(null);
        }
        // Delete over a block empties every cell of it that can be edited, as one step.
        if ((event.key === 'Delete' || event.key === 'Backspace') && range && boxSize(range.box) > 1) {
            event.preventDefault();
            return writeCells(range.box.rows.flatMap((index) => range!.box.keys.map((key) => ({ index, key, text: '' }))), 'clear', event);
        }
        switch (event.key) {
            case 'ArrowDown':
                return go(mod ? rows.length - 1 : r + 1, c);
            case 'ArrowUp':
                return go(mod ? 0 : r - 1, c);
            case 'ArrowRight':
                return go(r, mod ? (rtl ? 0 : keys.length - 1) : c + (rtl ? -1 : across));
            case 'ArrowLeft':
                return go(r, mod ? (rtl ? keys.length - 1 : 0) : c + (rtl ? across : -1));
            case 'Home':
                return go(mod ? 0 : r, 0);
            case 'End':
                return go(mod ? rows.length - 1 : r, keys.length - 1);
            case 'PageDown':
                return go(r + page, c);
            case 'PageUp':
                return go(r - page, c);
            case 'Enter':
            case 'F2': {
                // A row of a tree that cannot be edited here opens or shuts on Enter.
                const place = row === undefined ? undefined : rowsNow().tree?.get(row);
                if (!editable && event.key === 'Enter' && place?.hasChildren && cellNode(at.index, at.key)?.querySelector('[data-tree-toggle]')) {
                    event.preventDefault();
                    return actions.toggleTree(row!, place.key, event);
                }
                if (!editable) return;
                event.preventDefault();
                return startEdit(at.index, at.key, event);
            }
            case 'Delete':
            case 'Backspace':
                if (!editable || editorKind(cellValue(column!.column, row)) === 'checkbox' || current.editMode === 'row') return;
                event.preventDefault();
                startEdit(at.index, at.key, event, '');
                commitEdit(event);
                return;
            case ' ':
                if (!current.selectionMode && !selectionKind(current, columnsNow())) return;
                event.preventDefault();
                return actions.toggleRow(row!, rowsNow().offset + at.index, event, 'row');
        }
        // Typing into a cell opens its editor with what was typed.
        if (editable && event.key.length === 1 && !mod && !event.altKey && editorKind(cellValue(column!.column, row)) !== 'checkbox') {
            event.preventDefault();
            startEdit(at.index, at.key, event, event.key);
        }
    }

    // ---- what is in view ---------------------------------------------------------------

    /** The box's size, followed as it changes: a virtual grid draws what fits in it. */
    function watch(el: HTMLElement | null) {
        if (el === container) return;
        container = el;
        watcher?.disconnect();
        watcher = null;
        if (!el || typeof ResizeObserver === 'undefined') return;
        watcher = new ResizeObserver(() => {
            fitEmpty();
            if (!current.virtualScroll && !current.virtualColumns) return;
            if (el.clientHeight === viewHeight && el.clientWidth === viewWidth) return;
            scheduleScroll(true);
        });
        watcher.observe(el);
    }

    /** One draw a frame while the box scrolls, and none while it stays inside what is drawn. */
    function scheduleScroll(force = false) {
        if (scrollFrame) return;
        scrollFrame = requestAnimationFrame(() => {
            scrollFrame = 0;
            if (force) drawnWindow = '';
            const next = frame();
            if (next.signature !== drawnWindow) render(next);
        });
    }

    /**
     * The key a line's height is remembered by: its row's `dataKey` value as it
     * is, or its group's. A number, not its text: looked up for every line of a
     * large grid, a number is found at once where a new string must be hashed.
     */
    const lineKey = (line: ViewContext<T>['lines'][number], offset: number): unknown =>
        line.kind === 'group' ? `group:${line.group.key}` : expansionKey(current, line.row, line.index, offset);

    let linesMemo: { inputs: unknown[]; lines: ViewContext<T>['lines'] } | null = null;
    function linesNow(rows: ResolvedRows<T>): ViewContext<T>['lines'] {
        const inputs = [rows.page, rows.tree, current.groupBy, models.collapsedGroups];
        if (linesMemo && linesMemo.inputs.every((value, index) => value === inputs[index])) return linesMemo.lines;
        linesMemo = { inputs, lines: linesOf(current, models, rows.page, rows.tree) };
        return linesMemo.lines;
    }

    /**
     * Where each line starts, and how many rows of the table come before it —
     * a line that is open is two — worked out again only when the lines or
     * what is known of their heights change.
     */
    let placesMemo: { inputs: unknown[]; keys: unknown[]; offsets: Float64Array; rowsBefore: Int32Array } | null = null;
    function places(lines: ViewContext<T>['lines'], offset: number) {
        const inputs = [lines, heightsVersion, estimate, current.rowHeight, models.expandedRows, current.content?.rowExpansion];
        if (placesMemo && placesMemo.inputs.every((value, index) => value === inputs[index])) return placesMemo;
        // Plain loops: run over every line of a large grid on each sort or filter.
        const count = lines.length;
        const keys = new Array<unknown>(count);
        for (let index = 0; index < count; index++) keys[index] = lineKey(lines[index]!, offset);
        const fallback = current.rowHeight ?? (estimate || 40);
        const offsets = new Float64Array(count + 1);
        if (heights.size) {
            for (let index = 0; index < count; index++) {
                const height = heights.get(keys[index]!);
                offsets[index + 1] = offsets[index]! + (height === undefined ? fallback : height);
            }
        } else for (let index = 0; index < count; index++) offsets[index + 1] = (index + 1) * fallback;
        const rowsBefore = new Int32Array(count + 1);
        const open = current.content?.rowExpansion && models.expandedRows?.length ? new Set(models.expandedRows.map(String)) : null;
        for (let index = 0; index < count; index++) {
            const line = lines[index]!;
            const detail = open !== null && line.kind === 'row' && open.has(String(expansionKey(current, line.row, line.index, offset)));
            rowsBefore[index + 1] = rowsBefore[index]! + (detail ? 2 : 1);
        }
        placesMemo = { inputs, keys, offsets, rowsBefore };
        return placesMemo;
    }

    /** The height the box shows when it has not been measured: its own height, or 400px. */
    const fallbackHeight = () => {
        const given = parseFloat(current.scrollHeight ?? '');
        return Number.isFinite(given) && current.scrollHeight?.endsWith('px') ? given : 400;
    };

    /**
     * Everything a draw needs that depends on what is in view: the rows and
     * columns, the lines, and — in a virtual grid — which of them to draw.
     */
    function frame() {
        const shownModels = withShared();
        const columns = tableColumns(current, shownModels);
        const rows = rowsNow();
        const lines = linesNow(rows);
        const pinnedTop = pinnedRowsOf(current.pinnedTopRows, rows);
        const pinnedBottom = pinnedRowsOf(current.pinnedBottomRows, rows);
        let virtual: VirtualRows | undefined;
        let rowWindow: VirtualWindow | undefined;
        if (current.virtualScroll) {
            const { offsets, rowsBefore } = places(lines, rows.offset);
            const view = viewHeight || fallbackHeight();
            rowWindow = windowOf(offsets, scrollTop, scrollTop + view, current.overscan ?? 6);
            const frameCount = frameRows({ columns, config: current, filters: models.filters, pinnedTop, pinnedBottom });
            virtual = {
                window: rowWindow,
                rowIndex: (line) => frameCount.head + rowsBefore[line]! + 1,
                rowCount: frameCount.head + rowsBefore[lines.length]! + frameCount.foot,
                rowsBefore: rowsBefore[rowWindow.start]!
            };
        }
        let drawn: DrawnColumn<T>[] = columns;
        let columnWindow: VirtualWindow | undefined;
        if (current.virtualColumns) {
            const middle = columns.filter((column) => !column.sticky);
            const pinnedWidth = columns.filter((column) => column.sticky).reduce((sum, column) => sum + (column.width ?? 0), 0);
            const offsets = offsetsOf(middle.length, (index) => middle[index]!.width ?? 0);
            // Right to left, a box scrolled from its start reports a negative distance.
            const from = Math.abs(scrollLeft);
            columnWindow = windowOf(offsets, from, from + Math.max(0, (viewWidth || 1200) - pinnedWidth), 2);
            const { start, end, before, after } = columnWindow;
            drawn = [
                ...columns.filter((column) => column.sticky?.side === 'left'),
                ...(before > 0 ? [{ spacer: true as const, key: '__columns-before', width: before }] : []),
                ...middle.slice(start, end),
                ...(after > 0 ? [{ spacer: true as const, key: '__columns-after', width: after }] : []),
                ...columns.filter((column) => column.sticky?.side === 'right')
            ];
        }
        const signature = `${rowWindow ? `${rowWindow.start}:${rowWindow.end}` : ''}|${columnWindow ? `${columnWindow.start}:${columnWindow.end}` : ''}`;
        return { shownModels, columns, rows, lines, pinnedTop, pinnedBottom, virtual, drawn, signature };
    }

    /**
     * Measures what was just drawn: the box, and the rows of a virtual grid,
     * whose heights decide where every later row starts. A row that turned out
     * taller or shorter than it was taken to be is drawn again in its place.
     */
    function measure() {
        if (!container || (!current.virtualScroll && !current.virtualColumns)) return;
        const sizeChanged = container.clientHeight !== viewHeight || container.clientWidth !== viewWidth;
        viewHeight = container.clientHeight;
        viewWidth = container.clientWidth;
        if (!current.virtualScroll || !placesMemo) {
            if (sizeChanged) scheduleScroll(true);
            return;
        }
        const sums = new Map<number, number>();
        container.querySelectorAll<HTMLElement>('[data-section="body"] > [role="row"][data-line]').forEach((tr) => {
            const line = Number(tr.dataset.line);
            sums.set(line, (sums.get(line) ?? 0) + tr.getBoundingClientRect().height);
        });
        let changed = false;
        let seen = 0;
        let sum = 0;
        for (const [line, height] of sums) {
            const key = placesMemo.keys[line];
            if (key === undefined || !(height > 0)) continue;
            seen++;
            sum += height;
            if (Math.abs((heights.get(key) ?? -1) - height) > 0.5) {
                heights.set(key, height);
                changed = true;
            }
        }
        if (!estimate && seen) estimate = sum / seen;
        if (changed) heightsVersion++;
        if (changed || sizeChanged) scheduleScroll(true);
    }

    /**
     * Makes each run of one value down a column (`spanRows`) as tall as its rows turned out: from the top of its
     * first cell to the foot of its last, which rows of their own heights need. Until it is measured, CSS takes
     * the rows to be as tall as the first.
     */
    /**
     * The empty rows under the last: as high as a row of the body, and striped
     * on from it — the first empty one shaded when the rows above are an odd
     * count. Read after a draw; a change draws again, once.
     */
    /**
     * With virtual rows only those in view are drawn, so a column sized by
     * its content would widen and narrow as rows scroll in and out, and the
     * columns would shuffle. Each such column keeps the widest its content
     * has been — measured on the content, not the track, which stretches to
     * fill the grid — and never draws narrower.
     */
    function fitFloors() {
        if (!current.virtualScroll || typeof document.createRange !== 'function') return;
        const range = document.createRange();
        // Where nothing is laid out (a test's DOM), nothing to measure.
        if (typeof range.getBoundingClientRect !== 'function') return;
        let grew = false;
        for (const column of columnsNow()) {
            const own = column.column;
            if (column.width || own.flex || column.selectionMode || own.expander || own.rowEditor || own.rowDrag || own.rowNumber) continue;
            const cells = element.querySelectorAll<HTMLElement>(`[data-section="body"] > [role="row"] > [data-col="${cssEscape(column.key)}"]`);
            if (!cells.length) continue;
            const style = getComputedStyle(cells[0]!);
            const edges = ['paddingLeft', 'paddingRight', 'borderLeftWidth', 'borderRightWidth'].reduce((sum, side) => sum + (parseFloat(style[side as 'paddingLeft']) || 0), 0);
            let widest = 0;
            for (const cell of Array.from(cells)) {
                range.selectNodeContents(cell);
                widest = Math.max(widest, range.getBoundingClientRect().width);
            }
            const floor = widest ? Math.ceil(widest + edges) : 0;
            if (floor > (floors[column.key] ?? 0)) {
                floors = { ...floors, [column.key]: floor };
                grew = true;
            }
        }
        if (grew) render();
    }

    /** Reads how wide the box shows while the empty message is drawn in view, and draws it again at that width. */
    function fitEmpty() {
        if (current.emptyInView === false || rowsNow().page.length) return;
        const box = container ?? (element.querySelector('.vt-datagrid-table-container') as HTMLElement | null);
        const width = box?.clientWidth ?? 0;
        if (!width || width === emptyWidth) return;
        emptyWidth = width;
        render();
    }

    /**
     * A pinned block's edge casts its shadow only while columns are scrolled
     * under it; at rest it is a rule like any other, and the two never
     * stack into a line thicker than the rest.
     */
    function markUnder() {
        const box = container ?? (element.querySelector('.vt-datagrid-table-container') as HTMLElement | null);
        if (!box) return;
        const from = Math.abs(box.scrollLeft);
        const next = { start: from > 0.5, end: from + box.clientWidth < box.scrollWidth - 0.5 };
        if (next.start === under.start && next.end === under.end) return;
        under = next;
        render();
    }

    function fitFill() {
        if (!current.fillRows) return;
        const body = element.querySelector('[data-section="body"]');
        if (!body) return;
        const first = body.querySelector<HTMLElement>(':scope > [role="row"][data-index]');
        const next = { height: current.rowHeight ?? Math.round(first?.getBoundingClientRect().height ?? 0), odd: body.children.length % 2 === 1 };
        if (next.height === fill.height && next.odd === fill.odd) return;
        fill = next;
        render();
    }

    function layRuns() {
        // A tall run's value keeps clear of the header and the foot that stay put while the rows scroll.
        const runs = element.querySelectorAll('[data-section="body"] [data-row-run-content]');
        if (runs.length) {
            const stuck = (section: Element | null) => (section && getComputedStyle(section).position === 'sticky' ? section.getBoundingClientRect().height : 0);
            element.style.setProperty('--vt-datagrid-row-run-top', `${stuck(element.querySelector('[data-section="head"]'))}px`);
            element.style.setProperty('--vt-datagrid-row-run-bottom', `${stuck(element.querySelector('[data-section="foot"]'))}px`);
        }
        for (const cell of Array.from(element.querySelectorAll<HTMLElement>('[data-section] [data-row-run="start"]'))) {
            const run = cell.querySelector<HTMLElement>('[data-row-run-content]');
            // A run's rows stand one after another: nothing that ends a run is drawn between them.
            let row = cell.closest('[role="row"]');
            for (let left = Number(cell.dataset.rowRunRows) - 1; row && left > 0; left--) row = row.nextElementSibling;
            const last = row?.querySelector(`[data-row-run-col="${cssEscape(cell.dataset.rowRunCol!)}"]`);
            if (!run || !last) continue;
            const height = last.getBoundingClientRect().bottom - cell.getBoundingClientRect().top;
            if (height > 0) run.style.setProperty('--vt-datagrid-row-run-height', `${height}px`);
            else run.style.removeProperty('--vt-datagrid-row-run-height');
        }
    }

    function scrollToIndex(index: number) {
        if (!current.virtualScroll || !container) {
            render();
            const row = element.querySelector(`[data-section="body"] > [role="row"][data-index="${index}"]`) as HTMLElement | null;
            row?.scrollIntoView?.({ block: 'nearest' });
            return;
        }
        const rows = rowsNow();
        const lines = linesNow(rows);
        const line = lines.findIndex((entry) => entry.kind === 'row' && entry.index === index);
        if (line < 0) return;
        const { offsets } = places(lines, rows.offset);
        const view = viewHeight || fallbackHeight();
        // What the sticky head and foot cover is not in view.
        const head = (element.querySelector('[data-section="head"]') as HTMLElement | null)?.offsetHeight ?? 0;
        const foot = (element.querySelector('[data-section="foot"]') as HTMLElement | null)?.offsetHeight ?? 0;
        const top = offsets[line]!;
        const bottom = offsets[line + 1]!;
        if (top < scrollTop) scrollTop = top;
        else if (bottom > scrollTop + view - head - foot) scrollTop = Math.max(0, bottom - view + head + foot);
        container.scrollTop = scrollTop;
        render();
    }

    /** Drops what was worked out from the rows, for rows that changed where the table cannot see. */
    function forget() {
        rowsMemo = null;
        linesMemo = null;
        placesMemo = null;
    }

    // ---- drawing --------------------------------------------------------------------

    function render(state = frame()) {
        // The option or the breakpoint may have changed since the width was last looked at.
        stacked = isStacked();
        narrow = isNarrow();
        // An edited row the rows no longer hold — the data changed under it — has nothing left to edit.
        if (editing) {
            const at = state.rows.page.indexOf(editing.rowData);
            if (at < 0) editing = null;
            else editing.index = at;
        }
        const { shownModels, columns, rows, lines, pinnedTop, pinnedBottom, virtual, drawn: drawnColumns, signature } = state;
        drawnWindow = signature;
        const kind = selectionKind(current, columns);
        const cover = mode() === 'local' ? rows.all : rows.page;
        const declared = declaredColumns(current);
        const layout = tableLayout(current, shownModels);
        const shownToggleable = declared.filter(({ column, key }) => column.toggleable !== false && !fixedColumn(column) && !(layout.hidden ?? []).includes(key));
        const context: ViewContext<T> = {
            config: current,
            models,
            columns,
            drawn: drawnColumns,
            rows,
            pinnedTop,
            pinnedBottom,
            virtual,
            lines,
            filters: models.filters,
            locale: locale(),
            ids,
            busy: !!current.loading || (mode() === 'source' && (sourceLoading || remote === undefined)),
            part,
            pagePart,
            on: actions,
            allState: allSelectedState(current, models, cover),
            selected: (row: T) => rowSelected(current, models, kind, row),
            selectionKind: kind,
            sorts: sortsOf(current, models),
            tabRow: Math.min(activeRow, Math.max(0, rows.page.length - 1)),
            chooser: {
                open: chooserOpen,
                columns: declared
                    .filter(({ column }) => column.toggleable !== false && !fixedColumn(column))
                    .map(({ column, key }, _index, all) => ({
                        key,
                        header: column.header ?? column.field ?? key,
                        visible: !(layout.hidden ?? []).includes(key),
                        last: shownToggleable.length === 1 && all.length > 0
                    }))
            },
            dragging,
            dropOn,
            resizing,
            cellFocus: cellNav() ? tabCell(lines) : undefined,
            menus: { filter: true, column: !!current.columnMenu, open: menuKey, info: current.columnInfo !== false, infoOpen: infoKey },
            toolbar: toolbarView(),
            drawer: drawerViewOf(),
            stacked,
            fillRows: current.fillRows && !stacked && rowsNow().page.length ? fill : undefined,
            floors: current.virtualScroll && !stacked ? floors : undefined,
            emptyWidth: current.emptyInView === false ? undefined : emptyWidth,
            dictionaryDrawer: dictionaryOpen ? { entries: dictionaryEntries(), module: current.dictionaryModule, subtitle: current.dictionarySubtitle, search: sideSearch } : undefined,
            rowDrag: rowDrag ?? (columnsNow().some((column) => column.column.rowDrag) ? { index: -1, over: null, after: false } : undefined),
            status: current.statusBar ? statusOf(rows) : undefined,
            sideBar: sideBarOf(),
            range: range && (boxSize(range.box) > 1 || current.fillHandle) ? { box: range.box, fill: fillTo, handle: !!current.fillHandle } : undefined,
            filterPanel: draft ? panelView(draft) : undefined,
            dateEditor: editing ? dateEditor : (releaseDateEditors(), undefined),
            editing: editing ?? undefined,
            announcement
        };
        const emptyMessage = current.emptyMessage ?? (hasActiveFilter(applied) ? locale().emptySearchMessage : locale().emptyMessage);
        // A virtual grid scrolls in a box of its own, 400px tall unless it is told otherwise.
        const scrollable = current.scrollable || !!current.virtualScroll;
        root.attrs(
            part('root', {
                striped: current.stripedRows,
                gridlines: current.showGridlines,
                size: current.size,
                scrollable,
                loading: context.busy,
                fixedRows: !!current.rowHeight,
                toolsOnHover: current.headerTools === 'hover',
                stacked,
                // A narrow grid's rows are the same cards the reader can pick on a wide one.
                cards: stacked,
                underStart: under.start,
                underEnd: under.end
            })
        );
        drawn = {
            ...context,
            config: {
                ...current,
                scrollable,
                scrollHeight: current.scrollHeight ?? (current.virtualScroll ? '400px' : undefined),
                emptyMessage,
                // The host's own controls win; the table draws these when it has none.
                content: { ...current.content, rowsPerPage: current.content?.rowsPerPage ?? pageSizeControl }
            }
        };
        root.render(gridView(drawn));
        tableBars.sync();
        // After the table, so the button the panel hangs from is the one just drawn.
        if (chooserOpen) chooser.open();
        else chooser.close();
        chooser.update();
        if (draft && !draft.inline) filterOverlay.update();
        else if (filterOverlay.isOpen) filterOverlay.close('request');
        chooserBars.sync();
        measure();
        layRuns();
        fitFill();
        fitFloors();
        markUnder();
        fitEmpty();
        flashChanges();
        if (movedRow) {
            const at = rowsNow().page.indexOf(movedRow);
            const handleEl = at >= 0 ? (element.querySelector(`[data-section="body"] > [role="row"][data-index="${at}"] [data-row-drag]`) as HTMLElement | null) : null;
            if (handleEl) {
                movedRow = null;
                handleEl.focus();
            }
        }
        if (focusEditor) {
            const { key, select } = focusEditor;
            focusEditor = null;
            const cell = editing ? cellNode(editing.index, key) : null;
            const box = (cell?.querySelector('[data-editor]') ?? cell?.querySelector('input, select, textarea, button, [tabindex]')) as HTMLElement | null;
            box?.focus({ preventScroll: true });
            if (box instanceof HTMLInputElement && box.type === 'text') {
                if (select) box.select();
                else box.setSelectionRange(box.value.length, box.value.length);
            }
        }
    }

    /** The side bar's panels, as asked for. */
    const sidePanels = (): SidePanel[] =>
        current.sideBar === true
            ? ['columns', 'filters', ...(declaredColumns(described(own)).some(({ column }) => hasDescription(column)) ? (['dictionary'] as const) : [])]
            : current.sideBar
              ? current.sideBar.filter((panel) => panel === 'columns' || panel === 'filters' || panel === 'pivot' || panel === 'dictionary')
              : [];

    /** The data dictionary: every column handed in, shown or hidden, that the search finds by its name or what it says. */
    function dictionaryEntries(): DictionaryEntry[] {
        const hidden = tableLayout(current, withShared()).hidden ?? [];
        const query = normalizeText(sideSearch.trim(), locale().code);
        return declaredColumns(described(own))
            .filter(({ column }) => column.dictionary !== false && !column.selectionMode && !column.rowDrag && !column.rowEditor && !column.expander && !column.rowNumber)
            .map(({ column, key }) => ({
                ...columnAbout(column, 'dictionary'),
                key,
                header: column.header ?? column.field ?? key,
                visible: !hidden.includes(key),
                text: [column.header ?? column.field ?? key, column.description, column.formula, column.source, ...([] as string[]).concat(column.notes ?? [])].join(' ')
            }))
            .filter((entry) => !query || normalizeText(entry.text, locale().code).includes(query))
            .map(({ text: _text, ...entry }) => entry);
    }

    /** The columns the columns panel lists, in the order they stand, hidden ones in their place. */
    function sideColumns() {
        const layout = tableLayout(current, withShared());
        const declared = declaredColumns(current).filter(({ column }) => column.toggleable !== false && !fixedColumn(column));
        const order = layout.order ?? [];
        const place = (key: string) => (order.includes(key) ? order.indexOf(key) : order.length + declared.findIndex((entry) => entry.key === key));
        const hidden = layout.hidden ?? [];
        const shown = declared.filter(({ key }) => !hidden.includes(key)).length;
        return [...declared]
            .sort((a, b) => place(a.key) - place(b.key))
            .map(({ column, key }) => ({ key, header: column.header ?? column.field ?? key, visible: !hidden.includes(key), last: shown === 1 }));
    }

    /** The columns the filters panel holds: those with a filter, shown or not. */
    const sideFilterColumns = () => tableColumns(current, withShared()).filter((column) => !!column.column.filter && !!column.filterField && !column.selectionMode);

    function sideBarOf(): SideBarView | undefined {
        const panels = sidePanels();
        if (!panels.length) return undefined;
        const open = sidePanel && panels.includes(sidePanel) ? sidePanel : null;
        return {
            panels,
            open,
            search: sideSearch,
            columns: open === 'columns' ? sideColumns() : [],
            filters:
                open === 'filters'
                    ? sideFilterColumns().map((column) => ({
                          key: column.key,
                          header: column.header,
                          active: !!models.filters[column.filterField],
                          open: !!draft?.inline && draft.key === column.key
                      }))
                    : [],
            dragging: sideDragging,
            dropOn: sideDropOn,
            pivot: open === 'pivot' ? pivotPanel() : undefined,
            dictionary: open === 'dictionary' ? dictionaryEntries() : undefined,
            dictionaryModule: current.dictionaryModule,
            dictionarySubtitle: current.dictionarySubtitle
        };
    }

    // ---- the pivot panel -------------------------------------------------------------

    /** The pivot as set up, or an empty one, off, before there is any. */
    const pivotNow = (): PivotConfig<T> => own.pivot ?? { enabled: false, rows: [], columns: [], values: [] };

    /** The fields a pivot can be built from: the columns handed in that read a field. */
    const pivotFields = () =>
        declaredColumns(described(own))
            .filter(({ column }) => typeof column.field === 'string' && !column.selectionMode && !column.rowDrag && !column.rowEditor && !column.rowNumber)
            .map(({ column }) => ({ field: column.field as string, header: column.header ?? (column.field as string) }));

    /** Whether a field holds numbers, which go to the values when ticked and are summed. */
    const numeric = (field: string) => {
        const first = ((own.value ?? []) as T[]).map((row) => getField(row, field)).find((value) => value !== null && value !== undefined && value !== '');
        return typeof first === 'number';
    };

    const zoneOf = (pivot: PivotConfig<T>, field: string): PivotZone | null =>
        pivot.rows.includes(field) ? 'rows' : (pivot.columns ?? []).includes(field) ? 'columns' : pivot.values.some((value) => value.field === field) ? 'values' : null;

    /** The pivot changed from the panel: worked out again, drawn, and reported. */
    /** The Drawer's, the ToggleSwitch's and the Button's sheets, which the columns drawer wears. */
    function drawerStyles() {
        for (const style of [drawerStyle, toggleswitchStyle, buttonStyle]) loadStyle(style.name, style.css, styleOptions());
    }

    /** The columns the drawer lists: every one handed in that the reader may hide, in the order they stand. */
    function drawerColumns() {
        const layout = tableLayout(described(own), withShared());
        const declared = declaredColumns(described(own)).filter(({ column }) => column.toggleable !== false && !fixedColumn(column) && !column.rowEditor);
        const order = layout.order ?? [];
        const place = (key: string) => (order.includes(key) ? order.indexOf(key) : order.length + declared.findIndex((entry) => entry.key === key));
        return { layout, declared: [...declared].sort((a, b) => place(a.key) - place(b.key)) };
    }

    const pivotOn = () => !!own.pivot && own.pivot.enabled !== false;

    function openDrawer(tab: DrawerTab) {
        if (!current.unstyled) drawerStyles();
        closeMenus();
        const { layout, declared } = drawerColumns();
        const pivot = pivotNow();
        drawerDraft = {
            tab,
            order: declared.map((entry) => entry.key),
            hidden: declared.filter((entry) => (layout.hidden ?? []).includes(entry.key)).map((entry) => entry.key),
            pivot: pivotOn(),
            groupBy: pivotOn() ? [...(pivot.rows ?? [])] : groupFields(own.groupBy),
            pivotColumns: [...(pivot.columns ?? [])],
            aggregates: pivotOn()
                ? Object.fromEntries(
                      (pivot.values ?? []).flatMap((value) => {
                          const entry = declared.find((column) => column.column.field === value.field);
                          return entry && typeof value.aggregate === 'string' ? [[entry.key, value.aggregate as DataGridAggregate]] : [];
                      })
                  )
                : Object.fromEntries(declared.flatMap(({ column, key }) => (typeof column.aggregate === 'string' ? [[key, column.aggregate]] : []))),
            search: '',
            dragging: null,
            dropOn: null
        };
        render();
        const dialog = element.querySelector('[data-columns-drawer]') as HTMLElement | null;
        if (dialog) {
            drawerTrap = createFocusTrap(dialog, { initialFocus: `[data-drawer-tab="${tab}"]` });
            drawerTrap.activate();
        }
    }

    /** Opens or shuts the data dictionary's drawer; focus goes into it, and back to the toolbar's button after. */
    function showDictionary(open: boolean) {
        if (open === dictionaryOpen) return;
        if (open) {
            if (!current.unstyled) drawerStyles();
            closeMenus();
            sideSearch = '';
        }
        dictionaryOpen = open;
        render();
        if (open) {
            const dialog = element.querySelector('[data-dictionary-drawer]') as HTMLElement | null;
            if (dialog) {
                dictionaryTrap = createFocusTrap(dialog, { initialFocus: '[data-side-search]' });
                dictionaryTrap.activate();
            }
            return;
        }
        dictionaryTrap?.deactivate();
        dictionaryTrap = null;
        if (!document.activeElement || document.activeElement === document.body) (element.querySelector('[data-toolbar="dictionary"]') as HTMLElement | null)?.focus();
    }

    function closeDrawer() {
        if (!drawerDraft) return;
        drawerDraft = null;
        render();
        // Focus goes back where it was: the toolbar's button, as a rule.
        drawerTrap?.deactivate();
        drawerTrap = null;
        // Opened by a press that left focus nowhere (a tap, Safari's click): the toolbar's button takes it back.
        if (!document.activeElement || document.activeElement === document.body) (element.querySelector('[data-toolbar="columns"]') as HTMLElement | null)?.focus();
    }

    /** Everything changed in the drawer, at once. */
    function applyDrawer() {
        const draft = drawerDraft;
        if (!draft) return;
        const { layout, declared } = drawerColumns();
        const keys = new Set(draft.order);
        const hidden = [...(layout.hidden ?? []).filter((key) => !keys.has(key)), ...draft.hidden];
        const order = [...draft.order, ...(layout.order ?? []).filter((key) => !keys.has(key))];
        const nextLayout = { ...layout, order, hidden };
        if (JSON.stringify([layout.order, layout.hidden]) !== JSON.stringify([nextLayout.order, nextLayout.hidden])) {
            writeLayout(nextLayout);
            emit('column-reorder', { key: draft.order[0] ?? '', order, layout: nextLayout });
        }
        const fieldOf = (key: string) => declared.find((entry) => entry.key === key)?.column.field;
        if (draft.pivot) {
            const values = Object.entries(draft.aggregates).flatMap(([key, aggregate]) => {
                const field = fieldOf(key);
                return typeof field === 'string' ? [{ field, aggregate }] : [];
            });
            setPivot({ ...pivotNow(), enabled: true, rows: draft.groupBy, columns: draft.pivotColumns, values });
        } else {
            if (pivotOn()) setPivot({ ...pivotNow(), enabled: false });
            if (JSON.stringify(draft.groupBy) !== JSON.stringify(groupFields(own.groupBy))) setGroupBy(draft.groupBy);
            const was = Object.fromEntries(declared.flatMap(({ column, key }) => (typeof column.aggregate === 'string' ? [[key, column.aggregate]] : [])));
            if (JSON.stringify(draft.aggregates) !== JSON.stringify(was)) {
                // A column the reader set to none says so, over an aggregate of its own.
                const cleared = Object.fromEntries(Object.keys(was).filter((key) => !(key in draft.aggregates)).map((key) => [key, undefined]));
                setAggregates({ ...cleared, ...draft.aggregates } as Record<string, DataGridAggregate>);
            }
        }
        closeDrawer();
    }

    function drawerViewOf(): ColumnsDrawerView | undefined {
        const draft = drawerDraft;
        if (!draft) return undefined;
        const { declared } = drawerColumns();
        const byKey = new Map(declared.map((entry) => [entry.key, entry]));
        const headerOf = (key: string) => {
            const column = byKey.get(key)?.column;
            return column?.header ?? column?.field ?? key;
        };
        const search = normalizeText(draft.search.trim(), locale().code);
        return {
            tab: draft.tab,
            columns: draft.order.map((key) => ({ key, header: headerOf(key), visible: !draft.hidden.includes(key) })),
            dragging: draft.dragging,
            dropOn: draft.dropOn,
            pivotAvailable: sidePanels().includes('pivot') || !!own.pivot,
            pivot: draft.pivot,
            fields: pivotFields(),
            groupBy: draft.groupBy,
            pivotColumns: draft.pivotColumns,
            values: declared
                .filter(({ column }) => typeof column.field === 'string' && numeric(column.field))
                .filter(({ key }) => !search || normalizeText(headerOf(key), locale().code).includes(search))
                .map(({ key }) => ({ key, header: headerOf(key), how: draft.aggregates[key] ?? null })),
            search: draft.search
        };
    }

    /** Groups the rows by these fields in turn, or not at all: what the columns drawer does. */
    function setGroupBy(fields: string[]) {
        own = { ...own, groupBy: fields.length ? fields : undefined };
        current = pivoted(own);
        forget();
        models = { ...models, collapsedGroups: [] };
        if (!clampPage()) render();
        emit('group-by-change', { groupBy: fields });
    }

    /** How each column's values are worked out, by key: what the columns drawer does. */
    function setAggregates(next: Record<string, DataGridAggregate>) {
        own = { ...own, aggregates: next };
        current = pivoted(own);
        forget();
        render();
        emit('aggregates-change', { aggregates: next });
    }

    function setPivot(next: PivotConfig<T>) {
        own = { ...own, pivot: next };
        current = pivoted(own);
        forget();
        if (!clampPage()) render();
        emit('pivot-change', { pivot: next });
    }

    /**
     * A field put in a place, before another field there or at its end — or,
     * put back among the fields, taken out of every place. A field sits in
     * one place at a time; a value keeps how it was worked out as it moves.
     * The first field placed in a grid with no pivot yet turns the pivot on.
     */
    function placeField(field: string, zone: PivotZone | 'fields', before: string | null) {
        const pivot = pivotNow();
        const kept = pivot.values.find((value) => value.field === field);
        const rows = pivot.rows.filter((entry) => entry !== field);
        const columns = (pivot.columns ?? []).filter((entry) => entry !== field);
        const values = pivot.values.filter((value) => value.field !== field);
        const at = (list: string[]) => (before && list.includes(before) ? list.indexOf(before) : list.length);
        if (zone === 'rows') rows.splice(at(rows), 0, field);
        else if (zone === 'columns') columns.splice(at(columns), 0, field);
        else if (zone === 'values') values.splice(at(values.map((value) => value.field)), 0, kept ?? { field, aggregate: numeric(field) ? 'sum' : 'count' });
        setPivot({ ...pivot, enabled: own.pivot ? pivot.enabled : zone !== 'fields', rows, columns, values });
    }

    /** The select that says how a value is worked out, kept a field's own across draws. */
    function howControl(value: PivotConfig<T>['values'][number], header: string): Content {
        const words = locale().datagrid;
        const how = typeof value.aggregate === 'function' ? 'custom' : (value.aggregate ?? 'sum');
        const kinds: (keyof typeof words.aggregates)[] = ['sum', 'avg', 'min', 'max', 'count', ...(how === 'custom' ? (['custom'] as const) : [])];
        const settings = {
            options: kinds.map((kind) => ({ label: words.aggregates[kind], value: kind })),
            optionValue: 'value',
            value: how,
            size: 'small' as const,
            ariaLabel: formatMessage(words.pivotHow, { field: header }),
            locale: locale(),
            unstyled: current.unstyled,
            overlayTarget: current.overlayTarget,
            zIndex: current.zIndex,
            nonce: current.nonce,
            cssLayer: current.cssLayer,
            pt: { root: { class: 'vt-datagrid-pivot-how-select' } }
        };
        const entry = howSelects.get(value.field);
        if (entry) {
            entry.select.update(settings);
            return entry.host;
        }
        const host = document.createElement('span');
        const select = createSelect(host, {
            ...settings,
            onChange: (next) => {
                if (next === 'custom') return;
                const pivot = pivotNow();
                setPivot({ ...pivot, values: pivot.values.map((entry) => (entry.field === value.field ? { ...entry, aggregate: next as 'sum' } : entry)) });
            }
        });
        howSelects.set(value.field, { host, select });
        return host;
    }

    function pivotPanel(): PivotPanelView {
        const pivot = pivotNow();
        const fields = pivotFields();
        const headerOf = (field: string) => fields.find((entry) => entry.field === field)?.header ?? field;
        // A value taken out lets its select go.
        for (const [field, entry] of howSelects) {
            if (pivot.values.some((value) => value.field === field)) continue;
            entry.select.destroy();
            howSelects.delete(field);
        }
        return {
            enabled: !!own.pivot && pivot.enabled !== false,
            rows: pivot.rows.map((field) => ({ field, header: headerOf(field) })),
            columns: (pivot.columns ?? []).map((field) => ({ field, header: headerOf(field) })),
            values: pivot.values.map((value) => ({ field: value.field, header: value.header ?? headerOf(value.field), control: howControl(value, value.header ?? headerOf(value.field)) })),
            fields: fields.map((entry) => ({ ...entry, used: zoneOf(pivot, entry.field) !== null })),
            dragging: pivotDrag,
            dropZone: pivotDrop?.zone ?? null,
            dropBefore: pivotDrop?.before ?? null
        };
    }

    /** The list a place holds, by field. */
    const zoneFields = (pivot: PivotConfig<T>, zone: PivotZone) => (zone === 'values' ? pivot.values.map((value) => value.field) : zone === 'rows' ? pivot.rows : (pivot.columns ?? []));

    /** After a draw, the keyboard back on a field's handle in its place, or on its box among the fields. */
    function focusPivot(field: string, zone: PivotZone | 'fields') {
        requestAnimationFrame(() => {
            const target =
                zone === 'fields'
                    ? element.querySelector(`[data-pivot-field="${cssEscape(field)}"] input`)
                    : element.querySelector(`[data-pivot-zone="${zone}"] [data-pivot-item="${cssEscape(field)}"] [role="button"]`);
            (target as HTMLElement | null)?.focus();
        });
    }

    /** What the status bar counts. */
    function statusOf(rows: ResolvedRows<T>): StatusContext<T> {
        const selection = models.selection;
        const selected = Array.isArray(selection) ? selection.length : selection === null || selection === undefined ? 0 : 1;
        const total = mode() === 'local' ? (current.value ?? []).length : rows.total;
        return { total, filtered: rows.total, selected, rows: rows.all, range: rangeTotals() };
    }

    /** The cell in the tab order: the one the keyboard was on, or the first. */
    function tabCell(lines: ViewContext<T>['lines']): { index: number; key: string } | undefined {
        const keys = columnsNow().map((column) => column.key);
        const first = lines.find((line) => line.kind === 'row');
        if (!first || !keys.length) return undefined;
        if (cellAt && keys.includes(cellAt.key) && lines.some((line) => line.kind === 'row' && line.index === cellAt!.index)) return cellAt;
        return { index: (first as { index: number }).index, key: keys[0]! };
    }

    function csv(options: DataGridExportOptions = {}): string {
        const columns = tableColumns(current, withShared());
        const rows = rowsNow();
        const scope = options.scope ?? 'all';
        const selection = models.selection;
        const chosen = (options.rows as T[] | undefined) ?? (scope === 'page' ? rows.page : scope === 'selection' ? ((Array.isArray(selection) ? selection : selection ? [selection] : []) as T[]) : rows.all);
        const text = toCSV(chosen, columns, options);
        return options.bom ? `\ufeff${text}` : text;
    }

    function xlsx(options: DataGridXlsxOptions & Pick<DataGridExportOptions, 'scope' | 'rows'>): Uint8Array {
        const rows = rowsNow();
        const scope = options.scope ?? 'all';
        const selection = models.selection;
        const chosen = (options.rows as T[] | undefined) ?? scope === 'page' ? rows.page : scope === 'selection' ? ((Array.isArray(selection) ? selection : selection ? [selection] : []) as T[]) : rows.all;
        return toXlsx(chosen, tableColumns(current, withShared()), options);
    }

    joinGroup();
    render();
    requestRows();

    const handle: DataGridHandle<T> = {
        element,
        update(next) {
            const wasGroup = current.group;
            // What the reader chose (a pivot, a density, a grouping, the values worked out) stands until the host
            // hands in something new for it: a host that re-sends everything it has must not undo the reader.
            const given = { ...next } as Record<string, unknown>;
            for (const name of READER_CHOICES) {
                if (!(name in given)) continue;
                if (given[name] === hostGave[name]) delete given[name];
                else hostGave[name] = given[name];
            }
            next = given as typeof next;
            own = { ...own, ...next };
            current = pivoted(own);
            // The rows may have changed in place, under the same array.
            forget();
            const changedModels = pickModels(next);
            if (Object.keys(changedModels).length) models = { ...models, ...changedModels };
            // A filter the host changed is applied as one the reader typed: reported, and
            // asked of the server. Compared by content, since a host may hand back the
            // same object with a value changed inside it, or the filters it already had.
            if ('filters' in changedModels && filtersKey(models.filters) !== filtersKey(applied)) applyFilters(models.filters);
            if (current.group !== wasGroup) joinGroup();
            if (!current.unstyled && current.paginator) loadStyle(paginatorStyle.name, paginatorStyle.css, styleOptions());
            if (!current.unstyled && (current.columnsDrawer || current.dictionaryDrawer)) drawerStyles();
            if ('value' in next || 'dataSource' in next || 'lazy' in next) {
                if (current.dataSource) requestSource();
            }
            if (clampPage()) return;
            render();
        },
        state: () => ({ ...models }),
        refresh() {
            forget();
            render();
        },
        reload: requestSource,
        scrollToIndex,
        startEdit: (index, key) => startEdit(index, key),
        stopEdit(cancel) {
            if (!cancel) return commitEdit();
            cancelEdit();
            return true;
        },
        focusCell: moveTo,
        selectRange(anchor, focus) {
            setRange(anchor, focus ?? anchor);
        },
        clearRange: () => setRange(null),
        getRange() {
            if (!range) return null;
            return { rows: range.box.rows.map((index) => rowsNow().offset + index), keys: [...range.box.keys], values: boxValues(range.box) };
        },
        toXlsx: (options = {}) => xlsx(options),
        openSidePanel(panel) {
            showPanel(panel);
        },
        openColumnsDrawer(tab = 'visible') {
            if (tab === false) closeDrawer();
            else openDrawer(tab);
        },
        exportExcel(options = {}) {
            if (typeof document === 'undefined') return;
            const blob = new Blob([xlsx(options) as BlobPart], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = options.filename ?? 'table.xlsx';
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url));
        },
        expandAll() {
            if (current.treeData) {
                const keyOf = (row: T, path: string) => treeKey(current, row, path);
                change({ expandedTree: treeKeys((current.value ?? []) as T[], childrenOf(current.treeData), keyOf) });
            } else if (current.groupBy) change({ collapsedGroups: [] });
        },
        collapseAll() {
            if (current.treeData) change({ expandedTree: [] });
            else if (current.groupBy) change({ collapsedGroups: groupKeys(rowsNow().page, groupFields(current.groupBy)) });
        },
        undo: () => replay(false),
        redo: () => replay(true),
        toCSV: csv,
        exportCSV(options = {}) {
            if (typeof document === 'undefined') return;
            const text = csv({ ...options, bom: false });
            const blob = new Blob([options.bom === false ? '' : '\ufeff', text], { type: 'text/csv;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = options.filename ?? 'table.csv';
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url));
        },
        destroy() {
            clearTimeout(filterTimer);
            if (scrollFrame) cancelAnimationFrame(scrollFrame);
            watcher?.disconnect();
            stopGroup?.();
            tableBars.destroy();
            chooserBars.destroy();
            tooltips.destroy();
            chooser.destroy();
            filterOverlay.destroy();
            stopPointer?.();
            columnMenu.destroy();
            cellMenu.destroy();
            infoOverlay.destroy();
            drawerTrap?.deactivate();
            dictionaryTrap?.deactivate();
            sideTrap?.deactivate();
            stackWatch?.disconnect();
            destroyed = true;
            modeSelects.forEach((select) => select?.destroy());
            datePickers.forEach((picker) => picker?.destroy());
            rangePickers.forEach((picker) => picker?.destroy());
            releaseDateEditors();
            howSelects.forEach(({ select }) => select.destroy());
            pageSize?.destroy();
            root.clear();
        }
    };
    // A host that binds the models hears what was restored, so its bindings follow.
    if (kept) queueMicrotask(() => {
        if (destroyed) return;
        current.on?.change?.({ ...models });
        if (kept.size !== undefined) emit('size-change', { size: kept.size ?? undefined });
        if (kept.layout) emit('layout-change', { layout: kept.layout });
    });
    return handle;
}

/** What the reader can choose from the grid's own tools, as well as the host from its props. */
const READER_CHOICES = ['pivot', 'size', 'layout', 'groupBy', 'aggregates'] as const;

/** The models a grid keeps between visits, and how close its rows sit. */
const KEPT = ['columnLayout', 'sortField', 'sortOrder', 'multiSortMeta', 'rows'] as const;
const stateName = (key: string) => `vitral:datagrid:${key}`;

function readState(key: string | undefined): { models: Partial<DataGridModels>; size?: 'small' | 'large' | null; layout?: 'table' | 'cards' } | null {
    if (!key || typeof localStorage === 'undefined') return null;
    try {
        const stored = JSON.parse(localStorage.getItem(stateName(key)) ?? 'null') as Record<string, unknown> | null;
        if (!stored || typeof stored !== 'object') return null;
        const models = Object.fromEntries(KEPT.filter((name) => stored[name] !== undefined).map((name) => [name, stored[name]])) as Partial<DataGridModels>;
        const layout = stored.layout === 'cards' || stored.layout === 'table' ? stored.layout : undefined;
        return { models, size: 'size' in stored ? ((stored.size as 'small' | 'large' | null) ?? null) : undefined, layout };
    } catch {
        // Storage refused (a private window) or a value no longer read: start from the values handed in.
        return null;
    }
}

function writeState(key: string, models: DataGridModels, size: 'small' | 'large' | undefined, layout: 'table' | 'cards' | undefined) {
    if (typeof localStorage === 'undefined') return;
    try {
        localStorage.setItem(stateName(key), JSON.stringify({ ...Object.fromEntries(KEPT.map((name) => [name, models[name]])), size: size ?? null, ...(layout ? { layout } : {}) }));
    } catch {
        // Full or refused: the arrangement holds for this visit only.
    }
}

/** The configuration a pivot asks for: its rows and columns in place of the ones handed in, none of them to edit. */
const ABOUT = ['description', 'formula', 'kind', 'source', 'notes'] as const;
// The columns as the dictionary fills them, kept while neither changes, so a column stays the same object between draws.
const describedCache = new WeakMap<object, { dictionary: object; aggregates?: object; defaults?: object; numbers?: DataGridConfig['rowNumbers']; columns: DataGridColumn<any>[] }>();
// The column `rowNumbers` puts first, held to the left edge: the same object every draw, so its key and width hold.
const ROW_NUMBER_COLUMN: DataGridColumn = { key: 'row-number', header: '#', rowNumber: true, align: 'right', pinned: 'left', toggleable: false, exportable: false };
const rowNumberColumn = <T,>(given: NonNullable<DataGridConfig<T>['rowNumbers']>): DataGridColumn<T> =>
    (given === true ? ROW_NUMBER_COLUMN : { ...ROW_NUMBER_COLUMN, ...given, rowNumber: true }) as DataGridColumn<T>;
const NO_DICTIONARY: Record<string, DataGridColumnAbout> = {};

/** The columns with what the grid's `dictionary` says of each filled in where the column says nothing itself. */
function described<T>(config: DataGridConfig<T>): DataGridConfig<T> {
    const { columns, aggregates, columnDefaults } = config;
    const dictionary = config.dictionary ?? NO_DICTIONARY;
    // The rows' numbers stand first, unless a column of the host's own already shows them.
    const numbers = (!!config.rowNumbers && !!columns && !columns.some((column) => column.rowNumber) && config.rowNumbers) || undefined;
    if ((dictionary === NO_DICTIONARY && !aggregates && !columnDefaults && !numbers) || !columns) return config;
    const cached = describedCache.get(columns);
    if (cached?.dictionary === dictionary && cached.aggregates === aggregates && cached.defaults === columnDefaults && cached.numbers === numbers) return { ...config, columns: cached.columns };
    const defaults = Object.entries(columnDefaults ?? {}) as [keyof DataGridColumn<T>, unknown][];
    const fill = (list: DataGridColumn<T>[]): DataGridColumn<T>[] =>
        list.map((column) => {
            if (column.columns) return { ...column, columns: fill(column.columns) };
            const name_ = String(column.key ?? column.field ?? '');
            const about = dictionary[name_];
            // The reader's pick of how the values are worked out, over the column's own.
            const picked = !!aggregates && name_ in aggregates;
            const how = picked ? aggregates![name_] : undefined;
            const plain = defaults.length > 0 && !column.selectionMode && !column.expander && !column.rowEditor && !column.rowDrag && !column.rowNumber;
            if (!about && !picked && !plain) return column;
            const out = { ...column } as Record<string, unknown>;
            if (about) for (const name of ABOUT) if (out[name] === undefined && about[name] !== undefined) out[name] = about[name];
            if (plain) for (const [name, value] of defaults) if (out[name] === undefined) out[name] = value;
            if (picked) out.aggregate = how ?? undefined;
            return out as DataGridColumn<T>;
        });
    const filled = numbers ? [rowNumberColumn(numbers), ...fill(columns)] : fill(columns);
    describedCache.set(columns, { dictionary, aggregates, defaults: columnDefaults, numbers, columns: filled });
    return { ...config, columns: filled };
}

function pivoted<T>(raw: DataGridConfig<T>): DataGridConfig<T> {
    const config = described(raw);
    if (!config.pivot || config.pivot.enabled === false) return config;
    const { rows, columns } = pivotOf((config.value ?? []) as T[], config.pivot, (config.columns ?? []) as DataGridColumn<T>[], config.locale?.code);
    return { ...config, value: rows as T[], columns: columns as DataGridColumn<T>[], dataKey: PIVOT_KEY, groupBy: undefined, treeData: undefined };
}

const pickModels = (config: Partial<DataGridConfig>): Partial<DataGridModels> => {
    const out: Partial<DataGridModels> = {};
    for (const key of ['first', 'rows', 'sortField', 'sortOrder', 'multiSortMeta', 'filters', 'selection', 'columnLayout', 'collapsedGroups', 'expandedRows', 'expandedTree'] as const) {
        if (config[key] !== undefined) (out as Record<string, unknown>)[key] = config[key];
    }
    return out;
};

const cloneFilters = (filters?: FilterMeta | null): FilterMeta =>
    Object.fromEntries(Object.entries(filters ?? {}).map(([key, value]) => [key, isComposite(value) ? { ...value, constraints: value.constraints.map((c) => ({ ...c })) } : { ...value }]));

/** Filters as text, to tell whether two sets of them filter the same. */
const filtersKey = (filters: FilterMeta): string => JSON.stringify(filters ?? {});

/** `CSS.escape` where there is one, and a good enough escape where there is not. */
const cssEscape = (value: string): string => (typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(value) : value.replace(/["\\]/g, '\\$&'));

/** How many values a list filter draws at once; a search finds the rest. */
const LIST_LIMIT = 200;

/** A filter panel being worked in. */
interface FilterDraft {
    key: string;
    /** Drawn in the side bar's filters panel rather than hanging from the header. */
    inline?: boolean;
    kind: FilterKind;
    modes: string[];
    operator: 'and' | 'or';
    matchModes: [string, string];
    texts: [string, string];
    search: string;
    /** A list filter's values, their labels, the ones ticked and the ones drawn, by place. */
    options: unknown[];
    labels: string[];
    checked: Set<number>;
    shown: number[];
}

/** A day as a date input writes it, `yyyy-mm-dd`, which is how a date condition's text is kept. */
const isoText = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

function isoDate(text: string): Date | null {
    const match = text.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    return match ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : null;
}
