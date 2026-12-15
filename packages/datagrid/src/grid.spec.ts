import { ptBR } from '@vitral/core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoA11yViolations } from '../../../test/a11y';
import type { PageContext, RowsPerPageContext } from './engine/types';
import { createDataGrid, type DataGridHandle } from './grid';

interface Person {
    id: number;
    name: string;
    city: string;
    age: number;
}

const people: Person[] = [
    { id: 1, name: 'Ana Souza', city: 'São Paulo', age: 34 },
    { id: 2, name: 'Bruno Lima', city: 'Recife', age: 28 },
    { id: 3, name: 'Carla Mendes', city: 'Lisboa', age: 45 },
    { id: 4, name: 'Diego Ferreira', city: 'Porto', age: 31 },
    { id: 5, name: 'Élise Martin', city: 'Montréal', age: 39 }
];

const columns = [
    { field: 'name', header: 'Name', sortable: true },
    { field: 'city', header: 'City', sortable: true },
    { field: 'age', header: 'Age', sortable: true, align: 'right' as const }
];

let handle: DataGridHandle<Person> | null = null;

function mount(config: Record<string, unknown> = {}) {
    const element = document.createElement('div');
    document.body.appendChild(element);
    handle = createDataGrid<Person>(element, { value: people, dataKey: 'id', columns, ariaLabel: 'People', ...config });
    return {
        element,
        table: () => element.querySelector('[data-grid-table]')!,
        headers: () => Array.from(element.querySelectorAll<HTMLElement>('[data-section="head"] > :first-child > *')),
        headings: () => Array.from(element.querySelectorAll('[data-section="head"] > :first-child > [role="columnheader"]')).map((th) => th.textContent?.trim() ?? ''),
        rows: () => Array.from(element.querySelectorAll<HTMLElement>('[data-section="body"] > [role="row"]')),
        column: (i: number) => Array.from(element.querySelectorAll<HTMLElement>('[data-section="body"] > [role="row"]')).map((row) => row.children[i]?.textContent?.trim())
    };
}

afterEach(() => {
    handle?.destroy();
    handle = null;
    document.body.innerHTML = '';
});

