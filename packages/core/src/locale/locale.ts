/**
 * Every string a component shows or announces. Components never hard-code text;
 * they read it from here, so a translation is one object.
 *
 * Placeholders are `{name}`, filled by {@link formatMessage}.
 */
export interface Locale {
    code: string;
    accept: string;
    reject: string;
    cancel: string;
    close: string;
    clear: string;
    apply: string;
    choose: string;
    today: string;
    /** Labels the time of day in a date picker that takes one. */
    time: string;
    /** Label the two times of a date range that takes them. */
    startTime: string;
    endTime: string;
    search: string;
    loading: string;
    on: string;
    off: string;
    emptyMessage: string;
    emptySearchMessage: string;
    emptySelectionMessage: string;
    /** `{count}` */
    selectionMessage: string;
    /** `{count}` */
    searchMessage: string;
    /** `{first}`, `{last}`, `{total}`, `{page}`, `{pageCount}` */
    pageReport: string;
    rowsPerPage: string;
    /** A paginator's typed page and its page-size label. `{count}` */
    pageInput: string;
    pageOfCount: string;
    pageSize: string;
    /** Password strength meter. */
    passwordPrompt: string;
    weak: string;
    medium: string;
    strong: string;
    /** File upload. */
    upload: string;
    /** `{name}`, `{types}` */
    invalidFileType: string;
    /** `{name}`, `{size}` */
    invalidFileSize: string;
    /** `{limit}` */
    invalidFileLimit: string;
    dragDrop: string;
    pending: string;
    completed: string;

    dayNames: string[];
    dayNamesShort: string[];
    dayNamesMin: string[];
    monthNames: string[];
    monthNamesShort: string[];
    firstDayOfWeek: number;
    /** A {@link formatDate} pattern. */
    dateFormat: string;

    /** The scheduler's text. Date patterns are {@link formatDate} patterns. */
    schedule: {
        month: string;
        week: string;
        day: string;
        agenda: string;
        timeline: string;
        allDay: string;
        /** Shown by the agenda when the range has nothing in it. */
        noEvents: string;
        /** A month cell's overflow button. `{count}` */
        more: string;
        /** The overflow button's accessible name. `{count}`, `{date}` */
        moreLabel: string;
        /** An event with no title. */
        untitled: string;
        /** Heads the resource column of a timeline. */
        resources: string;
        /** Names the view switcher. */
        views: string;
        previous: string;
        next: string;
        /** The title of a month. */
        monthTitle: string;
        /** A full date: a day view's title, a cell's name. */
        dayTitle: string;
        /** A day column's header. */
        dayHeader: string;
        /** Each end of a week's title. */
        rangeDate: string;
        /** A title spanning two dates. `{start}`, `{end}` */
        range: string;
        /** When an all-day event happens. `{date}` */
        allDayWhen: string;
        /** When an all-day event spanning days happens. `{start}`, `{end}` */
        allDayRangeWhen: string;
        /** When a timed event happens. `{date}`, `{start}`, `{end}` */
        timedWhen: string;
        /** An event's accessible name. `{title}`, `{when}` */
        eventLabel: string;
        /** An event's accessible name in a resource's row. `{title}`, `{when}`, `{resource}` */
        eventResourceLabel: string;
        /** Marks a recurring event. */
        recurring: string;
        /** Describes the keys on an editable event. */
        eventInstructions: string;
        /** Describes the keys on the grid. */
        gridInstructions: string;
        /** `{title}`, `{when}` */
        eventMoved: string;
        /** `{title}`, `{when}` */
        eventResized: string;
        /** A range picked in the grid. `{when}` */
        selected: string;
        /** Names the current-time line. `{time}` */
        now: string;
        /** Heads the time column. */
        time: string;
    };

    /** The chart's text. */
    chart: {
        noData: string;
        /** A trend line's name in the legend and the tooltip. `{series}` */
        trend: string;
        total: string;
        size: string;
        open: string;
        high: string;
        low: string;
        close: string;
        minimum: string;
        lowerQuartile: string;
        median: string;
        upperQuartile: string;
        maximum: string;
        category: string;
        value: string;
        /** Names the toolbar. */
        toolbar: string;
        zoomIn: string;
        zoomOut: string;
        resetZoom: string;
        /** The drag mode that zooms to a selection. */
        selectZoom: string;
        pan: string;
        download: string;
        downloadSvg: string;
        downloadPng: string;
        downloadCsv: string;
        /** Names the legend. */
        legend: string;
        /** Chart kinds, for the generated summary. */
        types: Record<
            | 'line'
            | 'area'
            | 'bar'
            | 'lollipop'
            | 'scatter'
            | 'bubble'
            | 'heatmap'
            | 'candlestick'
            | 'pie'
            | 'donut'
            | 'radar'
            | 'waterfall'
            | 'rangeBar'
            | 'rangeArea'
            | 'histogram'
            | 'boxPlot'
            | 'stream'
            | 'bullet'
            | 'treemap'
            | 'calendar'
            | 'sunburst'
            | 'radialBar'
            | 'gauge'
            | 'funnel',
            string
        >;
        /** The summary that names a chart. `{type}`, `{count}`, `{names}` */
        summary: string;
        /** One series in the summary. `{name}`, `{count}`, `{min}`, `{max}` */
        seriesSummary: string;
        /** The summary's range of the x axis. `{from}`, `{to}` */
        rangeSummary: string;
        /** Describes the chart's keys. */
        keyboardHelp: string;
        /** Read out when the keyboard lands on a point. `{series}`, `{label}`, `{value}`, `{position}`, `{count}` */
        readout: string;
        /** Read out after a zoom. `{from}`, `{to}` */
        zoomed: string;
        /** Names the hidden data table. `{title}` */
        dataTable: string;
        /** A series toggled off. `{series}` */
        seriesHidden: string;
        seriesShown: string;
        untitled: string;
    };
    /** The conversation's text. */
    chat: {
        /** Names the message log. */
        conversation: string;
        /** Names the composer. */
        message: string;
        placeholder: string;
        send: string;
        attach: string;
        /** Removes a file from the composer. `{name}` */
        removeAttachment: string;
        /** Asks for an answer again. */
        retry: string;
        /** Someone is composing a reply. */
        typing: string;
        /** Nothing said yet. */
        empty: string;
        /** Back to the newest message. */
        newest: string;
        toolRunning: string;
        toolDone: string;
        toolFailed: string;
        /** Opens and closes the widget's panel. */
        openChat: string;
        closeChat: string;
        /** A message's copy button, and what it says once it has copied. */
        copy: string;
        copied: string;
        /** Asks for a different answer to the same question. */
        regenerate: string;
        /** Rates an answer. */
        like: string;
        dislike: string;
    };

    /** The rich-text editor's text. */
    editor: {
        /** Names the toolbar. */
        toolbar: string;
        /** Names the floating toolbar over a selection. */
        bubble: string;
        blockType: string;
        paragraph: string;
        heading1: string;
        heading2: string;
        heading3: string;
        codeBlock: string;
        bold: string;
        italic: string;
        underline: string;
        strike: string;
        code: string;
        textColor: string;
        highlight: string;
        /** The swatch that removes a text colour. */
        defaultColor: string;
        /** The swatch that removes a highlight. */
        noHighlight: string;
        /** Names of the palette colours, by palette name. */
        colors: Record<string, string>;
        bulletList: string;
        orderedList: string;
        taskList: string;
        indent: string;
        outdent: string;
        blockquote: string;
        horizontalRule: string;
        link: string;
        image: string;
        table: string;
        undo: string;
        redo: string;
        clearFormatting: string;
        /** The link editor. */
        linkUrl: string;
        linkText: string;
        openInNewTab: string;
        apply: string;
        removeLink: string;
        openLink: string;
        /** Over a link while editing: how to follow it. `{key}` is Ctrl, or ⌘ on a Mac. */
        followLink: string;
        invalidUrl: string;
        /** The find bar. `{current}` and `{total}` count the matches. */
        find: string;
        replaceWith: string;
        matchCase: string;
        wholeWord: string;
        useRegex: string;
        previousMatch: string;
        nextMatch: string;
        replace: string;
        replaceAll: string;
        toggleReplace: string;
        closeFind: string;
        matchCount: string;
        noMatches: string;
        /** The image form. */
        imageUrl: string;
        imageAlt: string;
        imageAltHint: string;
        insert: string;
        invalidImageUrl: string;
        altRequired: string;
        /** The formula editor: names the button and the panel it opens. */
        math: string;
        /** The box the formula is written in. */
        mathSource: string;
        /** Shown where the formula will be, while there is none. */
        mathEmpty: string;
        /** Sets the formula larger, with limits above and below their signs. */
        mathDisplay: string;
        /** Names the formulas the panel offers ready-made. */
        mathTemplates: string;
        removeMath: string;
        /** Names the box that opens over a number or a letter of a formula pressed in the text. */
        mathValue: string;
        /** The ready-made formulas, by name. */
        mathTemplateNames: Record<string, string>;
        /** The table menu. */
        insertTable: string;
        /** How many rows and columns a new table has. */
        tableRows: string;
        tableColumns: string;
        addRowBefore: string;
        addRowAfter: string;
        addColumnBefore: string;
        addColumnAfter: string;
        deleteRow: string;
        deleteColumn: string;
        deleteTable: string;
        /** Names a task item's checkbox. */
        taskDone: string;
        /** `{count}` */
        word: string;
        /** `{count}` */
        words: string;
        /** `{count}` */
        character: string;
        /** `{count}` */
        characters: string;
        /** `{count}`, `{limit}` */
        charactersLimit: string;
        /** Describes the keys of the text area. */
        keyboardHelp: string;
        /** Names the list a slash opens. */
        slashMenu: string;
        /** Nothing matched what was typed after the slash. `{query}` */
        /** The list of suggestions a chip trigger (`@`) opens. */
        chipMenu: string;
        /** Nothing matches the words after the trigger. `{query}` */
        chipEmpty: string;
        slashEmpty: string;
        /** Names the handle beside a block, and the menu it opens. */
        blockMenu: string;
        /** The commands the slash menu offers, by name. */
        slashCommands: Record<string, string>;
        /** What each slash command does, a line each. */
        slashHints: Record<string, string>;
        /** What the block menu offers. */
        blockActions: Record<string, string>;
    };

