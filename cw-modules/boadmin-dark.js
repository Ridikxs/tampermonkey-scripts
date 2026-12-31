// ==UserScript==
// @name         Бэкофис: тёмная тема
// @namespace    cw-platform
// @version      1.0.0
// @description  Мягкая тёмная тема для бэкофиса с кнопкой переключения.
// @match        https://*.boadmin.org/*
// @match        https://*.fundist.org/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function boot() {
    'use strict';

    // В самом начале загрузки страницы корневого элемента может ещё не быть.
    if (!document.documentElement) {
        new MutationObserver((records, observer) => {
            if (document.documentElement) { observer.disconnect(); boot(); }
        }).observe(document, { childList: true });
        return;
    }

    const KEY = 'cw-dark-theme';
    const root = document.documentElement;
    const enabled = () => localStorage.getItem(KEY) !== 'off';
    const apply = () => root.classList.toggle('cw-dark', enabled());

    // Мягкие цвета: не чёрный фон и не белый текст, чтобы глаза не уставали.
    const CSS = `
    @media screen {
    html.cw-dark { color-scheme: dark; --bg:#171a1f; --card:#1f232a; --soft:#262b33; --line:#343b46;
        --text:#cfd4dc; --muted:#8d96a5; --link:#7fb4ff; --accent:#2f9e7e; }
    html.cw-dark body, html.cw-dark #wrapper, html.cw-dark #page-wrapper, html.cw-dark .gray-bg,
    html.cw-dark .wrapper-content { background:var(--bg) !important; color:var(--text) !important; }
    html.cw-dark :is(.white-bg, .ibox, .ibox-title, .ibox-content, .ibox-footer, .panel, .panel-body,
        .panel-heading, .panel-footer, .well, .modal-content, .modal-header, .modal-body, .modal-footer,
        .dropdown-menu, .popover, .popover-content, .popover-title, .list-group-item, .tab-content,
        .tab-pane, .fun-page-header, .fun-navbar, .navbar-container-sticky, .footer, .nav-tabs > li.active > a,
        .select2-dropdown, .select2-results, .bootstrap-datetimepicker-widget, .datepicker, .clockpicker-popover,
        .ui-autocomplete, .ui-dialog, .ui-widget-content, .wysihtml5-toolbar, fieldset, .query-builder .rules-group-container,
        .query-builder .rule-container) {
        background-color:var(--card) !important; border-color:var(--line) !important; color:var(--text) !important; }
    html.cw-dark :is(h1,h2,h3,h4,h5,h6,label,legend,strong,b,dt,dd,.modal-title,.ibox-title h5,.text-highlight) {
        color:#e3e7ee !important; }
    html.cw-dark :is(small,.text-muted,.help-block,.no-data) { color:var(--muted) !important; }
    html.cw-dark :is(a,.text-navy,.text-link,.btn-link) { color:var(--link); }
    html.cw-dark hr, html.cw-dark :is(.border-bottom,.hr-line-dashed,.hr-line-solid) { border-color:var(--line) !important; }

    html.cw-dark :is(table,.table) { background-color:var(--card) !important; color:var(--text) !important; }
    html.cw-dark :is(.table th,.table td,table.table-bordered,.table > thead > tr > th, .table > tbody > tr > td) {
        border-color:var(--line) !important; }
    html.cw-dark :is(thead th,.table > thead > tr > th) { background-color:var(--soft) !important; color:#e3e7ee !important; }
    html.cw-dark .table-striped > tbody > tr:nth-of-type(odd) { background-color:#232830 !important; }
    html.cw-dark .table-hover > tbody > tr:hover, html.cw-dark .table-hover > tbody > tr:hover > td {
        background-color:#2b313b !important; }

    html.cw-dark :is(input:not([type=checkbox]):not([type=radio]):not([type=submit]):not([type=button]),
        select, textarea, .form-control, .input-group-addon, .select2-selection, .select2-search__field,
        [contenteditable=true]) {
        background-color:#14171c !important; border-color:var(--line) !important; color:var(--text) !important; }
    html.cw-dark ::placeholder { color:#727b8a !important; }
    html.cw-dark :is(.form-control,input,textarea,select):focus { border-color:#4b7bc0 !important; }
    html.cw-dark :is(.form-control[disabled], .form-control[readonly], fieldset[disabled] .form-control) { opacity:.65; }
    html.cw-dark .select2-selection__rendered { color:var(--text) !important; }
    html.cw-dark .select2-results__option[aria-selected=true] { background:var(--soft) !important; }
    html.cw-dark .select2-results__option--highlighted { background:#35507a !important; color:#fff !important; }
    html.cw-dark .checkbox label::before, html.cw-dark .radio label::before {
        background-color:#14171c !important; border-color:#566073 !important; }

    html.cw-dark :is(.btn-default,.btn-white,.fun-nav-logout .btn,.btn-default-nav) {
        background-color:var(--soft) !important; border-color:var(--line) !important; color:var(--text) !important; }
    html.cw-dark :is(.btn-default,.btn-white):hover { background-color:#313844 !important; }
    html.cw-dark .btn-outline:not(:hover):not(.btn-default):not(.btn-white) { background-color:transparent !important; }

    html.cw-dark .pagination > li > :is(a,span) {
        background-color:var(--card) !important; border-color:var(--line) !important; color:var(--text) !important; }
    html.cw-dark .pagination > .active > :is(a,span) { background-color:#35507a !important; color:#fff !important; }
    html.cw-dark .dropdown-menu > li > a { color:var(--text) !important; }
    html.cw-dark .dropdown-menu > li > a:hover, html.cw-dark .dropdown-menu > .active > a { background:var(--soft) !important; }
    html.cw-dark .nav-tabs, html.cw-dark .nav-tabs > li > a { border-color:var(--line) !important; }
    html.cw-dark .close { color:#fff !important; opacity:.6; text-shadow:none; }
    html.cw-dark :is(pre,code) { background:#14171c !important; color:#c9d4e5 !important; border-color:var(--line) !important; }

    /* Боковое меню: тот же фиолетовый, но приглушённый */
    html.cw-dark :is(.navbar-static-side, .navbar-static-side .sidebar-collapse, .nav.metismenu li,
        .project-name, .fundist-logo, .fundist-logo-mini-container) { background:#1d1830 !important; }
    html.cw-dark :is(.nav.metismenu > li.active, .nav.metismenu li.mm-active > a, .nav > li.active_item,
        .navbar-default .nav > li > a:hover) { background:#342a56 !important; color:#fff !important; }
    html.cw-dark .navbar-static-side .nav > li a { color:#b8bfd0 !important; }
    html.cw-dark .navbar-static-side .nav > li.mm-active > a { color:#fff !important; }
    html.cw-dark img { filter:brightness(.9); }

    /* Всё светлое, что осталось (страницы, которые правила выше не знают) */
    html.cw-dark [data-cw-bg] { background-color:var(--cw-bg) !important; background-image:none !important; }
    html.cw-dark [data-cw-fg] { color:var(--cw-fg) !important; }
    html.cw-dark [data-cw-bd] { border-color:var(--line) !important; }
    }
    #cw-dark-toggle { position:fixed; right:14px; bottom:64px; z-index:2147483000; width:38px; height:38px;
        border-radius:50%; border:1px solid #6b7482; background:#262b33; color:#fff; font-size:17px;
        cursor:pointer; box-shadow:0 2px 8px rgba(0,0,0,.35); opacity:.75; padding:0; }
    #cw-dark-toggle:hover { opacity:1; }
    @media print { #cw-dark-toggle { display:none; } }
    `;

    const style = document.createElement('style');
    style.id = 'cw-dark-style';
    style.textContent = CSS;
    apply();
    root.appendChild(style);

    // ---------- доработка по факту: перекрашиваем то, что осталось светлым ----------
    const SKIP = /^(SCRIPT|STYLE|LINK|META|OPTION|OPTGROUP|IMG|SVG|PATH|CANVAS|VIDEO|IFRAME|BR|NOSCRIPT)$/i;

    function parse(color) {
        const m = color.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
        return m ? { r: +m[1], g: +m[2], b: +m[3], a: m[4] === undefined ? 1 : +m[4] } : null;
    }

    function hsl({ r, g, b }) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
        const l = (max + min) / 2;
        const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
        let h = 0;
        if (d) h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return { h: Math.round(h * 60), s, l };
    }

    const luma = c => (0.299 * c.r + 0.587 * c.g + 0.114 * c.b) / 255;

    // Фон, на котором реально лежит текст элемента.
    function darkBehind(el) {
        for (; el && el !== root; el = el.parentElement) {
            if (el.hasAttribute('data-cw-bg')) return true;
            const bg = parse(getComputedStyle(el).backgroundColor);
            if (bg && bg.a > 0.5) return luma(bg) < 0.45;
        }
        return true;
    }

    function fix(el) {
        if (SKIP.test(el.tagName) || el.ownerSVGElement || el.id === 'cw-dark-toggle') return;
        const css = getComputedStyle(el);
        const bg = parse(css.backgroundColor);
        if (bg && bg.a > 0.5 && !el.hasAttribute('data-cw-bg')) {
            const c = hsl(bg);
            if (c.l > 0.75) {
                // Серое и белое — в цвет карточки, пастельные подсветки сохраняют оттенок.
                const tinted = c.s > 0.25 && c.l < 0.97;
                el.style.setProperty('--cw-bg', tinted ? `hsl(${c.h}, 35%, 21%)` : '#1f232a');
                el.setAttribute('data-cw-bg', '');
            }
        }
        // Светлые рамки на тёмном фоне слепят не меньше белых блоков.
        const border = css.borderTopWidth !== '0px' || css.borderBottomWidth !== '0px'
            ? parse(css.borderTopWidth !== '0px' ? css.borderTopColor : css.borderBottomColor) : null;
        if (border && border.a > 0.3 && hsl(border).l > 0.75) el.setAttribute('data-cw-bd', '');
        const hasText = [...el.childNodes].some(n => n.nodeType === 3 && n.nodeValue.trim());
        if (hasText && !el.hasAttribute('data-cw-fg')) {
            const fg = parse(css.color);
            if (fg && luma(fg) < 0.45 && darkBehind(el)) {
                const c = hsl(fg);
                el.style.setProperty('--cw-fg', c.s > 0.35 ? `hsl(${c.h}, 65%, 72%)` : '#cfd4dc');
                el.setAttribute('data-cw-fg', '');
            }
        }
    }

    const queue = new Set();
    let scheduled = false;

    function work() {
        scheduled = false;
        if (!enabled()) return;
        const started = performance.now();
        for (const el of queue) {
            queue.delete(el);
            if (el.isConnected) fix(el);
            if (performance.now() - started > 12) break;   // не подвешиваем страницу
        }
        if (queue.size) schedule();
    }

    function schedule() {
        if (!scheduled) {
            scheduled = true;
            setTimeout(work, 30);
        }
    }

    function add(node) {
        if (node.nodeType !== 1 || SKIP.test(node.tagName)) return;
        queue.add(node);
        for (const el of node.querySelectorAll('*')) {
            if (!SKIP.test(el.tagName)) queue.add(el);
        }
        schedule();
    }

    function toggleButton() {
        if (window !== window.top || document.getElementById('cw-dark-toggle')) return;
        const button = document.createElement('button');
        button.id = 'cw-dark-toggle';
        button.type = 'button';
        const paint = () => {
            button.textContent = enabled() ? '☀️' : '🌙';
            button.title = enabled() ? 'Светлая тема' : 'Тёмная тема';
        };
        button.addEventListener('click', () => {
            localStorage.setItem(KEY, enabled() ? 'off' : 'on');
            apply();
            paint();
            add(document.body);
        });
        paint();
        document.body.appendChild(button);
    }

    function start() {
        toggleButton();
        add(document.body);
        new MutationObserver(records => {
            for (const record of records) record.addedNodes.forEach(add);
        }).observe(document.body, { childList: true, subtree: true });
        // Стили самой страницы могут догрузиться позже.
        window.addEventListener('load', () => add(document.body), { once: true });
    }

    // Выбор, сделанный в другой вкладке.
    window.addEventListener('storage', event => {
        if (event.key === KEY) { apply(); if (document.body) add(document.body); }
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', start, { once: true });
    } else {
        start();
    }
})();