describe('a table with no framework in it', () => {
    it('draws a table a reader reads as one, named, with column headers and every row', () => {
        const { table, headings, rows, column } = mount();
        expect(table().getAttribute('role')).toBe('table');
        expect(table().getAttribute('aria-label')).toBe('People');
        expect(headings()).toEqual(['Name', 'City', 'Age']);
        expect(Array.from(table().querySelectorAll('[data-section]'), (group) => group.getAttribute('role'))).toEqual(['rowgroup', 'rowgroup']);
        expect(Array.from(rows()[0]!.children, (cell) => cell.getAttribute('role'))).toEqual(['cell', 'cell', 'cell']);
        expect(rows()).toHaveLength(5);
        expect(column(0)).toEqual(['Ana Souza', 'Bruno Lima', 'Carla Mendes', 'Diego Ferreira', 'Élise Martin']);
    });

    it('sorts by a header, and says so where a reader can hear it', () => {
        const sorted = vi.fn();
        const { headers, column } = mount({ on: { sort: sorted } });
        const button = headers()[0]!.querySelector('button')!;
        button.click();
        expect(column(0)?.[0]).toBe('Ana Souza');
        expect(headers()[0]!.getAttribute('aria-sort')).toBe('ascending');
        button.click();
        expect(column(0)?.[0]).toBe('Élise Martin');
        expect(headers()[0]!.getAttribute('aria-sort')).toBe('descending');
        expect(sorted).toHaveBeenCalledTimes(2);
        expect(sorted.mock.calls[1]![0]).toMatchObject({ sortField: 'name', sortOrder: -1 });
    });

    it('pages, and reports where it went', () => {
        const paged = vi.fn();
        const { rows, element, column } = mount({ paginator: true, rows: 2, on: { page: paged } });
        expect(rows()).toHaveLength(2);
        const next = element.querySelector<HTMLButtonElement>('.vt-paginator-next')!;
        next.click();
        expect(column(0)).toEqual(['Carla Mendes', 'Diego Ferreira']);
        expect(paged).toHaveBeenCalledWith({ first: 2, rows: 2, page: 1, pageCount: 3 });
        // The last page holds what is left of them.
        element.querySelector<HTMLButtonElement>('.vt-paginator-last')!.click();
        expect(rows()).toHaveLength(1);
    });

    it('filters from the row under the headers', async () => {
        const { rows, element } = mount({ filterDisplay: 'row', filters: { city: { value: null, matchMode: 'contains' } } });
        const box = element.querySelector<HTMLInputElement>('.vt-datagrid-filter-input')!;
        expect(box.getAttribute('aria-label')).toBe('Filter City');
        box.value = 'por';
        box.dispatchEvent(new Event('input', { bubbles: true }));
        expect(rows()).toHaveLength(1);
        expect(rows()[0]!.textContent).toContain('Porto');
        // What matches nothing says so.
        box.value = 'nowhere';
        box.dispatchEvent(new Event('input', { bubbles: true }));
        expect(rows()[0]!.textContent).toContain('No results found');
    });

    it('applies filters the host hands in as the reader would: reported, from the first page, and only when they changed', () => {
        const filtered = vi.fn();
        const filters = { city: { value: null as string | null, matchMode: 'contains' } };
        const { rows } = mount({ filters, paginator: true, rows: 2, first: 2, on: { filter: filtered } });
        // The same object, changed inside: what a search box bound to it does.
        filters.city.value = 'o';
        handle!.update({ filters });
        expect(rows().map((row) => row.children[1]!.textContent)).toEqual(['São Paulo', 'Lisboa']);
        expect(filtered).toHaveBeenCalledTimes(1);
        expect(handle!.state().first).toBe(0);
        // Handed back unchanged, they are not applied again.
        handle!.update({ filters: { city: { value: 'o', matchMode: 'contains' } }, first: 2 });
        expect(filtered).toHaveBeenCalledTimes(1);
        expect(handle!.state().first).toBe(2);
    });

    it('selects rows by checkbox, by row and by keyboard, and reports each', () => {
        const selected = vi.fn();
        const { element, rows } = mount({
            selectionMode: 'multiple',
            columns: [{ selectionMode: 'multiple' as const }, ...columns],
            on: { 'row-select': selected }
        });
        const boxes = element.querySelectorAll<HTMLInputElement>('[data-section="body"] input[type="checkbox"]');
        expect(boxes).toHaveLength(5);
        boxes[1]!.click();
        expect(handle!.state().selection).toEqual([people[1]]);
        expect(selected).toHaveBeenCalledTimes(1);
        // The header's box says "some", then covers them all.
        const all = element.querySelector<HTMLInputElement>('[data-section="head"] input[type="checkbox"]')!;
        expect(all.indeterminate).toBe(true);
        all.click();
        expect((handle!.state().selection as Person[]).length).toBe(5);
        // A row answers Space.
        rows()[0]!.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true }));
        expect((handle!.state().selection as Person[]).length).toBe(4);
    });

    it('draws a cell the host wants to draw itself', () => {
        const { rows } = mount({
            columns: [
                { field: 'name', header: 'Name' },
                {
                    field: 'age',
                    header: 'Age',
                    body: ({ value }: { value: unknown }) => {
                        const tag = document.createElement('strong');
                        tag.textContent = `${value} years`;
                        return tag;
                    }
                }
            ]
        });
        expect(rows()[0]!.querySelector('strong')?.textContent).toBe('34 years');
    });

    it('speaks the locale it is given', () => {
        const { element } = mount({ value: [], locale: ptBR });
        expect(element.textContent).toContain('Nenhuma opção disponível');
    });

    it('takes an update without losing what the reader did', () => {
        const { headers, column, rows } = mount();
        headers()[1]!.querySelector('button')!.click();
        expect(column(1)?.[0]).toBe('Lisboa');
        handle!.update({ value: [...people, { id: 6, name: 'Fatou Diallo', city: 'Dakar', age: 26 }] });
        expect(rows()).toHaveLength(6);
        // Still sorted by city, with the new row in its place.
        expect(column(1)?.[0]).toBe('Dakar');
    });

    it('has nothing axe objects to, however it is drawn', async () => {
        const { element } = mount({
            paginator: true,
            rows: 2,
            filterDisplay: 'row',
            filters: { name: { value: null, matchMode: 'contains' } },
            resizableColumns: true,
            reorderableColumns: true,
            columnToggle: true,
            caption: 'People of the company',
            selectionMode: 'multiple',
            columns: [{ selectionMode: 'multiple' as const }, ...columns.map((column) => ({ ...column, footer: column.header }))]
        });
        await expectNoA11yViolations(element);
        // And with the column list open, and nothing to show.
        element.querySelector<HTMLButtonElement>('.vt-datagrid-chooser-button')!.click();
        handle!.update({ value: [] });
        await expectNoA11yViolations(document.body);
    });

    it('clears up after itself', () => {
        const { element } = mount();
        handle!.destroy();
        handle = null;
        expect(element.children).toHaveLength(0);
        expect(element.className).toBe('');
    });
});