    /** The spreadsheet (`@vitral/spreadsheet` and the Spreadsheet component). */
    spreadsheet: {
        /** Names the grid itself. */
        grid: string;
        /** Names the box that says which cell the keyboard is in. */
        address: string;
        /** Names the bar that shows what was typed into that cell. */
        formula: string;
        /** The corner above the row numbers, which selects everything. */
        selectAll: string;
        /** A column's resize handle. `{column}` */
        resizeColumn: string;
        /** A row's resize handle. `{row}` */
        resizeRow: string;
        /** The handle at the corner of the selection, dragged to fill. */
        fill: string;
        /** Names the bar of tools over the grid. */
        toolbar: string;
        undo: string;
        redo: string;
        /** Names the select that says how a value is written out. */
        numberFormat: string;
        /** What that select offers, by format name. */
        formats: Record<string, string>;
        currency: string;
        percent: string;
        decimalDecrease: string;
        decimalIncrease: string;
        bold: string;
        italic: string;
        alignLeft: string;
        alignCenter: string;
        alignRight: string;
        clearFormatting: string;
    };

    /**
     * Form validation (`@vitral/forms` and the Form parts). The rule texts
     * share their keys with the forms package's `FormMessages`.
     */
    form: {
        required: string;
        /** `{min}` */
        minLength: string;
        /** `{max}` */
        maxLength: string;
        /** `{min}` */
        minItems: string;
        /** `{max}` */
        maxItems: string;
        /** `{min}` */
        min: string;
        /** `{max}` */
        max: string;
        pattern: string;
        email: string;
        url: string;
        /** `{field}` */
        equals: string;
        invalid: string;
        /** A number with a fraction where a whole one is wanted. */
        integer: string;
        /** A value that is not one of those allowed. */
        oneOf: string;
        /** The heading of the error summary. */
        summaryTitle: string;
        /** One line of the error summary. `{label}`, `{message}` */
        summaryItem: string;
        /** Read beside a field whose check is running. */
        validating: string;
    };
    /** The guided tour's popover. */
    tour: {
        next: string;
        previous: string;
        done: string;
        close: string;
        /** `{current}`, `{total}` */
        progress: string;
        /** Names a step's popover when it has no title. `{current}`, `{total}` */
        step: string;
    };
    /**
     * What the keys of a keyboard are called, where a shortcut is shown
     * (`<Kbd>`): a key drawn as a symbol is read out by its name here, and a
     * key drawn as a word is drawn with it.
     */
    keys: {
        command: string;
        control: string;
        option: string;
        shift: string;
        enter: string;
        escape: string;
        tab: string;
        space: string;
        backspace: string;
        delete: string;
        up: string;
        down: string;
        left: string;
        right: string;
        pageUp: string;
        pageDown: string;
    };
    aria: {
        close: string;
        maximize: string;
        restore: string;
        /** Names a confirmation dialog that has no header of its own. */
        confirmation: string;
        previous: string;
        next: string;
        first: string;
        last: string;
        /** `{page}` */
        page: string;
        increment: string;
        decrement: string;
        expand: string;
        collapse: string;
        sortAscending: string;
        sortDescending: string;
        sortNone: string;
        selectAll: string;
        unselectAll: string;
        selectRow: string;
        showPassword: string;
        hidePassword: string;
        breadcrumb: string;
        /** Names a breadcrumb's home item when it shows only an icon. */
        home: string;
        notifications: string;
        /** What a carousel is called by a screen reader, in place of "region": `aria-roledescription`. */
        carouselRole: string;
        /** What one of its slides is called, in place of "group". */
        slideRole: string;
        previousMonth: string;
        nextMonth: string;
        previousYear: string;
        nextYear: string;
        /** Pages the grid of years a date picker chooses a year from. */
        previousYears: string;
        nextYears: string;
        /** Describes the month in a date picker's title, which opens the grid of months. */
        chooseMonth: string;
        /** Describes the year in a date picker's title, which opens the grid of years. */
        chooseYear: string;
        chooseDate: string;
        chooseTime: string;
        /** How many times a collapsed toast has come. `{count}` */
        toastRepeated: string;
        pagination: string;
        /** Names a table column's filter box. `{column}` */
        filterColumn: string;
        moreOptions: string;
        removeItem: string;
        /** Names the start thumb of a range slider. */
        minimum: string;
        /** Names the end thumb of a range slider. */
        maximum: string;
        /** Names a splitter's gutter, the separator that resizes the panels on either side. */
        resize: string;
        /** Names the handle that sets a table column's width. `{column}` */
        resizeColumn: string;
        /** Names the button that opens the list of a table's columns. */
        chooseColumns: string;
        /** The list itself. */
        columns: string;
        /** Sticks a column to an edge, or lets it go. `{column}` */
        pinColumn: string;
        unpinColumn: string;
        /** The reorder buttons of an order list or a pick list. */
        moveUp: string;
        moveTop: string;
        moveDown: string;
        moveBottom: string;
        /** The transfer buttons of a pick list. */
        moveToTarget: string;
        moveAllToTarget: string;
        moveToSource: string;
        moveAllToSource: string;
        /** Default names of a pick list's two lists. */
        sourceList: string;
        targetList: string;
        /** Announced after a reorder. `{item}`, `{position}`, `{count}` */
        itemMoved: string;
        /** Announced after several items are reordered at once. `{moved}`, `{position}`, `{count}` */
        itemsMoved: string;
        /** Announced after a transfer between lists. `{moved}`, `{list}` */
        itemsTransferred: string;
        /** Describes the reorder keys on a reorderable list. */
        reorderInstructions: string;
        /** A rating of one star. */
        star: string;
        /** A rating of several stars. `{star}` */
        stars: string;
        /** One box of a one-time code. `{index}`, `{length}` */
        otpLabel: string;
        /** The button that opens an autocomplete's full list. */
        showSuggestions: string;
        /** Names the chips of a multiple selection. */
        selectedItems: string;
        /** Names a colour picker's trigger and panel. */
        color: string;
        /** A colour picker's two-dimensional area. */
        saturationBrightness: string;
        /** Spoken value of the area. `{s}`, `{b}` */
        saturationBrightnessValue: string;
        hue: string;
        /** Names the colour picker's opacity slider. */
        opacity: string;
        /** A colour picker's text box for the hex value. */
        hex: string;
        /** A colour field's swatch, which opens the picker. */
        chooseColor: string;
        /** Names a colour field's row of offered colours. */
        swatches: string;
        /** The button that shows a menubar's items on a small screen. */
        menu: string;
        /** Names a sidebar's navigation. */
        navigation: string;
        collapseSidebar: string;
        expandSidebar: string;
        /** The image viewer's controls. */
        zoomIn: string;
        zoomOut: string;
        rotateLeft: string;
        rotateRight: string;
        flipHorizontal: string;
        flipVertical: string;
        /** Names the crop rectangle. */
        crop: string;
        /** Describes the crop's keyboard, read once when it takes focus. */
        cropInstructions: string;
        /** `{width}` `{height}` `{x}` `{y}`: announced as the crop is moved or resized. */
        cropPosition: string;
        /** The button that opens an image's preview. */
        preview: string;
        /** Names a carousel or a gallery's slide. `{index}`, `{count}` */
        slide: string;
        /** A carousel's slide picker button. `{index}` */
        goToSlide: string;
        pauseSlideshow: string;
        playSlideshow: string;
        fullScreen: string;
        exitFullScreen: string;
        thumbnails: string;
        scrollTop: string;
        /** Names a terminal's command line. */
        terminalInput: string;
        /** Names a command palette's search box. */
        commandInput: string;
        commandPalette: string;
        /** Describes the keys on a task board's cards. */
        taskboardInstructions: string;
        /** Describes the keys on a task board column's move handle. */
        taskboardColumnInstructions: string;
        /** A cell's list when the board has swimlanes. `{column}`, `{lane}` */
        taskboardCell: string;
        /** A column's card count. `{count}` */
        taskboardCount: string;
        /** A column's card count against its limit. `{count}`, `{limit}` */
        taskboardCountLimit: string;
        /** The button that collapses or expands a column or lane. `{name}` */
        taskboardToggle: string;
        /** A column's move handle. `{column}` */
        taskboardMoveColumn: string;
        /** `{item}`, `{position}`, `{count}`, `{column}` */
        taskboardGrabbed: string;
        /** `{item}`, `{position}`, `{count}`, `{column}` */
        taskboardMoved: string;
        /** `{item}`, `{position}`, `{count}`, `{column}` */
        taskboardDropped: string;
        /** `{item}`, `{position}`, `{count}`, `{column}` */
        taskboardCancelled: string;
        /** A drop the column's limit refuses. `{column}`, `{limit}` */
        taskboardFull: string;
        /** A drop `canDrop` refuses. `{item}`, `{column}` */
        taskboardRefused: string;
        /** `{item}` */
        taskboardLocked: string;
        /** Said when a card is picked up while a filter hides some. */
        taskboardFiltered: string;
        /** `{column}`, `{position}`, `{count}` */
        taskboardColumnGrabbed: string;
        /** `{column}`, `{position}`, `{count}` */
        taskboardColumnMoved: string;
        /** `{column}`, `{position}`, `{count}` */
        taskboardColumnDropped: string;
        /** `{column}`, `{position}`, `{count}` */
        taskboardColumnCancelled: string;
        /** The lane holding cards whose lane matches none. */
        taskboardNoLane: string;
        /** An empty task board cell. */
        taskboardEmpty: string;
        /** A copy button with no label of its own. */
        copy: string;
        /** Announced once a copy button has copied. */
        copied: string;
        /** A figure's change, read in place of its arrow. `{value}` */
        increase: string;
        decrease: string;
        /** Names a signature pad, says how to sign on it, and what its buttons do. */
        signature: string;
        signHere: string;
        signatureInstructions: string;
        undoStroke: string;
        clearSignature: string;
        /** Names a page's table of contents. */
        onThisPage: string;
        /** Heads a table's column of buttons that open each row's detail. */
        rowDetails: string;
    };

    /** What a data grid says beyond its table: its editors, and what they refuse. */
    datagrid: {
        /** Names a cell's editor. `{column}` */
        editCell: string;
        /** Refuses text that is not a number, in a cell that holds numbers. */
        notANumber: string;
        /** Refuses text that is not a date, in a cell that holds dates. */
        notADate: string;
        /** A row being edited: the buttons that keep and drop what was typed. */
        saveRow: string;
        cancelRow: string;
        /** The button that starts editing a row. */
        editRow: string;
        /** Announced when an edit is undone or done again. `{column}` */
        undone: string;
        redone: string;
        /** The filter panel: how a value is compared, by match mode, and the words around it. */
        matchModes: Record<string, string>;
        /** The control choosing how a condition compares. */
        condition: string;
        /** Joins two conditions. */
        and: string;
        or: string;
        /** The box a condition's value is typed into. */
        filterValue: string;
        /** Empties a column's filter. */
        clearFilter: string;
        /** A list of a column's values: its search, its select-all, and a blank value. */
        searchValues: string;
        selectAll: string;
        blank: string;
        /** Said when the list stops short. `{count}` */
        moreValues: string;
        /** The button that opens a column's menu. `{column}` */
        columnMenu: string;
        /** A column's menu. */
        sortAscending: string;
        sortDescending: string;
        clearSort: string;
        pinStart: string;
        pinEnd: string;
        unpin: string;
        fitColumn: string;
        fitAllColumns: string;
        /** The column menu's submenus, and its moves. */
        pinColumn: string;
        noPin: string;
        valueAggregation: string;
        moveLeft: string;
        moveRight: string;
        pickColumns: string;
        hideColumn: string;
        resetColumns: string;
        /** The menu a right click opens on a cell. */
        copy: string;
        copyRow: string;
        exportCsv: string;
        exportExcel: string;
        /** Said when many cells change at once. `{count}` `{refused}` */
        cellsChanged: string;
        cellsChangedRefused: string;
        /** A row's drag handle, and what is said when a row moves. `{position}` `{count}` */
        moveRow: string;
        dragHandle: string;
        moved: string;
        /** The side bar: its name, its panels, and what is in them. `{column}` */
        sideBar: string;
        columnsPanel: string;
        filtersPanel: string;
        searchColumns: string;
        clearAllFilters: string;
        moveColumn: string;
        noFilters: string;
        /** The data dictionary, and a column's own description. `{column}` */
        dictionaryPanel: string;
        columnInfo: string;
        formula: string;
        noDescription: string;
        hiddenColumn: string;
        /** The columns drawer. */
        drawerVisible: string;
        drawerOrganize: string;
        drawerValues: string;
        drawerVisibleHelp: string;
        drawerOrganizeHelp: string;
        drawerValuesHelp: string;
        drawerAll: string;
        drawerMoveHint: string;
        drawerGroupBy: string;
        drawerSubgroup: string;
        drawerNone: string;
        drawerRowGroups: string;
        drawerNoGrouping: string;
        drawerNoValues: string;
        drawerClearValues: string;
        drawerColumn: string;
        drawerValue: string;
        drawerCancel: string;
        drawerApply: string;
        /** The toolbar's download menu. */
        download: string;
        excelFile: string;
        csvFile: string;
        /** A column's kind, where it comes from, its rules, and the module over the dictionary. `{source}` `{module}` */
        dimension: string;
        metric: string;
        source: string;
        notes: string;
        module: string;
        /** A sparkline, as a screen reader names it. `{count}` `{first}` `{last}` `{min}` `{max}` */
        sparkline: string;
        /** The toolbar over the grid. */
        toolbar: string;
        density: string;
        densities: { small: string; normal: string; large: string };
        /** The toolbar's layout button, saying what a press does. */
        layoutCards: string;
        layoutTable: string;
        /** The side bar's pivot panel. `{field}` `{zone}` */
        pivotPanel: string;
        pivotMode: string;
        pivotRows: string;
        pivotColumns: string;
        pivotValues: string;
        pivotFields: string;
        pivotDropHere: string;
        pivotAddTo: string;
        pivotRemove: string;
        pivotFieldOptions: string;
        pivotHow: string;
        aggregates: { sum: string; avg: string; min: string; max: string; count: string; first: string; last: string; custom: string };
        /** The status bar. `{count}` `{total}` `{value}` */
        statusRows: string;
        statusFiltered: string;
        statusSelected: string;
        statusCount: string;
        statusSum: string;
        statusAvg: string;
        statusMin: string;
        statusMax: string;
    };
}

/**
 * A message with its `{name}`s filled in. A word that changes with a number
 * is written as a choice, the way ICU writes it:
 *
 *     '{count, plural, =0 {No cards} one {# card} other {# cards}}'
 *
 * `=N` matches the number exactly, then the language's own category (`one`,
 * `few`, `many`, `other`, by `Intl.PluralRules` for `lang`), then `other`;
 * `#` is the value as it was given, so a number already formatted (`1,234`)
 * stays formatted. A template with no choice in it is filled as before.
 */
export function formatMessage(template: string, params: Record<string, string | number>, lang = 'en'): string {
    return fill(template, params, lang);
}

const pluralRules = new Map<string, Intl.PluralRules>();

function fill(template: string, params: Record<string, string | number>, lang: string): string {
    let out = '';
    let at = 0;
    while (at < template.length) {
        const open = template.indexOf('{', at);
        if (open < 0) break;
        const close = matching(template, open);
        if (close < 0) break;
        out += template.slice(at, open);
        out += piece(template.slice(open + 1, close), template.slice(open, close + 1), params, lang);
        at = close + 1;
    }
    return out + template.slice(at);
}

/** Where the brace opened at `open` closes, counting the ones inside it. */
function matching(text: string, open: number): number {
    let depth = 0;
    for (let i = open; i < text.length; i++) {
        if (text[i] === '{') depth++;
        else if (text[i] === '}' && --depth === 0) return i;
    }
    return -1;
}