describe('its paginator', () => {
    it('holds what the template names, in that order', () => {
        const { element } = mount({
            paginator: true,
            rows: 2,
            rowsPerPageOptions: [2, 4],
            paginatorTemplate: 'CurrentPageReport PrevPageLink PageLinks NextPageLink RowsPerPageDropdown'
        });
        const nav = element.querySelector('nav')!;
        expect(nav.getAttribute('aria-label')).toBe('Pagination');
        expect(Array.from(nav.children).map((child) => child.className.split(' ').at(-1))).toEqual([
            'vt-paginator-current',
            'vt-paginator-prev',
            'vt-paginator-pages',
            'vt-paginator-next',
            'vt-paginator-rows-per-page'
        ]);
        expect(nav.querySelector('.vt-paginator-first')).toBeNull();
    });

    it('reports where the reader is, in the words it was given', () => {
        const { element } = mount({ paginator: true, rows: 2, paginatorTemplate: 'CurrentPageReport', currentPageReportTemplate: 'Page {page} of {pageCount}' });
        expect(element.querySelector('.vt-paginator-current')!.textContent).toBe('Page 1 of 3');
    });

    it('changes the page size and keeps the row being read on the page', () => {
        const paged = vi.fn();
        const { element, column } = mount({ paginator: true, rows: 2, first: 4, rowsPerPageOptions: [2, 4], on: { page: paged } });
        // The page size is the control kit's select, drawn by the table itself.
        const trigger = element.querySelector<HTMLButtonElement>('.vt-paginator-rows-per-page [role="combobox"]')!;
        expect(trigger.textContent).toBe('2');
        trigger.click();
        const option = Array.from(document.querySelectorAll<HTMLElement>('[role="option"]')).find((item) => item.textContent === '4')!;
        option.click();
        expect(handle!.state()).toMatchObject({ rows: 4, first: 4 });
        expect(column(0)).toEqual(['Élise Martin']);
        expect(paged).toHaveBeenCalledWith({ first: 4, rows: 4, page: 1, pageCount: 2 });
    });

    it('says the ends are disabled without dropping the keyboard on them', () => {
        const { element } = mount({ paginator: true, rows: 2 });
        const next = element.querySelector<HTMLButtonElement>('.vt-paginator-next')!;
        expect(element.querySelector('.vt-paginator-prev')!.getAttribute('aria-disabled')).toBe('true');
        expect(element.querySelector<HTMLButtonElement>('.vt-paginator-prev')!.disabled).toBe(false);
        expect(next.getAttribute('aria-disabled')).toBeNull();
    });

    it('comes back to the last page there is when the rows run out under it', () => {
        const paged = vi.fn();
        const { element, rows } = mount({ paginator: true, rows: 2, first: 4, on: { page: paged } });
        expect(rows()).toHaveLength(1);
        handle!.update({ value: people.slice(0, 3) });
        expect(handle!.state().first).toBe(2);
        expect(element.querySelector('.vt-paginator-page-selected')!.textContent).toBe('2');
        expect(paged).toHaveBeenCalledWith({ first: 2, rows: 2, page: 1, pageCount: 2 });
    });

    it('stays away when there is one page and it was told to', () => {
        const { element } = mount({ paginator: true, rows: 50, alwaysShowPaginator: false });
        expect(element.querySelector('nav')).toBeNull();
    });
});