function piece(inner: string, whole: string, params: Record<string, string | number>, lang: string): string {
    const plain = inner.match(/^\s*(\w+)\s*$/);
    if (plain) return plain[1]! in params ? String(params[plain[1]!]) : whole;
    const choice = inner.match(/^\s*(\w+)\s*,\s*plural\s*,([\s\S]*)$/);
    if (!choice || !(choice[1]! in params)) return whole;
    const given = params[choice[1]!]!;
    // A count arrives formatted at times ("1,234", "1.234"): its digits are the number.
    const value = typeof given === 'number' ? given : Number(String(given).replace(/[^\d-]/g, ''));
    const options = new Map<string, string>();
    const body = choice[2]!;
    let at = 0;
    while (at < body.length) {
        const open = body.indexOf('{', at);
        if (open < 0) break;
        const close = matching(body, open);
        if (close < 0) break;
        options.set(body.slice(at, open).trim(), body.slice(open + 1, close));
        at = close + 1;
    }
    let rules = pluralRules.get(lang);
    if (!rules) {
        try {
            rules = new Intl.PluralRules(lang);
        } catch {
            rules = new Intl.PluralRules('en');
        }
        pluralRules.set(lang, rules);
    }
    const chosen = options.get(`=${value}`) ?? options.get(rules.select(value)) ?? options.get('other') ?? '';
    return fill(chosen.replace(/#/g, String(given)), params, lang);
}

export const en: Locale = {
    code: 'en',
    accept: 'Yes',
    reject: 'No',
    cancel: 'Cancel',
    close: 'Close',
    clear: 'Clear',
    apply: 'Apply',
    choose: 'Choose',
    today: 'Today',
    time: 'Time',
    startTime: 'Start time',
    endTime: 'End time',
    search: 'Search',
    loading: 'Loading…',
    on: 'On',
    off: 'Off',
    emptyMessage: 'No available options',
    emptySearchMessage: 'No results found',
    emptySelectionMessage: 'No selected item',
    selectionMessage: '{count, plural, one {# item selected} other {# items selected}}',
    searchMessage: '{count, plural, =0 {No results are available} one {# result is available} other {# results are available}}',
    pageReport: '{first}–{last} of {total}',
    rowsPerPage: 'Rows per page',
    pageInput: 'Page',
    pageOfCount: 'of {count}',
    pageSize: 'Page size',
    passwordPrompt: 'Enter a password',
    weak: 'Weak',
    medium: 'Medium',
    strong: 'Strong',
    upload: 'Upload',
    invalidFileType: '{name}: this type of file is not allowed. Allowed: {types}.',
    invalidFileSize: '{name}: the file is too large. The limit is {size}.',
    invalidFileLimit: 'Too many files. The limit is {limit}.',
    dragDrop: 'Drag and drop files here',
    pending: 'Pending',
    completed: 'Completed',
    dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    dayNamesMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
    monthNames: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthNamesShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    firstDayOfWeek: 0,
    dateFormat: 'MM/dd/yyyy',
    schedule: {
        month: 'Month',
        week: 'Week',
        day: 'Day',
        agenda: 'Agenda',
        timeline: 'Timeline',
        allDay: 'All day',
        noEvents: 'Nothing scheduled in this period',
        more: '+{count} more',
        moreLabel: '{count, plural, one {# more event} other {# more events}} on {date}',
        untitled: '(No title)',
        resources: 'Resources',
        views: 'View',
        previous: 'Previous period',
        next: 'Next period',
        monthTitle: 'MMMM yyyy',
        dayTitle: 'EEEE, MMMM d, yyyy',
        dayHeader: 'EEE d',
        rangeDate: 'MMM d, yyyy',
        range: '{start} – {end}',
        allDayWhen: '{date}, all day',
        allDayRangeWhen: '{start} to {end}, all day',
        timedWhen: '{date}, {start} to {end}',
        eventLabel: '{title}, {when}',
        eventResourceLabel: '{title}, {when}, {resource}',
        recurring: 'repeats',
        eventInstructions: 'Enter opens the event. Alt with the arrow keys moves it; Alt and Shift with the arrow keys change when it ends.',
        gridInstructions: 'Arrow keys move between days and times, Page Up and Page Down change the period, Shift with the arrow keys selects a range, Enter picks it.',
        eventMoved: '{title} moved to {when}',
        eventResized: '{title} now {when}',
        selected: 'Selected {when}',
        now: 'Current time, {time}',
        time: 'Time'
    },
    chart: {
        noData: 'No data to show',
        trend: '{series} trend',
        total: 'Total',
        size: 'Size',
        open: 'Open',
        high: 'High',
        low: 'Low',
        close: 'Close',
        minimum: 'Minimum',
        lowerQuartile: 'Lower quartile',
        median: 'Median',
        upperQuartile: 'Upper quartile',
        maximum: 'Maximum',
        category: 'Category',
        value: 'Value',
        toolbar: 'Chart tools',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        resetZoom: 'Reset zoom',
        selectZoom: 'Zoom by selection',
        pan: 'Pan',
        download: 'Download',
        downloadSvg: 'Download SVG',
        downloadPng: 'Download PNG',
        downloadCsv: 'Download CSV',
        legend: 'Legend',
        types: {
            line: 'Line',
            area: 'Area',
            bar: 'Bar',
            lollipop: 'Lollipop',
            scatter: 'Scatter',
            bubble: 'Bubble',
            heatmap: 'Heat map',
            candlestick: 'Candlestick',
            pie: 'Pie',
            donut: 'Donut',
            radar: 'Radar',
            waterfall: 'Waterfall',
            rangeBar: 'Range bar',
            rangeArea: 'Range area',
            histogram: 'Histogram',
            boxPlot: 'Box plot',
            stream: 'Stream',
            bullet: 'Bullet',
            treemap: 'Treemap',
            calendar: 'Calendar',
            sunburst: 'Sunburst',
            radialBar: 'Radial bar',
            gauge: 'Gauge',
            funnel: 'Funnel'
        },
        summary: '{type} chart, {count} series: {names}',
        seriesSummary: '{name}, {count} points from {min} to {max}',
        rangeSummary: 'from {from} to {to}',
        keyboardHelp: 'Left and right arrow keys move between data points, up and down between series, Enter selects.',
        readout: '{series}, {label}: {value}. {position} of {count}',
        zoomed: 'Showing {from} to {to}',
        dataTable: 'Data of {title}',
        seriesHidden: '{series} hidden',
        seriesShown: '{series} shown',
        untitled: 'Chart'
    },
    chat: {
        conversation: 'Conversation',
        message: 'Message',
        placeholder: 'Write a message',
        send: 'Send',
        attach: 'Attach files',
        removeAttachment: 'Remove {name}',
        retry: 'Try again',
        typing: 'Typing',
        empty: 'No messages yet',
        newest: 'Newest',
        toolRunning: 'running',
        toolDone: 'done',
        toolFailed: 'failed',
        openChat: 'Open chat',
        closeChat: 'Close chat',
        copy: 'Copy',
        copied: 'Copied',
        regenerate: 'Regenerate',
        like: 'Good answer',
        dislike: 'Bad answer'
    },
    editor: {
        toolbar: 'Formatting',
        bubble: 'Selection formatting',
        blockType: 'Text style',
        paragraph: 'Paragraph',
        heading1: 'Heading 1',
        heading2: 'Heading 2',
        heading3: 'Heading 3',
        codeBlock: 'Code block',
        bold: 'Bold',
        italic: 'Italic',
        underline: 'Underline',
        strike: 'Strikethrough',
        code: 'Inline code',
        textColor: 'Text color',
        highlight: 'Highlight',
        defaultColor: 'Default color',
        noHighlight: 'No highlight',
        colors: { gray: 'Gray', red: 'Red', orange: 'Orange', yellow: 'Yellow', green: 'Green', teal: 'Teal', blue: 'Blue', purple: 'Purple', pink: 'Pink' },
        bulletList: 'Bulleted list',
        orderedList: 'Numbered list',
        taskList: 'Task list',
        indent: 'Increase indent',
        outdent: 'Decrease indent',
        blockquote: 'Quote',
        horizontalRule: 'Divider',
        link: 'Link',
        image: 'Image',
        table: 'Table',
        undo: 'Undo',
        redo: 'Redo',
        clearFormatting: 'Clear formatting',
        linkUrl: 'URL',
        linkText: 'Text',
        openInNewTab: 'Open in a new tab',
        apply: 'Apply',
        removeLink: 'Remove link',
        openLink: 'Open link',
        followLink: '{key}+click to open',
        invalidUrl: 'Enter a web, email or phone link (https:, mailto:, tel:) or a relative path.',
        find: 'Find',
        replaceWith: 'Replace with',
        matchCase: 'Match case',
        wholeWord: 'Whole word',
        useRegex: 'Regular expression',
        previousMatch: 'Previous match',
        nextMatch: 'Next match',
        replace: 'Replace',
        replaceAll: 'Replace all',
        toggleReplace: 'Toggle replace',
        closeFind: 'Close find',
        matchCount: '{current} of {total}',
        noMatches: 'No results',
        imageUrl: 'Image URL',
        imageAlt: 'Alternative text',
        imageAltHint: 'Describe the image for people who cannot see it.',
        insert: 'Insert',
        math: 'Formula',
        mathSource: 'Formula, in LaTeX',
        mathEmpty: 'Type a formula, or choose one below',
        mathDisplay: 'Larger, with limits above and below',
        mathTemplates: 'Common formulas',
        removeMath: 'Remove formula',
        mathValue: 'Value in the formula',
        mathTemplateNames: {
            fraction: 'Fraction',
            squareRoot: 'Square root',
            root: 'Root',
            power: 'Power',
            subscript: 'Subscript',
            sum: 'Sum',
            product: 'Product',
            integral: 'Integral',
            limit: 'Limit',
            parentheses: 'Tall parentheses',
            matrix: 'Matrix',
            cases: 'Cases',
            quadratic: 'Quadratic formula',
            times: 'Times',
            divide: 'Divided by',
            plusMinus: 'Plus or minus',
            lessEqual: 'Less than or equal to',
            greaterEqual: 'Greater than or equal to',
            notEqual: 'Not equal to',
            approximately: 'Approximately',
            pi: 'Pi',
            infinity: 'Infinity'
        },
        invalidImageUrl: 'Enter an http or https address.',
        altRequired: 'Alternative text is required.',
        insertTable: 'Insert table',
        tableRows: 'Rows',
        tableColumns: 'Columns',
        addRowBefore: 'Add row above',
        addRowAfter: 'Add row below',
        addColumnBefore: 'Add column before',
        addColumnAfter: 'Add column after',
        deleteRow: 'Delete row',
        deleteColumn: 'Delete column',
        deleteTable: 'Delete table',
        taskDone: 'Done',
        word: '{count} word',
        words: '{count} words',
        character: '{count} character',
        characters: '{count} characters',
        charactersLimit: '{count} of {limit} characters',
        keyboardHelp: 'Rich text. Alt+F10 moves to the toolbar, Escape comes back. Ctrl+K edits a link, Alt+Enter opens the one under the caret, Ctrl+F finds and Ctrl+H replaces. Markdown shortcuts such as # and - work at the start of a line.',
        slashMenu: 'Insert a block',
        slashEmpty: 'Nothing matches “{query}”',
        chipMenu: 'Suggestions',
        chipEmpty: 'No one or nothing matches “{query}”',
        blockMenu: 'Block actions',
        slashCommands: {
            paragraph: 'Text',
            heading1: 'Heading 1',
            heading2: 'Heading 2',
            heading3: 'Heading 3',
            bulletList: 'Bulleted list',
            orderedList: 'Numbered list',
            taskList: 'Task list',
            blockquote: 'Quote',
            codeBlock: 'Code block',
            horizontalRule: 'Divider',
            table: 'Table',
            image: 'Image',
            math: 'Formula'
        },
        slashHints: {
            paragraph: 'Plain paragraph',
            heading1: 'Big section heading',
            heading2: 'Medium section heading',
            heading3: 'Small section heading',
            bulletList: 'A list with bullets',
            orderedList: 'A list with numbers',
            taskList: 'A list with checkboxes',
            blockquote: 'Quote someone',
            codeBlock: 'Code, kept as written',
            horizontalRule: 'A line across the page',
            table: 'Rows and columns',
            image: 'A picture from a link',
            math: 'A formula, drawn: a fraction, a root, a sum'
        },
        blockActions: {
            duplicate: 'Duplicate',
            delete: 'Delete',
            moveUp: 'Move up',
            moveDown: 'Move down',
            turnIntoParagraph: 'Turn into text'
        }
    },
    spreadsheet: {
        grid: 'Spreadsheet',
        address: 'Selected cell',
        formula: 'Formula',
        selectAll: 'Select every cell',
        resizeColumn: 'Resize column {column}',
        resizeRow: 'Resize row {row}',
        fill: 'Fill from the selection',
        toolbar: 'Spreadsheet tools',
        undo: 'Undo',
        redo: 'Redo',
        numberFormat: 'Number format',
        formats: {
            general: 'Automatic',
            number: 'Number',
            percent: 'Percent',
            currency: 'Currency',
            date: 'Date',
            text: 'Plain text'
        },
        currency: 'Format as currency',
        percent: 'Format as percent',
        decimalDecrease: 'Fewer decimal places',
        decimalIncrease: 'More decimal places',
        bold: 'Bold',
        italic: 'Italic',
        alignLeft: 'Align left',
        alignCenter: 'Align centre',
        alignRight: 'Align right',
        clearFormatting: 'Clear formatting'
    },
    form: {
        required: 'This field is required.',
        minLength: 'Enter at least {min} characters.',
        maxLength: 'Enter no more than {max} characters.',
        minItems: 'Choose or add at least {min}.',
        maxItems: 'Choose or add no more than {max}.',
        min: 'Enter {min} or more.',
        max: 'Enter {max} or less.',
        pattern: 'Enter a value in the expected format.',
        email: 'Enter an email address like name@example.com.',
        url: 'Enter a web address like https://example.com.',
        equals: 'This has to match {field}.',
        invalid: 'Enter a valid value.',
        integer: 'Enter a whole number.',
        oneOf: 'Choose one of the options given.',
        summaryTitle: 'There is a problem',
        summaryItem: '{label}: {message}',
        validating: 'Checking…'
    },
    tour: {
        next: 'Next',
        previous: 'Previous',
        done: 'Done',
        close: 'Close tour',
        progress: '{current} of {total}',
        step: 'Step {current} of {total}'
    },
    keys: {
        command: 'Command',
        control: 'Control',
        option: 'Option',
        shift: 'Shift',
        enter: 'Enter',
        escape: 'Esc',
        tab: 'Tab',
        space: 'Space',
        backspace: 'Backspace',
        delete: 'Del',
        up: 'Up',
        down: 'Down',
        left: 'Left',
        right: 'Right',
        pageUp: 'Page Up',
        pageDown: 'Page Down'
    },
    aria: {
        close: 'Close',
        maximize: 'Maximize',
        restore: 'Restore',
        confirmation: 'Confirmation',
        previous: 'Previous',
        next: 'Next',
        first: 'First page',
        last: 'Last page',
        page: 'Page {page}',
        increment: 'Increase',
        decrement: 'Decrease',
        expand: 'Expand',
        collapse: 'Collapse',
        sortAscending: 'Sorted ascending',
        sortDescending: 'Sorted descending',
        sortNone: 'Not sorted',
        selectAll: 'Select all',
        unselectAll: 'Clear selection',
        selectRow: 'Select row',
        showPassword: 'Show password',
        hidePassword: 'Hide password',
        breadcrumb: 'Breadcrumb',
        home: 'Home',
        notifications: 'Notifications',
        carouselRole: 'carousel',
        slideRole: 'slide',
        previousMonth: 'Previous month',
        nextMonth: 'Next month',
        previousYear: 'Previous year',
        nextYear: 'Next year',
        previousYears: 'Previous years',
        nextYears: 'Next years',
        chooseMonth: 'Choose month',
        chooseYear: 'Choose year',
        chooseDate: 'Choose date',
        chooseTime: 'Choose time',
        toastRepeated: '{count, plural, one {once} other {# times}}',
        pagination: 'Pagination',
        filterColumn: 'Filter {column}',
        moreOptions: 'More options',
        removeItem: 'Remove',
        minimum: 'Minimum',
        maximum: 'Maximum',
        resize: 'Resize',
        resizeColumn: 'Resize {column}',
        chooseColumns: 'Columns',
        columns: 'Columns',
        pinColumn: 'Pin {column}',
        unpinColumn: 'Unpin {column}',
        moveUp: 'Move up',
        moveTop: 'Move to top',
        moveDown: 'Move down',
        moveBottom: 'Move to bottom',
        moveToTarget: 'Move to target',
        moveAllToTarget: 'Move all to target',
        moveToSource: 'Move to source',
        moveAllToSource: 'Move all to source',
        sourceList: 'Available',
        targetList: 'Selected',
        itemMoved: '{item} moved to position {position} of {count}',
        itemsMoved: '{moved} items moved, first now at position {position} of {count}',
        itemsTransferred: '{moved} moved to {list}',
        reorderInstructions: 'Alt with the arrow keys, Home or End moves the selected items',
        star: '1 star',
        stars: '{star} stars',
        otpLabel: 'Character {index} of {length}',
        showSuggestions: 'Show suggestions',
        selectedItems: 'Selected items',
        color: 'Colour',
        saturationBrightness: 'Saturation and brightness',
        saturationBrightnessValue: 'Saturation {s}%, brightness {b}%',
        hue: 'Hue',
        opacity: 'Opacity',
        hex: 'Hex',
        chooseColor: 'Choose colour',
        swatches: 'Suggested colours',
        menu: 'Menu',
        navigation: 'Navigation',
        collapseSidebar: 'Collapse sidebar',
        expandSidebar: 'Expand sidebar',
        zoomIn: 'Zoom in',
        zoomOut: 'Zoom out',
        rotateLeft: 'Rotate left',
        rotateRight: 'Rotate right',
        flipHorizontal: 'Flip horizontally',
        flipVertical: 'Flip vertically',
        crop: 'Crop',
        cropInstructions: 'Use the arrow keys to move the crop, Shift with an arrow to resize it, Home and End for the corners.',
        cropPosition: '{width} by {height} at {x}, {y}',
        preview: 'View image',
        slide: '{index} of {count}',
        goToSlide: 'Go to slide {index}',
        pauseSlideshow: 'Pause slideshow',
        playSlideshow: 'Play slideshow',
        fullScreen: 'Full screen',
        exitFullScreen: 'Exit full screen',
        thumbnails: 'Thumbnails',
        scrollTop: 'Scroll to top',
        terminalInput: 'Command',
        commandInput: 'Type a command or search',
        commandPalette: 'Command palette',
        taskboardInstructions: 'Press Space to pick the card up, the arrow keys to move it, Space again to drop it or Escape to cancel. Page Up and Page Down move it between lanes.',
        taskboardColumnInstructions: 'Press Space to pick the column up, the left and right arrow keys to move it, Space again to drop it or Escape to cancel.',
        taskboardCell: '{column}, {lane}',
        taskboardCount: '{count, plural, =0 {No cards} one {# card} other {# cards}}',
        taskboardCountLimit: '{count} of {limit} cards',
        taskboardToggle: '{name} cards',
        taskboardMoveColumn: 'Move column {column}',
        taskboardGrabbed: '{item} picked up, position {position} of {count} in {column}',
        taskboardMoved: '{item}: position {position} of {count} in {column}',
        taskboardDropped: '{item} dropped in {column}, position {position} of {count}',
        taskboardCancelled: 'Move cancelled. {item} is back in {column}, position {position} of {count}',
        taskboardFull: '{column} is at its limit of {limit} cards',
        taskboardRefused: '{item} cannot be dropped in {column}',
        taskboardLocked: '{item} is locked and cannot be moved',
        taskboardFiltered: 'Clear the filter to move {item}',
        taskboardColumnGrabbed: 'Column {column} picked up, position {position} of {count}',
        taskboardColumnMoved: 'Column {column}: position {position} of {count}',
        taskboardColumnDropped: 'Column {column} dropped at position {position} of {count}',
        taskboardColumnCancelled: 'Move cancelled. Column {column} is back at position {position} of {count}',
        taskboardNoLane: 'Other',
        taskboardEmpty: 'No cards',
        copy: 'Copy',
        copied: 'Copied',
        increase: 'Up {value}',
        decrease: 'Down {value}',
        signature: 'Signature',
        signHere: 'Sign here',
        signatureInstructions: 'Draw your signature with a mouse, a pen or a finger.',
        undoStroke: 'Undo the last stroke',
        clearSignature: 'Clear the signature',
        onThisPage: 'On this page',
        rowDetails: 'Details'
    },
    datagrid: {
        editCell: 'Edit {column}',
        notANumber: 'Enter a number',
        notADate: 'Enter a date',
        saveRow: 'Save',
        cancelRow: 'Cancel',
        editRow: 'Edit row',
        undone: 'Undone: {column}',
        redone: 'Done again: {column}',
        matchModes: {
            contains: 'Contains',
            notContains: 'Does not contain',
            startsWith: 'Starts with',
            endsWith: 'Ends with',
            equals: 'Equals',
            notEquals: 'Does not equal',
            lt: 'Less than',
            lte: 'Less than or equal to',
            gt: 'Greater than',
            gte: 'Greater than or equal to',
            dateIs: 'On',
            dateIsNot: 'Not on',
            dateBefore: 'Before',
            dateAfter: 'After',
            dateBetween: 'Between'
        },
        condition: 'Condition',
        and: 'And',
        or: 'Or',
        filterValue: 'Value',
        clearFilter: 'Clear',
        searchValues: 'Search values',
        selectAll: 'Select all',
        blank: '(Blank)',
        moreValues: '{count, plural, one {# more: search to find it} other {# more: search to find them}}',
        columnMenu: 'Options for {column}',
        sortAscending: 'Sort ascending',
        sortDescending: 'Sort descending',
        clearSort: 'Clear sort',
        pinStart: 'Pin to the start',
        pinEnd: 'Pin to the end',
        unpin: 'Unpin',
        fitColumn: 'Autosize this column',
        fitAllColumns: 'Autosize all columns',
        pinColumn: 'Pin column',
        noPin: 'No pin',
        valueAggregation: 'Value aggregation',
        moveLeft: 'Move left',
        moveRight: 'Move right',
        pickColumns: 'Choose columns',
        hideColumn: 'Hide column',
        resetColumns: 'Reset columns',
        copy: 'Copy',
        copyRow: 'Copy row',
        exportCsv: 'Export to CSV',
        exportExcel: 'Export to Excel',
        cellsChanged: '{count, plural, one {# cell changed} other {# cells changed}}',
        cellsChangedRefused: '{count, plural, one {# cell changed} other {# cells changed}}, {refused} refused',
        moveRow: 'Move row',
        dragHandle: 'Drag handle',
        moved: 'Moved to row {position} of {count}',
        sideBar: 'Tool panels',
        columnsPanel: 'Columns',
        filtersPanel: 'Filters',
        searchColumns: 'Search columns',
        clearAllFilters: 'Clear all filters',
        moveColumn: 'Move {column}',
        noFilters: 'No column can be filtered here.',
        dictionaryPanel: 'Data dictionary',
        columnInfo: 'About {column}',
        formula: 'Formula',
        noDescription: 'No description yet.',
        hiddenColumn: 'Hidden',
        drawerVisible: 'Visible columns',
        drawerOrganize: 'Organization',
        drawerValues: 'Column values',
        drawerVisibleHelp: 'Choose the columns the table shows, and drag them into the order you want.',
        drawerOrganizeHelp: 'Group the rows by one column, and by another inside it; or turn the table into a pivot.',
        drawerValuesHelp: 'Choose how each number column is worked out in the groups and in the totals.',
        drawerAll: 'All',
        drawerMoveHint: 'Ctrl and the arrow keys move it.',
        drawerGroupBy: 'Group by',
        drawerSubgroup: 'Subgroup',
        drawerNone: 'None',
        drawerRowGroups: 'Row groups',
        drawerNoGrouping: 'No grouping selected.',
        drawerNoValues: 'No number column to work out.',
        drawerClearValues: 'Clear values',
        drawerColumn: 'Column',
        drawerValue: 'Value',
        drawerCancel: 'Cancel',
        drawerApply: 'Apply',
        download: 'Download',
        excelFile: 'Excel (.xlsx)',
        csvFile: 'CSV (.csv)',
        dimension: 'Dimension',
        metric: 'Metric',
        source: 'Source: {source}',
        notes: 'Notes',
        module: 'Module · {module}',
        sparkline: '{count} points, from {first} to {last}, lowest {min}, highest {max}',
        toolbar: 'Table tools',
        density: 'Row density',
        densities: { small: 'Compact', normal: 'Normal', large: 'Comfortable' },
        layoutCards: 'Show as cards',
        layoutTable: 'Show as a table',
        pivotPanel: 'Pivot',
        pivotMode: 'Pivot mode',
        pivotRows: 'Rows',
        pivotColumns: 'Columns',
        pivotValues: 'Values',
        pivotFields: 'Fields',
        pivotDropHere: 'Drag fields here',
        pivotAddTo: 'Add to {zone}',
        pivotRemove: 'Remove {field} from {zone}',
        pivotFieldOptions: 'Options for {field}',
        pivotHow: 'How {field} is worked out',
        aggregates: { sum: 'Sum', avg: 'Average', min: 'Min', max: 'Max', count: 'Count', first: 'First', last: 'Last', custom: 'Custom' },
        statusRows: '{count, plural, one {# row} other {# rows}}',
        statusFiltered: '{count} of {total, plural, one {# row} other {# rows}}',
        statusSelected: '{count} selected',
        statusCount: 'Count: {count}',
        statusSum: 'Sum: {value}',
        statusAvg: 'Average: {value}',
        statusMin: 'Min: {value}',
        statusMax: 'Max: {value}'
    }
};

export const ptBR: Locale = {
    code: 'pt-BR',
    accept: 'Sim',
    reject: 'Não',
    cancel: 'Cancelar',
    close: 'Fechar',
    clear: 'Limpar',
    apply: 'Aplicar',
    choose: 'Escolher',
    today: 'Hoje',
    time: 'Horário',
    startTime: 'Horário de início',
    endTime: 'Horário de término',
    search: 'Buscar',
    loading: 'Carregando…',
    on: 'Ligado',
    off: 'Desligado',
    emptyMessage: 'Nenhuma opção disponível',
    emptySearchMessage: 'Nenhum resultado encontrado',
    emptySelectionMessage: 'Nenhum item selecionado',
    selectionMessage: '{count, plural, =0 {Nenhum item selecionado} one {# item selecionado} other {# itens selecionados}}',
    searchMessage: '{count, plural, =0 {Nenhum resultado disponível} one {# resultado disponível} other {# resultados disponíveis}}',
    pageReport: '{first}–{last} de {total}',
    rowsPerPage: 'Linhas por página',
    pageInput: 'Página',
    pageOfCount: 'de {count}',
    pageSize: 'Tamanho da página',
    passwordPrompt: 'Digite uma senha',
    weak: 'Fraca',
    medium: 'Média',
    strong: 'Forte',
    upload: 'Enviar',
    invalidFileType: '{name}: este tipo de arquivo não é permitido. Permitidos: {types}.',
    invalidFileSize: '{name}: o arquivo é grande demais. O limite é {size}.',
    invalidFileLimit: 'Arquivos demais. O limite é {limit}.',
    dragDrop: 'Arraste e solte arquivos aqui',
    pending: 'Pendente',
    completed: 'Concluído',
    dayNames: ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'],
    dayNamesShort: ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'],
    dayNamesMin: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    monthNames: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    monthNamesShort: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    firstDayOfWeek: 0,
    dateFormat: 'dd/MM/yyyy',
    schedule: {
        month: 'Mês',
        week: 'Semana',
        day: 'Dia',
        agenda: 'Agenda',
        timeline: 'Linha do tempo',
        allDay: 'Dia inteiro',
        noEvents: 'Nada agendado neste período',
        more: '+{count} mais',
        moreLabel: '{count, plural, one {Mais # evento} other {Mais # eventos}} em {date}',
        untitled: '(Sem título)',
        resources: 'Recursos',
        views: 'Visualização',
        previous: 'Período anterior',
        next: 'Próximo período',
        monthTitle: "MMMM 'de' yyyy",
        dayTitle: "EEEE, d 'de' MMMM 'de' yyyy",
        dayHeader: 'EEE d',
        rangeDate: "d 'de' MMM 'de' yyyy",
        range: '{start} – {end}',
        allDayWhen: '{date}, dia inteiro',
        allDayRangeWhen: 'de {start} a {end}, dia inteiro',
        timedWhen: '{date}, das {start} às {end}',
        eventLabel: '{title}, {when}',
        eventResourceLabel: '{title}, {when}, {resource}',
        recurring: 'repete',
        eventInstructions: 'Enter abre o evento. Alt com as setas move o evento; Alt e Shift com as setas mudam quando ele termina.',
        gridInstructions: 'As setas movem entre dias e horários, Page Up e Page Down mudam o período, Shift com as setas seleciona um intervalo e Enter o escolhe.',
        eventMoved: '{title} movido para {when}',
        eventResized: '{title} agora {when}',
        selected: 'Selecionado: {when}',
        now: 'Hora atual, {time}',
        time: 'Horário'
    },
    chart: {
        noData: 'Sem dados para exibir',
        trend: 'Tendência de {series}',
        total: 'Total',
        size: 'Tamanho',
        open: 'Abertura',
        high: 'Máxima',
        low: 'Mínima',
        close: 'Fechamento',
        minimum: 'Mínimo',
        lowerQuartile: 'Primeiro quartil',
        median: 'Mediana',
        upperQuartile: 'Terceiro quartil',
        maximum: 'Máximo',
        category: 'Categoria',
        value: 'Valor',
        toolbar: 'Ferramentas do gráfico',
        zoomIn: 'Aproximar',
        zoomOut: 'Afastar',
        resetZoom: 'Restaurar zoom',
        selectZoom: 'Zoom por seleção',
        pan: 'Mover',
        download: 'Baixar',
        downloadSvg: 'Baixar SVG',
        downloadPng: 'Baixar PNG',
        downloadCsv: 'Baixar CSV',
        legend: 'Legenda',
        types: {
            line: 'Linhas',
            area: 'Área',
            bar: 'Barras',
            lollipop: 'Pirulito',
            scatter: 'Dispersão',
            bubble: 'Bolhas',
            heatmap: 'Mapa de calor',
            candlestick: 'Candlestick',
            pie: 'Pizza',
            donut: 'Rosca',
            radar: 'Radar',
            waterfall: 'Cascata',
            rangeBar: 'Barras de intervalo',
            rangeArea: 'Área de intervalo',
            histogram: 'Histograma',
            boxPlot: 'Diagrama de caixa',
            stream: 'Fluxo',
            bullet: 'Marcador',
            treemap: 'Mapa de árvore',
            calendar: 'Calendário',
            sunburst: 'Explosão solar',
            radialBar: 'Barras radiais',
            gauge: 'Medidor',
            funnel: 'Funil'
        },
        summary: 'Gráfico de {type}, {count} séries: {names}',
        seriesSummary: '{name}, {count} pontos de {min} a {max}',
        rangeSummary: 'de {from} a {to}',
        keyboardHelp: 'As setas para a esquerda e a direita movem entre os pontos, para cima e para baixo entre as séries, Enter seleciona.',
        readout: '{series}, {label}: {value}. {position} de {count}',
        zoomed: 'Exibindo de {from} a {to}',
        dataTable: 'Dados de {title}',
        seriesHidden: '{series} oculta',
        seriesShown: '{series} visível',
        untitled: 'Gráfico'
    },
    chat: {
        conversation: 'Conversa',
        message: 'Mensagem',
        placeholder: 'Escreva uma mensagem',
        send: 'Enviar',
        attach: 'Anexar arquivos',
        removeAttachment: 'Remover {name}',
        retry: 'Tentar de novo',
        typing: 'Digitando',
        empty: 'Nenhuma mensagem ainda',
        newest: 'Mais recentes',
        toolRunning: 'executando',
        toolDone: 'concluído',
        toolFailed: 'falhou',
        openChat: 'Abrir conversa',
        closeChat: 'Fechar conversa',
        copy: 'Copiar',
        copied: 'Copiado',
        regenerate: 'Gerar de novo',
        like: 'Boa resposta',
        dislike: 'Resposta ruim'
    },
    editor: {
        toolbar: 'Formatação',
        bubble: 'Formatação da seleção',
        blockType: 'Estilo do texto',
        paragraph: 'Parágrafo',
        heading1: 'Título 1',
        heading2: 'Título 2',
        heading3: 'Título 3',
        codeBlock: 'Bloco de código',
        bold: 'Negrito',
        italic: 'Itálico',
        underline: 'Sublinhado',
        strike: 'Tachado',
        code: 'Código',
        textColor: 'Cor do texto',
        highlight: 'Realce',
        defaultColor: 'Cor padrão',
        noHighlight: 'Sem realce',
        colors: { gray: 'Cinza', red: 'Vermelho', orange: 'Laranja', yellow: 'Amarelo', green: 'Verde', teal: 'Verde-azulado', blue: 'Azul', purple: 'Roxo', pink: 'Rosa' },
        bulletList: 'Lista com marcadores',
        orderedList: 'Lista numerada',
        taskList: 'Lista de tarefas',
        indent: 'Aumentar recuo',
        outdent: 'Diminuir recuo',
        blockquote: 'Citação',
        horizontalRule: 'Divisor',
        link: 'Link',
        image: 'Imagem',
        table: 'Tabela',
        undo: 'Desfazer',
        redo: 'Refazer',
        clearFormatting: 'Limpar formatação',
        linkUrl: 'URL',
        linkText: 'Texto',
        openInNewTab: 'Abrir em nova aba',
        apply: 'Aplicar',
        removeLink: 'Remover link',
        openLink: 'Abrir link',
        followLink: '{key}+clique para abrir',
        invalidUrl: 'Informe um link web, de e-mail ou telefone (https:, mailto:, tel:) ou um caminho relativo.',
        find: 'Localizar',
        replaceWith: 'Substituir por',
        matchCase: 'Diferenciar maiúsculas',
        wholeWord: 'Palavra inteira',
        useRegex: 'Expressão regular',
        previousMatch: 'Resultado anterior',
        nextMatch: 'Próximo resultado',
        replace: 'Substituir',
        replaceAll: 'Substituir tudo',
        toggleReplace: 'Mostrar substituir',
        closeFind: 'Fechar busca',
        matchCount: '{current} de {total}',
        noMatches: 'Nenhum resultado',
        imageUrl: 'URL da imagem',
        imageAlt: 'Texto alternativo',
        imageAltHint: 'Descreva a imagem para quem não pode vê-la.',
        insert: 'Inserir',
        math: 'Fórmula',
        mathSource: 'Fórmula, em LaTeX',
        mathEmpty: 'Digite uma fórmula ou escolha uma abaixo',
        mathDisplay: 'Maior, com limites acima e abaixo',
        mathTemplates: 'Fórmulas comuns',
        removeMath: 'Remover fórmula',
        mathValue: 'Valor na fórmula',
        mathTemplateNames: {
            fraction: 'Fração',
            squareRoot: 'Raiz quadrada',
            root: 'Raiz',
            power: 'Potência',
            subscript: 'Índice',
            sum: 'Somatório',
            product: 'Produtório',
            integral: 'Integral',
            limit: 'Limite',
            parentheses: 'Parênteses altos',
            matrix: 'Matriz',
            cases: 'Por casos',
            quadratic: 'Fórmula de Bhaskara',
            times: 'Vezes',
            divide: 'Dividido por',
            plusMinus: 'Mais ou menos',
            lessEqual: 'Menor ou igual a',
            greaterEqual: 'Maior ou igual a',
            notEqual: 'Diferente de',
            approximately: 'Aproximadamente',
            pi: 'Pi',
            infinity: 'Infinito'
        },
        invalidImageUrl: 'Informe um endereço http ou https.',
        altRequired: 'O texto alternativo é obrigatório.',
        insertTable: 'Inserir tabela',
        tableRows: 'Linhas',
        tableColumns: 'Colunas',
        addRowBefore: 'Adicionar linha acima',
        addRowAfter: 'Adicionar linha abaixo',
        addColumnBefore: 'Adicionar coluna antes',
        addColumnAfter: 'Adicionar coluna depois',
        deleteRow: 'Excluir linha',
        deleteColumn: 'Excluir coluna',
        deleteTable: 'Excluir tabela',
        taskDone: 'Concluída',
        word: '{count} palavra',
        words: '{count} palavras',
        character: '{count} caractere',
        characters: '{count} caracteres',
        charactersLimit: '{count} de {limit} caracteres',
        keyboardHelp: 'Texto formatado. Alt+F10 vai para a barra de ferramentas e Esc volta. Ctrl+K edita um link, Alt+Enter abre o que está sob o cursor, Ctrl+F localiza e Ctrl+H substitui. Atalhos Markdown como # e - funcionam no início da linha.',
        slashMenu: 'Inserir um bloco',
        slashEmpty: 'Nada corresponde a “{query}”',
        chipMenu: 'Sugestões',
        chipEmpty: 'Nada nem ninguém corresponde a “{query}”',
        blockMenu: 'Ações do bloco',
        slashCommands: {
            paragraph: 'Texto',
            heading1: 'Título 1',
            heading2: 'Título 2',
            heading3: 'Título 3',
            bulletList: 'Lista com marcadores',
            orderedList: 'Lista numerada',
            taskList: 'Lista de tarefas',
            blockquote: 'Citação',
            codeBlock: 'Bloco de código',
            horizontalRule: 'Divisória',
            table: 'Tabela',
            image: 'Imagem',
            math: 'Fórmula'
        },
        slashHints: {
            paragraph: 'Parágrafo simples',
            heading1: 'Título de seção grande',
            heading2: 'Título de seção médio',
            heading3: 'Título de seção pequeno',
            bulletList: 'Uma lista com marcadores',
            orderedList: 'Uma lista com números',
            taskList: 'Uma lista com caixas de seleção',
            blockquote: 'Cite alguém',
            codeBlock: 'Código, como foi escrito',
            horizontalRule: 'Uma linha atravessando a página',
            table: 'Linhas e colunas',
            image: 'Uma imagem de um link',
            math: 'Uma fórmula desenhada: uma fração, uma raiz, um somatório'
        },
        blockActions: {
            duplicate: 'Duplicar',
            delete: 'Excluir',
            moveUp: 'Mover para cima',
            moveDown: 'Mover para baixo',
            turnIntoParagraph: 'Transformar em texto'
        }
    },
    spreadsheet: {
        grid: 'Planilha',
        address: 'Célula selecionada',
        formula: 'Fórmula',
        selectAll: 'Selecionar todas as células',
        resizeColumn: 'Redimensionar a coluna {column}',
        resizeRow: 'Redimensionar a linha {row}',
        fill: 'Preencher a partir da seleção',
        toolbar: 'Ferramentas da planilha',
        undo: 'Desfazer',
        redo: 'Refazer',
        numberFormat: 'Formato do número',
        formats: {
            general: 'Automático',
            number: 'Número',
            percent: 'Porcentagem',
            currency: 'Moeda',
            date: 'Data',
            text: 'Texto puro'
        },
        currency: 'Formatar como moeda',
        percent: 'Formatar como porcentagem',
        decimalDecrease: 'Menos casas decimais',
        decimalIncrease: 'Mais casas decimais',
        bold: 'Negrito',
        italic: 'Itálico',
        alignLeft: 'Alinhar à esquerda',
        alignCenter: 'Centralizar',
        alignRight: 'Alinhar à direita',
        clearFormatting: 'Limpar formatação'
    },
    form: {
        required: 'Preencha este campo.',
        minLength: 'Digite pelo menos {min} caracteres.',
        maxLength: 'Digite no máximo {max} caracteres.',
        minItems: 'Escolha ou adicione pelo menos {min}.',
        maxItems: 'Escolha ou adicione no máximo {max}.',
        min: 'Digite {min} ou mais.',
        max: 'Digite {max} ou menos.',
        pattern: 'Digite um valor no formato esperado.',
        email: 'Digite um e-mail como nome@exemplo.com.',
        url: 'Digite um endereço como https://exemplo.com.',
        equals: 'Tem de ser igual a {field}.',
        invalid: 'Digite um valor válido.',
        integer: 'Digite um número inteiro.',
        oneOf: 'Escolha uma das opções dadas.',
        summaryTitle: 'Há um problema',
        summaryItem: '{label}: {message}',
        validating: 'Verificando…'
    },
    tour: {
        next: 'Próximo',
        previous: 'Anterior',
        done: 'Concluir',
        close: 'Fechar tour',
        progress: '{current} de {total}',
        step: 'Passo {current} de {total}'
    },
    keys: {
        command: 'Command',
        control: 'Control',
        option: 'Option',
        shift: 'Shift',
        enter: 'Enter',
        escape: 'Esc',
        tab: 'Tab',
        space: 'Espaço',
        backspace: 'Backspace',
        delete: 'Del',
        up: 'Seta para cima',
        down: 'Seta para baixo',
        left: 'Seta para a esquerda',
        right: 'Seta para a direita',
        pageUp: 'Page Up',
        pageDown: 'Page Down'
    },
    aria: {
        close: 'Fechar',
        maximize: 'Maximizar',
        restore: 'Restaurar',
        confirmation: 'Confirmação',
        previous: 'Anterior',
        next: 'Próximo',
        first: 'Primeira página',
        last: 'Última página',
        page: 'Página {page}',
        increment: 'Aumentar',
        decrement: 'Diminuir',
        expand: 'Expandir',
        collapse: 'Recolher',
        sortAscending: 'Ordenado crescente',
        sortDescending: 'Ordenado decrescente',
        sortNone: 'Sem ordenação',
        selectAll: 'Selecionar todos',
        unselectAll: 'Limpar seleção',
        selectRow: 'Selecionar linha',
        showPassword: 'Mostrar senha',
        hidePassword: 'Ocultar senha',
        breadcrumb: 'Trilha de navegação',
        home: 'Início',
        notifications: 'Notificações',
        carouselRole: 'carrossel',
        slideRole: 'slide',
        previousMonth: 'Mês anterior',
        nextMonth: 'Próximo mês',
        previousYear: 'Ano anterior',
        nextYear: 'Próximo ano',
        previousYears: 'Anos anteriores',
        nextYears: 'Próximos anos',
        chooseMonth: 'Escolher mês',
        chooseYear: 'Escolher ano',
        chooseDate: 'Escolher data',
        chooseTime: 'Escolher horário',
        toastRepeated: '{count, plural, =1 {uma vez} other {# vezes}}',
        pagination: 'Paginação',
        filterColumn: 'Filtrar {column}',
        moreOptions: 'Mais opções',
        removeItem: 'Remover',
        minimum: 'Mínimo',
        maximum: 'Máximo',
        resize: 'Redimensionar',
        resizeColumn: 'Redimensionar {column}',
        chooseColumns: 'Colunas',
        columns: 'Colunas',
        pinColumn: 'Fixar {column}',
        unpinColumn: 'Desafixar {column}',
        moveUp: 'Mover para cima',
        moveTop: 'Mover para o início',
        moveDown: 'Mover para baixo',
        moveBottom: 'Mover para o fim',
        moveToTarget: 'Mover para o destino',
        moveAllToTarget: 'Mover todos para o destino',
        moveToSource: 'Mover para a origem',
        moveAllToSource: 'Mover todos para a origem',
        sourceList: 'Disponíveis',
        targetList: 'Selecionados',
        itemMoved: '{item} movido para a posição {position} de {count}',
        itemsMoved: '{moved} itens movidos, o primeiro agora na posição {position} de {count}',
        itemsTransferred: '{moved} movido(s) para {list}',
        reorderInstructions: 'Alt com as setas, Home ou End move os itens selecionados',
        star: '1 estrela',
        stars: '{star} estrelas',
        otpLabel: 'Caractere {index} de {length}',
        showSuggestions: 'Mostrar sugestões',
        selectedItems: 'Itens selecionados',
        color: 'Cor',
        saturationBrightness: 'Saturação e brilho',
        saturationBrightnessValue: 'Saturação {s}%, brilho {b}%',
        hue: 'Matiz',
        opacity: 'Opacidade',
        hex: 'Hexadecimal',
        chooseColor: 'Escolher cor',
        swatches: 'Cores sugeridas',
        menu: 'Menu',
        navigation: 'Navegação',
        collapseSidebar: 'Recolher barra lateral',
        expandSidebar: 'Expandir barra lateral',
        zoomIn: 'Aumentar zoom',
        zoomOut: 'Diminuir zoom',
        rotateLeft: 'Girar para a esquerda',
        rotateRight: 'Girar para a direita',
        flipHorizontal: 'Espelhar na horizontal',
        flipVertical: 'Espelhar na vertical',
        crop: 'Recorte',
        cropInstructions: 'Use as setas para mover o recorte, Shift com uma seta para redimensioná-lo, Home e End para os cantos.',
        cropPosition: '{width} por {height} em {x}, {y}',
        preview: 'Ver imagem',
        slide: '{index} de {count}',
        goToSlide: 'Ir para o slide {index}',
        pauseSlideshow: 'Pausar apresentação',
        playSlideshow: 'Reproduzir apresentação',
        fullScreen: 'Tela cheia',
        exitFullScreen: 'Sair da tela cheia',
        thumbnails: 'Miniaturas',
        scrollTop: 'Voltar ao topo',
        terminalInput: 'Comando',
        commandInput: 'Digite um comando ou busque',
        commandPalette: 'Paleta de comandos',
        taskboardInstructions: 'Pressione Espaço para pegar o cartão, as setas para movê-lo, Espaço de novo para soltá-lo ou Esc para cancelar. Page Up e Page Down movem entre as raias.',
        taskboardColumnInstructions: 'Pressione Espaço para pegar a coluna, as setas para a esquerda e a direita para movê-la, Espaço de novo para soltá-la ou Esc para cancelar.',
        taskboardCell: '{column}, {lane}',
        taskboardCount: '{count, plural, =0 {Nenhum cartão} one {# cartão} other {# cartões}}',
        taskboardCountLimit: '{count} de {limit} cartões',
        taskboardToggle: 'Cartões de {name}',
        taskboardMoveColumn: 'Mover a coluna {column}',
        taskboardGrabbed: '{item} pego, posição {position} de {count} em {column}',
        taskboardMoved: '{item}: posição {position} de {count} em {column}',
        taskboardDropped: '{item} solto em {column}, posição {position} de {count}',
        taskboardCancelled: 'Movimento cancelado. {item} voltou para {column}, posição {position} de {count}',
        taskboardFull: '{column} está no limite de {limit} cartões',
        taskboardRefused: '{item} não pode ser solto em {column}',
        taskboardLocked: '{item} está bloqueado e não pode ser movido',
        taskboardFiltered: 'Limpe o filtro para mover {item}',
        taskboardColumnGrabbed: 'Coluna {column} pega, posição {position} de {count}',
        taskboardColumnMoved: 'Coluna {column}: posição {position} de {count}',
        taskboardColumnDropped: 'Coluna {column} solta na posição {position} de {count}',
        taskboardColumnCancelled: 'Movimento cancelado. A coluna {column} voltou para a posição {position} de {count}',
        taskboardNoLane: 'Outros',
        taskboardEmpty: 'Nenhum cartão',
        copy: 'Copiar',
        copied: 'Copiado',
        increase: 'Alta de {value}',
        decrease: 'Queda de {value}',
        signature: 'Assinatura',
        signHere: 'Assine aqui',
        signatureInstructions: 'Desenhe sua assinatura com o mouse, uma caneta ou o dedo.',
        undoStroke: 'Desfazer o último traço',
        clearSignature: 'Limpar a assinatura',
        onThisPage: 'Nesta página',
        rowDetails: 'Detalhes'
    },
    datagrid: {
        editCell: 'Editar {column}',
        notANumber: 'Digite um número',
        notADate: 'Digite uma data',
        saveRow: 'Salvar',
        cancelRow: 'Cancelar',
        editRow: 'Editar linha',
        undone: 'Desfeito: {column}',
        redone: 'Refeito: {column}',
        matchModes: {
            contains: 'Contém',
            notContains: 'Não contém',
            startsWith: 'Começa com',
            endsWith: 'Termina com',
            equals: 'Igual a',
            notEquals: 'Diferente de',
            lt: 'Menor que',
            lte: 'Menor ou igual a',
            gt: 'Maior que',
            gte: 'Maior ou igual a',
            dateIs: 'Em',
            dateIsNot: 'Fora de',
            dateBefore: 'Antes de',
            dateAfter: 'Depois de',
            dateBetween: 'Entre'
        },
        condition: 'Condição',
        and: 'E',
        or: 'Ou',
        filterValue: 'Valor',
        clearFilter: 'Limpar',
        searchValues: 'Buscar valores',
        selectAll: 'Selecionar tudo',
        blank: '(Vazio)',
        moreValues: '{count, plural, =1 {Mais 1: busque para encontrá-lo} other {Mais #: busque para encontrá-los}}',
        columnMenu: 'Opções de {column}',
        sortAscending: 'Ordem crescente',
        sortDescending: 'Ordem decrescente',
        clearSort: 'Tirar a ordenação',
        pinStart: 'Fixar no início',
        pinEnd: 'Fixar no fim',
        unpin: 'Desafixar',
        fitColumn: 'Autoajustar esta coluna',
        fitAllColumns: 'Autoajustar todas as colunas',
        pinColumn: 'Fixar coluna',
        noPin: 'Não fixar',
        valueAggregation: 'Agregação de valor',
        moveLeft: 'Mover para a esquerda',
        moveRight: 'Mover para a direita',
        pickColumns: 'Escolher colunas',
        hideColumn: 'Ocultar coluna',
        resetColumns: 'Restaurar colunas',
        copy: 'Copiar',
        copyRow: 'Copiar linha',
        exportCsv: 'Exportar para CSV',
        exportExcel: 'Exportar para Excel',
        cellsChanged: '{count, plural, =0 {Nenhuma célula alterada} one {# célula alterada} other {# células alteradas}}',
        cellsChangedRefused: '{count, plural, =0 {Nenhuma célula alterada} one {# célula alterada} other {# células alteradas}}, {refused, plural, one {# recusada} other {# recusadas}}',
        moveRow: 'Mover linha',
        dragHandle: 'Alça de arraste',
        moved: 'Movida para a linha {position} de {count}',
        sideBar: 'Painéis de ferramentas',
        columnsPanel: 'Colunas',
        filtersPanel: 'Filtros',
        searchColumns: 'Buscar colunas',
        clearAllFilters: 'Limpar todos os filtros',
        moveColumn: 'Mover {column}',
        noFilters: 'Nenhuma coluna pode ser filtrada aqui.',
        dictionaryPanel: 'Dicionário de dados',
        columnInfo: 'Sobre {column}',
        formula: 'Fórmula',
        noDescription: 'Ainda sem descrição.',
        hiddenColumn: 'Oculta',
        drawerVisible: 'Colunas visíveis',
        drawerOrganize: 'Organização',
        drawerValues: 'Valores de coluna',
        drawerVisibleHelp: 'Escolha as colunas que a tabela mostra e arraste-as para a ordem que quiser.',
        drawerOrganizeHelp: 'Agrupe as linhas por uma coluna, e por outra dentro dela; ou transforme a tabela numa tabela dinâmica.',
        drawerValuesHelp: 'Escolha como cada coluna de números é calculada nos grupos e nos totais.',
        drawerAll: 'Todos',
        drawerMoveHint: 'Ctrl e as setas a movem.',
        drawerGroupBy: 'Agrupar',
        drawerSubgroup: 'Subgrupo',
        drawerNone: 'Nenhum',
        drawerRowGroups: 'Grupo de linhas',
        drawerNoGrouping: 'Nenhum agrupamento selecionado.',
        drawerNoValues: 'Nenhuma coluna de números para calcular.',
        drawerClearValues: 'Limpar valores',
        drawerColumn: 'Coluna',
        drawerValue: 'Valor',
        drawerCancel: 'Cancelar',
        drawerApply: 'Aplicar',
        download: 'Baixar',
        excelFile: 'Excel (.xlsx)',
        csvFile: 'CSV (.csv)',
        dimension: 'Dimensão',
        metric: 'Métrica',
        source: 'Fonte: {source}',
        notes: 'Observações',
        module: 'Módulo · {module}',
        sparkline: '{count} pontos, de {first} a {last}, menor {min}, maior {max}',
        toolbar: 'Ferramentas da tabela',
        density: 'Densidade das linhas',
        densities: { small: 'Compacta', normal: 'Normal', large: 'Confortável' },
        layoutCards: 'Ver em grade',
        layoutTable: 'Ver em lista',
        pivotPanel: 'Pivô',
        pivotMode: 'Modo pivô',
        pivotRows: 'Linhas',
        pivotColumns: 'Colunas',
        pivotValues: 'Valores',
        pivotFields: 'Campos',
        pivotDropHere: 'Arraste campos para cá',
        pivotAddTo: 'Adicionar em {zone}',
        pivotRemove: 'Remover {field} de {zone}',
        pivotFieldOptions: 'Opções de {field}',
        pivotHow: 'Como {field} é calculado',
        aggregates: { sum: 'Soma', avg: 'Média', min: 'Mínimo', max: 'Máximo', count: 'Contagem', first: 'Primeiro', last: 'Último', custom: 'Personalizado' },
        statusRows: '{count, plural, =0 {Nenhuma linha} one {# linha} other {# linhas}}',
        statusFiltered: '{count} de {total, plural, one {# linha} other {# linhas}}',
        statusSelected: '{count} selecionadas',
        statusCount: 'Contagem: {count}',
        statusSum: 'Soma: {value}',
        statusAvg: 'Média: {value}',
        statusMin: 'Mín.: {value}',
        statusMax: 'Máx.: {value}'
    }
};