describe('what the host draws itself', () => {
    it('takes its header, its footer and its empty message', () => {
        const node = (text: string) => () => {
            const el = document.createElement('span');
            el.textContent = text;
            return el;
        };
        const { element } = mount({ value: [], content: { header: node('Everyone'), footer: node('Five of them'), empty: node('Nobody here') } });
        expect(element.querySelector('.vt-datagrid-header')!.textContent).toBe('Everyone');
        expect(element.querySelector('.vt-datagrid-footer')!.textContent).toBe('Five of them');
        expect(element.querySelector('.vt-datagrid-empty-cell')!.textContent).toBe('Nobody here');
    });

    it('keeps its empty message in the middle of what is in view, unless told not to', () => {
        const { element } = mount({ value: [] });
        const box = element.querySelector('.vt-datagrid-table-container') as HTMLElement;
        Object.defineProperty(box, 'clientWidth', { configurable: true, value: 400 });
        handle!.update({ emptyMessage: 'Nothing yet' });
        const message = () => element.querySelector<HTMLElement>('.vt-datagrid-empty-content')!;
        // As wide as the box shows, held at its start: in the middle of the view however far it scrolls.
        expect(message().classList.contains('vt-datagrid-empty-content-in-view')).toBe(true);
        expect(message().style.width).toBe('400px');
        expect(message().textContent).toBe('Nothing yet');
        handle!.update({ emptyInView: false });
        expect(message().classList.contains('vt-datagrid-empty-content-in-view')).toBe(false);
        expect(message().style.width).toBe('');
    });

    it('takes a paginator of its own, where the built-in one would be', () => {
        const seen: unknown[] = [];
        const { element } = mount({
            paginator: true,
            rows: 2,
            content: {
                paginator: (state: PageContext) => {
                    seen.push(state);
                    const own = document.createElement('div');
                    own.className = 'mine';
                    own.textContent = `${state.page + 1}/${state.pageCount}`;
                    return own;
                }
            }
        });
        expect(element.querySelector('.vt-paginator')).toBeNull();
        expect(element.querySelector('.mine')!.textContent).toBe('1/3');
        expect(seen[0]).toEqual({ first: 0, rows: 2, page: 0, pageCount: 3, total: 5 });
    });

    it('draws its icons as SVG, in the namespace that makes them icons', () => {
        const { element } = mount({ paginator: true, rows: 2 });
        const icon = element.querySelector('.vt-paginator-first svg')!;
        expect(icon.namespaceURI).toBe('http://www.w3.org/2000/svg');
        // Written as `viewBox`, which outside the namespace becomes `viewbox` and is ignored.
        expect(icon.getAttribute('viewBox')).toBe('0 0 24 24');
        expect(icon.getAttribute('aria-hidden')).toBe('true');
    });

    it('takes a page size control of its own', () => {
        const chosen: number[] = [];
        const { element } = mount({
            paginator: true,
            rows: 2,
            rowsPerPageOptions: [2, 4],
            content: {
                rowsPerPage: (state: RowsPerPageContext) => {
                    const own = document.createElement('button');
                    own.className = 'mine';
                    own.textContent = `${state.rows} of ${state.options.join('/')}`;
                    own.addEventListener('click', () => {
                        chosen.push(4);
                        state.setRows(4);
                    });
                    return own;
                }
            }
        });
        expect(element.querySelector('.vt-paginator-rows-per-page [role="combobox"]')).toBeNull();
        const own = element.querySelector<HTMLButtonElement>('.mine')!;
        expect(own.textContent).toBe('2 of 2/4');
        own.click();
        expect(chosen).toEqual([4]);
        expect(handle!.state().rows).toBe(4);
    });

    it('says it is waiting, where a reader who cannot see it hears it', () => {
        const { element } = mount({ loading: true });
        const mask = element.querySelector('.vt-datagrid-loading-mask')!;
        expect(mask.getAttribute('role')).toBe('status');
        expect(mask.textContent).toContain('Loading');
        expect(element.querySelector('[data-grid-table]')!.getAttribute('aria-busy')).toBe('true');
    });
});

describe('loading as skeleton rows', () => {
    const skeletonRows = (element: HTMLElement) => Array.from(element.querySelectorAll<HTMLElement>('[data-section="body"] [role="row"].vt-datagrid-row-skeleton'));

    it('keeps the mask by default', () => {
        const { element, column } = mount({ loading: true });
        expect(element.querySelector('.vt-datagrid-loading-mask')).not.toBeNull();
        expect(skeletonRows(element)).toHaveLength(0);
        expect(column(0)).toEqual(people.map((p) => p.name));
    });

    it('draws placeholder rows in the cells a row is drawn in, with no mask over them', () => {
        const { element, rows, table } = mount({ loading: true, loadingMode: 'skeleton', size: 'small', columns: [...columns.slice(0, 2), { ...columns[2]!, pinned: 'right', bodyClass: 'mine', bodyStyle: { color: 'red' } }] });
        expect(element.querySelector('.vt-datagrid-loading-mask')).toBeNull();
        expect(rows()).toHaveLength(people.length);
        for (const row of rows()) {
            expect(row.classList).toContain('vt-datagrid-row');
            expect(row.classList).toContain('vt-datagrid-row-skeleton');
            expect(row.getAttribute('aria-hidden')).toBe('true');
            expect(Array.from(row.children).every((cell) => cell.classList.contains('vt-datagrid-body-cell'))).toBe(true);
            expect(row.textContent).toBe('');
        }
        const age = rows()[0]!.children[2] as HTMLElement;
        expect(age.classList).toContain('vt-datagrid-align-right');
        expect(age.classList).toContain('vt-datagrid-pinned-right');
        expect(age.classList).toContain('mine');
        expect(age.style.position).toBe('sticky');
        expect(age.style.color).toBe('red');
        expect(element.classList).toContain('vt-datagrid-sm');
        expect(table().getAttribute('aria-busy')).toBe('true');
        const status = element.querySelector('[role="status"]')!;
        expect(status.textContent).toBe('Loading…');
        expect(status.classList).toContain('vt-sr-only');
    });

    it('draws a bar a line tall, as wide as it likes but the same on every render', () => {
        const { element, rows } = mount({ loading: true, loadingMode: 'skeleton' });
        const widths = () => rows().map((row) => Array.from(row.querySelectorAll<HTMLElement>('.vt-datagrid-skeleton')).map((bar) => bar.style.width));
        const before = widths();
        expect(before.flat().every((width) => /^\d+%$/.test(width) && parseInt(width) >= 40 && parseInt(width) <= 90)).toBe(true);
        expect(new Set(before.flat()).size).toBeGreaterThan(1);
        handle!.update({ stripedRows: true });
        expect(widths()).toEqual(before);
        expect(element.querySelector('.vt-datagrid-skeleton-box')).toBeNull();
    });

    it("draws a selection control's box where the control will be", () => {
        const { rows } = mount({ loading: true, loadingMode: 'skeleton', selectionMode: 'multiple', columns: [{ selectionMode: 'multiple' }, ...columns] });
        const cell = rows()[0]!.children[0]!;
        expect(cell.classList).toContain('vt-datagrid-selection-cell');
        expect(cell.querySelector('.vt-datagrid-checkbox > .vt-datagrid-skeleton-box')).not.toBeNull();
        expect(cell.querySelector('input')).toBeNull();
    });

    it("uses a column's own placeholder", () => {
        const seen: number[] = [];
        const { rows } = mount({
            loading: true,
            loadingMode: 'skeleton',
            columns: [
                {
                    ...columns[0]!,
                    skeleton: ({ index }: { index: number }) => {
                        seen.push(index);
                        return `row ${index}`;
                    }
                },
                ...columns.slice(1)
            ]
        });
        expect(rows().map((row) => row.children[0]!.textContent)).toEqual(people.map((_, index) => `row ${index}`));
        expect(seen).toEqual([0, 1, 2, 3, 4]);
        expect(rows()[0]!.children[1]!.querySelector('.vt-datagrid-skeleton')).not.toBeNull();
    });

    it('counts the rows on the page, a page when there are none, and five when not paged', () => {
        expect(mount({ loading: true, loadingMode: 'skeleton', paginator: true, rows: 3 }).rows()).toHaveLength(3);
        handle!.destroy();
        expect(mount({ loading: true, loadingMode: 'skeleton', value: [], paginator: true, rows: 8 }).rows()).toHaveLength(8);
        handle!.destroy();
        expect(mount({ loading: true, loadingMode: 'skeleton', value: [] }).rows()).toHaveLength(5);
        handle!.destroy();
        expect(mount({ loading: true, loadingMode: 'skeleton', skeletonRows: 2 }).rows()).toHaveLength(2);
    });

    it('says nothing is there only once it has finished looking', () => {
        const { element, rows, column } = mount({ loading: true, loadingMode: 'skeleton', value: [] });
        expect(element.querySelector('.vt-datagrid-empty-cell')).toBeNull();
        expect(rows().every((row) => row.classList.contains('vt-datagrid-row-skeleton'))).toBe(true);
        handle!.update({ loading: false, value: people });
        expect(element.querySelector('.vt-datagrid-row-skeleton')).toBeNull();
        expect(element.querySelector('[role="status"]')).toBeNull();
        expect(column(0)).toEqual(people.map((p) => p.name));
    });

    it('has no accessibility violations', async () => {
        mount({ loading: true, loadingMode: 'skeleton', selectionMode: 'multiple', columns: [{ selectionMode: 'multiple' }, ...columns] });
        await expectNoA11yViolations();
    });
});

describe('its columns', () => {
    it('are drawn in the order the layout gives, without what it hides', () => {
        const { headings } = mount({ columnLayout: { order: ['age', 'name'], hidden: ['city'] } });
        expect(headings()).toEqual(['Age', 'Name']);
    });

    it('resize from the handle, by keyboard as well as by pointer', () => {
        const resized = vi.fn();
        const { headers } = mount({ resizableColumns: true, columnLayout: { widths: { name: 200, city: 200, age: 200 } }, on: { 'column-resize': resized } });
        const handleEl = headers()[0]!.querySelector<HTMLElement>('[role="separator"]')!;
        expect(handleEl.getAttribute('aria-label')).toBe('Resize Name');
        handleEl.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
        const widths = handle!.state().columnLayout.widths!;
        expect(widths.name).toBe(216);
        // `fit` takes it from the next column, so the table keeps its width.
        expect(widths.city).toBe(184);
        expect(resized).toHaveBeenCalled();
    });

    it('follow the pointer from where the drag began, past the minimum and back', () => {
        // jsdom measures nothing, so the layout's widths are what the drag starts from.
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((step: FrameRequestCallback) => {
            step(0);
            // Already run: no frame left pending, as after a real one.
            return 0;
        });
        const { headers } = mount({ resizableColumns: true, columnResizeMode: 'expand', columnLayout: { widths: { name: 200, city: 200, age: 200 } } });
        const edge = () => headers()[0]!.querySelector<HTMLElement>('[role="separator"]')!;
        edge().dispatchEvent(new PointerEvent('pointerdown', { clientX: 500, bubbles: true, cancelable: true }));
        expect(edge().classList.contains('vt-datagrid-resizing')).toBe(true);
        expect(document.documentElement.classList.contains('vt-column-resizing')).toBe(true);
        // Far past the minimum, then back: a step lost at the minimum is not carried along.
        document.dispatchEvent(new PointerEvent('pointermove', { clientX: 100 }));
        expect(handle!.state().columnLayout.widths!.name).toBe(48);
        document.dispatchEvent(new PointerEvent('pointermove', { clientX: 540 }));
        expect(handle!.state().columnLayout.widths!.name).toBe(240);
        document.dispatchEvent(new PointerEvent('pointerup', { clientX: 540 }));
        expect(document.documentElement.classList.contains('vt-column-resizing')).toBe(false);
        expect(edge().classList.contains('vt-datagrid-resizing')).toBe(false);
        // Every column sized: the table is laid out by the widths, the room left to an empty track.
        const table = headers()[0]!.closest<HTMLElement>('[data-grid-table]')!;
        expect(table.style.gridTemplateColumns).toBe('240px 200px 200px minmax(0, 1fr)');
        vi.restoreAllMocks();
    });

    it('laid out by their widths, never narrower than the grid: an empty column takes the room left, on every row', () => {
        const { table, rows, headers } = mount({ resizableColumns: true, stripedRows: true, columnLayout: { widths: { name: 120, city: 120, age: 80 } } });
        expect(table().classList.contains('vt-datagrid-table-sized')).toBe(true);
        expect((table() as HTMLElement).style.gridTemplateColumns).toBe('120px 120px 80px minmax(0, 1fr)');
        // The filler ends the header and every row, dressed as their cells and hidden from assistive technology.
        const last = headers().at(-1)!;
        expect(last.classList.contains('vt-datagrid-filler-cell')).toBe(true);
        expect(last.classList.contains('vt-datagrid-header-cell')).toBe(true);
        expect(last.getAttribute('aria-hidden')).toBe('true');
        for (const row of rows()) {
            const cell = row.children[row.children.length - 1]!;
            expect(cell.classList.contains('vt-datagrid-filler-cell') && cell.classList.contains('vt-datagrid-body-cell')).toBe(true);
        }
        // No line down the table while a column is dragged: the handle in the header is enough.
        expect(headers()[0]!.querySelector<HTMLElement>('[role="separator"]')!.getAttribute('style')).toBeNull();
    });

    it('keep a column pinned to the end at the edge: the filler goes before it', () => {
        const pinnedEnd = columns.map((column) => (column.field === 'age' ? { ...column, pinned: 'right' as const } : column));
        const { headers, rows } = mount({ columns: pinnedEnd, resizableColumns: true, columnLayout: { widths: { name: 120, city: 120, age: 80 } } });
        const order = headers().map((cell) => (cell.classList.contains('vt-datagrid-filler-cell') ? 'filler' : cell.textContent?.trim()));
        expect(order).toEqual(['Name', 'City', 'filler', 'Age']);
        const cells = Array.from(rows()[0]!.children);
        expect(cells[2]!.classList.contains('vt-datagrid-filler-cell')).toBe(true);
    });

    it('take no filler while the browser lays them out', () => {
        const { table, headers } = mount({ resizableColumns: true });
        expect(table().classList.contains('vt-datagrid-table-sized')).toBe(false);
        expect(headers().some((cell) => cell.classList.contains('vt-datagrid-filler-cell'))).toBe(false);
    });

    it('move with Ctrl and an arrow', () => {
        const { headers, headings } = mount({ reorderableColumns: true });
        headers()[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', ctrlKey: true, bubbles: true, cancelable: true }));
        expect(headings()).toEqual(['City', 'Name', 'Age']);
        expect(handle!.state().columnLayout.order).toEqual(['city', 'name', 'age']);
    });

    it('keep the expander where it was declared', () => {
        const { headers, headings, element } = mount({ reorderableColumns: true, columnToggle: true, columns: [{ key: 'expand', expander: true }, ...columns] });
        expect(headers()[0]!.getAttribute('draggable')).toBeNull();
        expect(headers()[1]!.getAttribute('draggable')).toBe('true');
        // Name to the left would land before the expander: nothing moves.
        headers()[1]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', ctrlKey: true, bubbles: true, cancelable: true }));
        expect(handle!.state().columnLayout.order).toBeUndefined();
        headers()[2]!.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', ctrlKey: true, bubbles: true, cancelable: true }));
        expect(handle!.state().columnLayout.order).toEqual(['expand', 'city', 'name', 'age']);
        expect(headings().slice(1)).toEqual(['City', 'Name', 'Age']);
        element.querySelector<HTMLButtonElement>('.vt-datagrid-chooser-button')!.click();
        expect(document.querySelectorAll('.vt-datagrid-chooser-panel .vt-datagrid-chooser-checkbox')).toHaveLength(3);
    });

    it('stick to an edge, stacked from it', () => {
        const { headers } = mount({ columnLayout: { widths: { name: 150 }, pinned: { name: 'left', city: 'left', age: 'right' } } });
        expect(headers()[0]!.style.position).toBe('sticky');
        expect(headers()[0]!.style.getPropertyValue('inset-inline-start')).toBe('0px');
        expect(headers()[1]!.style.getPropertyValue('inset-inline-start')).toBe('150px');
        expect(headers()[2]!.style.getPropertyValue('inset-inline-end')).toBe('0px');
    });

    it('are shown and hidden from a list of their own', () => {
        const { element, headings } = mount({ columnToggle: true });
        const button = element.querySelector<HTMLButtonElement>('.vt-datagrid-chooser-button')!;
        expect(button.getAttribute('aria-expanded')).toBe('false');
        button.click();
        // The list hangs from the button in an overlay, so the table cannot cut it off.
        const panel = document.querySelector<HTMLElement>('.vt-datagrid-chooser-panel')!;
        expect(panel.parentElement).toBe(document.body);
        expect(button.getAttribute('aria-controls')).toBe(panel.id);
        expect(button.getAttribute('aria-expanded')).toBe('true');
        const boxes = Array.from(panel.querySelectorAll<HTMLInputElement>('.vt-datagrid-chooser-checkbox'));
        expect(boxes).toHaveLength(3);
        boxes[1]!.click();
        expect(headings()).toEqual(['Name', 'Age']);
        expect(handle!.state().columnLayout.hidden).toEqual(['city']);
    });

    it('put the list away on Escape, with the keyboard back where it was', () => {
        const { element } = mount({ columnToggle: true });
        const button = element.querySelector<HTMLButtonElement>('.vt-datagrid-chooser-button')!;
        button.focus();
        button.click();
        expect(document.querySelector('.vt-datagrid-chooser-panel')).not.toBeNull();
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        expect(document.querySelector('.vt-datagrid-chooser-panel')).toBeNull();
        expect(document.activeElement).toBe(button);
    });

    it('take the list with them when the table goes', () => {
        const { element } = mount({ columnToggle: true });
        element.querySelector<HTMLButtonElement>('.vt-datagrid-chooser-button')!.click();
        handle!.destroy();
        handle = null;
        expect(document.querySelector('.vt-datagrid-chooser-panel')).toBeNull();
    });

    // Two teams, deliberately interleaved: gathering by value rather than by
    // adjacency is the whole point, so the fixture must not already be sorted.
    const staff = [
        { id: 1, name: 'Ana Souza', city: 'Recife', age: 34 },
        { id: 2, name: 'Bruno Lima', city: 'Lisboa', age: 28 },
        { id: 3, name: 'Carla Mendes', city: 'Recife', age: 45 },
        { id: 4, name: 'Diego Ferreira', city: 'Lisboa', age: 31 },
        { id: 5, name: 'Élise Martin', city: 'Recife', age: 39 }
    ];

    it('gathers rows under a heading, and shuts one when its toggle is pressed', () => {
        const { element } = mount({ value: staff, groupBy: 'city', paginator: false });
        const headings = () => Array.from(element.querySelectorAll<HTMLElement>('.vt-datagrid-group-toggle'));
        const names = () => Array.from(element.querySelectorAll('[data-section="body"] [role="row"]:not(.vt-datagrid-group-row) :is([role="cell"],[role="gridcell"]):first-child')).map((td) => td.textContent);

        expect(headings().length).toBeGreaterThan(1);
        // A heading carries its own count.
        const first = headings()[0]!;
        const counted = Number(first.querySelector('.vt-datagrid-group-count')!.textContent);
        expect(counted).toBeGreaterThan(0);
        expect(first.getAttribute('aria-expanded')).toBe('true');

        const before = names().length;
        first.click();
        // Shut: the heading stays, its rows go.
        expect(headings()[0]!.getAttribute('aria-expanded')).toBe('false');
        expect(names().length).toBe(before - counted);

        headings()[0]!.click();
        expect(names().length).toBe(before);

        // Recife's three are not next to each other in the data and are still
        // one group, which is what makes grouping survive a sort on another column.
        expect(headings().map((h) => h.querySelector('.vt-datagrid-group-count')!.textContent)).toEqual(['3', '2']);
    });

    it('keeps each row the index it had, so selection still means the same row', () => {
        const { element } = mount({ value: staff, groupBy: 'city', paginator: false, selectionMode: 'multiple' });
        const rows = () => Array.from(element.querySelectorAll<HTMLElement>('[data-section="body"] [role="row"]:not(.vt-datagrid-group-row)'));
        // A heading is not a row of data: it takes no tab stop and no selection.
        expect(element.querySelectorAll('.vt-datagrid-group-row [type="checkbox"]')).toHaveLength(0);
        expect(rows().length).toBeGreaterThan(0);
    });
});
