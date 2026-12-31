
// ==UserScript==
// @name         TagChat
// @namespace    http://tampermonkey.net/
// @version      2.9.0
// @description  Мгновенный парсинг проектов. Яркие адаптивные бейджи для светлой и тёмной темы.
// @author       Calvin
// @match        https://sparkmoth.com/*
// @match        https://blueripple.xyz/*
// @updateURL    https://raw.githubusercontent.com/Ridikxs/tampermonkey-scripts/main/TagChat.user.js
// @downloadURL  https://raw.githubusercontent.com/Ridikxs/tampermonkey-scripts/main/TagChat.user.js
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const TARGET_TAGS_REGEX =
        /^(VIP|PRIVIP|PREVIP|.*_V2|Duplicate - Phone|Reactivation|Highroll)$/i;

    const dataCache = new Map();

    const ATTR_TO_HIDE = [
        'project',
        'language',
        'usertime',
        'usertag',
        'loyaltylevel',
        'lastdepositdate',
        'devicetype',
        'duplicatelevel',
        'validationlevel',
        'dateofbirth',
        'depositamount',
        'channel type'
    ];


    // =========================================================
    // STYLES — VIBRANT LIGHT / DARK
    // =========================================================

    function initStyles() {

        if (document.getElementById('tagchat-styles')) return;

        const style = document.createElement('style');

        style.id = 'tagchat-styles';

        style.textContent = `

            /* ================================================
               BASE
            ================================================ */

            .custom-badges-wrapper .tagchat-badge {

                display: inline-flex;
                align-items: center;
                justify-content: center;

                padding: 3px 7px;

                border-radius: 5px;

                font-size: 10px;
                font-weight: 700;

                letter-spacing: .25px;
                line-height: 1.35;

                white-space: nowrap;

                border: 1px solid transparent;

                box-shadow:
                    inset 0 1px 0 rgba(255,255,255,.18),
                    0 1px 3px rgba(0,0,0,.05);

                transition:
                    transform .18s ease,
                    box-shadow .18s ease,
                    filter .18s ease,
                    background .18s ease;

                user-select: none;
            }


            /* Hover */

            .custom-badges-wrapper .tagchat-badge:hover {

                transform: translateY(-1px);

                filter: saturate(1.18) brightness(1.04);

                box-shadow:
                    inset 0 1px 0 rgba(255,255,255,.25),
                    0 3px 9px rgba(0,0,0,.12);
            }



            /* ================================================
               LIGHT THEME
            ================================================ */


            /* PROJECT — ELECTRIC BLUE */

            .tagchat-project {

                background:
                    linear-gradient(
                        135deg,
                        #dbeafe 0%,
                        #bfdbfe 100%
                    );

                border-color: #60a5fa !important;

                color: #1d4ed8;

                text-shadow:
                    0 1px 0 rgba(255,255,255,.7);
            }


            /* VIP — PREMIUM GOLD */

            .tagchat-vip {

                background:
                    linear-gradient(
                        135deg,
                        #fef08a 0%,
                        #fbbf24 100%
                    );

                border-color: #d97706 !important;

                color: #78350f;

                box-shadow:
                    inset 0 1px 0 rgba(255,255,255,.45),
                    0 1px 5px rgba(245,158,11,.17) !important;
            }


            /* DUPLICATE — CRIMSON RED */

            .tagchat-duplicate {

                background:
                    linear-gradient(
                        135deg,
                        #fecaca 0%,
                        #fca5a5 100%
                    );

                border-color: #ef4444 !important;

                color: #991b1b;
            }


            /* REACTIVATION — EMERALD */

            .tagchat-reactivation {

                background:
                    linear-gradient(
                        135deg,
                        #a7f3d0 0%,
                        #6ee7b7 100%
                    );

                border-color: #10b981 !important;

                color: #065f46;
            }


            /* HIGHROLL — HOT PINK / ROSE */

            .tagchat-highroll {

                background:
                    linear-gradient(
                        135deg,
                        #fbcfe8 0%,
                        #f9a8d4 100%
                    );

                border-color: #ec4899 !important;

                color: #9d174d;
            }


            /* PERSONAL V2 — VIOLET */

            .tagchat-v2 {

                background:
                    linear-gradient(
                        135deg,
                        #e9d5ff 0%,
                        #d8b4fe 100%
                    );

                border-color: #a855f7 !important;

                color: #6b21a8;
            }


            /* OTHER — SLATE */

            .tagchat-other {

                background:
                    linear-gradient(
                        135deg,
                        #e2e8f0 0%,
                        #cbd5e1 100%
                    );

                border-color: #94a3b8 !important;

                color: #334155;
            }



            /* ================================================
               DARK THEME
            ================================================ */


            /* PROJECT */

            .dark .tagchat-project,
            [data-theme="dark"] .tagchat-project {

                background:
                    linear-gradient(
                        135deg,
                        rgba(37,99,235,.32),
                        rgba(59,130,246,.18)
                    );

                border-color: #3b82f6 !important;

                color: #93c5fd;

                text-shadow:
                    0 0 7px rgba(59,130,246,.35);
            }


            /* VIP */

            .dark .tagchat-vip,
            [data-theme="dark"] .tagchat-vip {

                background:
                    linear-gradient(
                        135deg,
                        rgba(217,119,6,.40),
                        rgba(245,158,11,.20)
                    );

                border-color: #d97706 !important;

                color: #fde68a;

                text-shadow:
                    0 0 8px rgba(251,191,36,.4);

                box-shadow:
                    inset 0 1px 0 rgba(255,255,255,.12),
                    0 0 7px rgba(245,158,11,.15) !important;
            }


            /* DUPLICATE */

            .dark .tagchat-duplicate,
            [data-theme="dark"] .tagchat-duplicate {

                background:
                    linear-gradient(
                        135deg,
                        rgba(220,38,38,.33),
                        rgba(239,68,68,.15)
                    );

                border-color: #ef4444 !important;

                color: #fca5a5;

                text-shadow:
                    0 0 7px rgba(239,68,68,.3);
            }


            /* REACTIVATION */

            .dark .tagchat-reactivation,
            [data-theme="dark"] .tagchat-reactivation {

                background:
                    linear-gradient(
                        135deg,
                        rgba(5,150,105,.34),
                        rgba(16,185,129,.15)
                    );

                border-color: #10b981 !important;

                color: #6ee7b7;

                text-shadow:
                    0 0 7px rgba(16,185,129,.3);
            }


            /* HIGHROLL */

            .dark .tagchat-highroll,
            [data-theme="dark"] .tagchat-highroll {

                background:
                    linear-gradient(
                        135deg,
                        rgba(219,39,119,.35),
                        rgba(244,63,94,.17)
                    );

                border-color: #ec4899 !important;

                color: #f9a8d4;

                text-shadow:
                    0 0 7px rgba(236,72,153,.3);
            }


            /* V2 */

            .dark .tagchat-v2,
            [data-theme="dark"] .tagchat-v2 {

                background:
                    linear-gradient(
                        135deg,
                        rgba(124,58,237,.36),
                        rgba(168,85,247,.18)
                    );

                border-color: #a855f7 !important;

                color: #e9d5ff;

                text-shadow:
                    0 0 7px rgba(168,85,247,.35);
            }


            /* OTHER */

            .dark .tagchat-other,
            [data-theme="dark"] .tagchat-other {

                background:
                    linear-gradient(
                        135deg,
                        rgba(100,116,139,.32),
                        rgba(148,163,184,.14)
                    );

                border-color: #64748b !important;

                color: #e2e8f0;
            }



            /* ================================================
               COMMON HOVER GLOW
            ================================================ */

            .custom-badges-wrapper .tagchat-project:hover {
                box-shadow:
                    0 0 9px rgba(59,130,246,.30) !important;
            }

            .custom-badges-wrapper .tagchat-vip:hover {
                box-shadow:
                    0 0 10px rgba(245,158,11,.35) !important;
            }

            .custom-badges-wrapper .tagchat-duplicate:hover {
                box-shadow:
                    0 0 9px rgba(239,68,68,.30) !important;
            }

            .custom-badges-wrapper .tagchat-reactivation:hover {
                box-shadow:
                    0 0 9px rgba(16,185,129,.30) !important;
            }

            .custom-badges-wrapper .tagchat-highroll:hover {
                box-shadow:
                    0 0 9px rgba(236,72,153,.30) !important;
            }

            .custom-badges-wrapper .tagchat-v2:hover {
                box-shadow:
                    0 0 9px rgba(168,85,247,.30) !important;
            }


            /* ================================================
               GROUP BADGES: VIP / PriVIP / Reactivation
            ================================================ */

            .custom-badges-wrapper .tagchat-badge.tagchat-vip,
            .custom-badges-wrapper .tagchat-badge.tagchat-privip,
            .custom-badges-wrapper .tagchat-badge.tagchat-reactivation {
                gap: 3px;
                padding: 2px 8px;
                border-radius: 999px;
                font-weight: 800;
                letter-spacing: .4px;
            }

            .custom-badges-wrapper .tagchat-badge.tagchat-vip {
                background: linear-gradient(135deg, #fde68a 0%, #fbbf24 45%, #d97706 100%);
                border-color: #b45309 !important;
                color: #451a03;
                text-shadow: 0 1px 0 rgba(255,255,255,.45);
                box-shadow: inset 0 1px 0 rgba(255,255,255,.55), 0 1px 5px rgba(217,119,6,.45) !important;
            }

            .custom-badges-wrapper .tagchat-badge.tagchat-privip {
                background: linear-gradient(135deg, #818cf8 0%, #6366f1 45%, #4338ca 100%);
                border-color: #3730a3 !important;
                color: #fff;
                text-shadow: 0 1px 1px rgba(0,0,0,.3);
                box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 1px 5px rgba(79,70,229,.45) !important;
            }

            .custom-badges-wrapper .tagchat-badge.tagchat-reactivation {
                background: linear-gradient(135deg, #0f9f6e 0%, #047857 55%, #065f46 100%);
                border-color: #065f46 !important;
                color: #fff;
                text-shadow: 0 1px 1px rgba(0,0,0,.3);
                box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 1px 5px rgba(5,150,105,.45) !important;
            }

            .tagchat-vip::before { content: '★'; }
            .tagchat-privip::before { content: '◆'; }
            .tagchat-reactivation::before { content: '↻'; font-size: 11px; }

        ` + projectStyles();

        document.head.appendChild(style);
    }



    // =========================================================
    // DATA EXTRACTION
    // =========================================================

    function extractData() {

        let tags = [];
        let project = null;
        let status = null;

        const pElements =
            document.querySelectorAll('.is-editable p');

        for (let p of pElements) {

            let text = p.textContent.trim();

            if (
                text.startsWith('[') &&
                text.endsWith(']')
            ) {

                try {

                    const tagsArray = JSON.parse(text);

                    if (Array.isArray(tagsArray)) {

                        const matched = tagsArray.filter(tag => {

                            const t = tag.trim();

                            if (
                                t.toLowerCase() === 'nekontakt_v2'
                            ) {
                                return false;
                            }

                            return TARGET_TAGS_REGEX.test(t);

                        });

                        if (matched.length > 0) {
                            tags = matched;
                        }
                    }

                } catch (e) {}
            }
        }

        return { tags, project, status };
    }



    // =========================================================
    // PLAYER GROUPS (VIP / PriVIP / Reactivation)
    // =========================================================

    const apiPlayers = new Map();   // id разговора -> атрибуты игрока
    const apiAsked = new Map();     // id разговора -> время запроса

    // Какой разговор нарисован в какой карточке: обходим дерево Vue от корня.
    // (Ссылки на элементах вроде __vueParentComponent в боевой сборке Vue нет.)
    function cardConversations() {
        const map = new Map();
        const root = [...document.querySelectorAll('#app, body > div')]
            .find(el => el._vnode)?._vnode;
        const stack = root ? [root] : [];
        while (stack.length) {
            const vnode = stack.pop();
            const component = vnode.component;
            if (component) {
                const chat = component.props?.chat;
                const el = component.subTree?.el;
                if (chat?.meta && el) map.set(el, chat);
                if (component.subTree) stack.push(component.subTree);
            }
            if (vnode.suspense?.activeBranch) stack.push(vnode.suspense.activeBranch);
            if (Array.isArray(vnode.children)) {
                for (const child of vnode.children) {
                    if (child && typeof child === 'object') stack.push(child);
                }
            }
        }
        return map;
    }

    // Запасной путь для открытого разговора: запрос к API Chatwoot.
    async function loadActivePlayer() {
        const route = location.pathname.match(/\/accounts\/(\d+)\/(?:.*\/)?conversations\/(\d+)/);
        if (!route) return;
        const [, account, id] = route;
        if (Date.now() - (apiAsked.get(id) || 0) < 30000) return;
        apiAsked.set(id, Date.now());
        try {
            const headers = { Accept: 'application/json' };
            const prefix = 'cw_d_session_info=';
            const raw = document.cookie.split('; ').find(c => c.startsWith(prefix));
            if (raw) {
                const session = JSON.parse(decodeURIComponent(raw.slice(prefix.length)));
                for (const key of ['access-token', 'client', 'uid']) {
                    if (session[key]) headers[key] = session[key];
                }
            }
            const response = await fetch(`/api/v1/accounts/${account}/conversations/${id}`, {
                credentials: 'same-origin', headers
            });
            if (!response.ok) return;
            const attrs = (await response.json())?.meta?.sender?.custom_attributes;
            if (attrs) {
                apiPlayers.set(id, attrs);
                render();
            }
        } catch (e) {}
    }

    function playerGroups(card, conversations) {
        let attrs = conversations.get(card)?.meta?.sender?.custom_attributes;
        if (!attrs && card.classList.contains('active')) {
            const id = location.pathname.match(/\/conversations\/(\d+)/)?.[1];
            attrs = apiPlayers.get(id);
        }
        if (!attrs) return [];
        const raw = attrs.userTag;
        const list = (Array.isArray(raw) ? raw : String(raw || '').split(','))
            .concat(attrs.client_status || '')
            .map(t => String(t).trim().toLowerCase());
        const groups = [];
        if (list.includes('vip')) groups.push('VIP');
        else if (list.some(t => /^(privip|previp)$/.test(t))) groups.push('PriVIP');
        if (list.includes('reactivation')) groups.push('Reactivation');
        return groups;
    }



    // =========================================================
    // HIDE UNWANTED ATTRIBUTES
    // =========================================================

    function hideUnwantedAttributes() {

        const attributeSpans =
            document.querySelectorAll(
                '.px-4.py-3 h4 span.text-n-slate-12'
            );

        attributeSpans.forEach(span => {

            const name =
                span.textContent.trim().toLowerCase();

            if (
                ATTR_TO_HIDE.some(
                    attr => name.startsWith(attr)
                )
            ) {

                const containerRow =
                    span.closest('.drag-handle');

                if (
                    containerRow &&
                    containerRow.style.display !== 'none'
                ) {
                    containerRow.style.display = 'none';
                }
            }
        });
    }



    // =========================================================
    // PROJECT COLORS
    // =========================================================

    // [класс, как узнать по названию, фон, цвет текста] — цвета со значков проектов
    const PROJECT_COLORS = [
        ['cat', /cat/i, '#ff00ff', '#fff'],
        ['gama', /gama/i, 'linear-gradient(90deg, #ff7a00 0 5px, #735cfc 5px)', '#fff'],
        ['daddy', /daddy/i, '#8108e0', '#fff'],
        ['kent', /kent/i, '#ff0068', '#fff'],
        ['r7', /(^|[^a-z0-9])[rр]7/i, '#ffd600', '#2b2300'],
        ['kometa', /kometa|комета/i, '#81a8ff', '#0b1a3d'],
        ['arkada', /arkada|аркада/i, '#1fa9f5', '#04263a']
    ];

    function getProjectClass(name) {
        const found = PROJECT_COLORS.find(p => p[1].test(name));
        return found ? `tagchat-project tagchat-p-${found[0]}` : 'tagchat-project';
    }

    function projectStyles() {
        return PROJECT_COLORS.map(([key, , background, color]) => `
            .custom-badges-wrapper .tagchat-badge.tagchat-p-${key} {
                background: ${background};
                border-color: transparent !important;
                color: ${color};
                text-shadow: ${color === '#fff' ? '0 1px 1px rgba(0,0,0,.35)' : 'none'};
                ${key === 'gama' ? 'padding-left: 10px;' : ''}
            }`).join('');
    }



    // =========================================================
    // TAG CLASS
    // =========================================================

    function getTagStyle(tagText) {

        const t = tagText.toLowerCase();

        if (t.includes('duplicate')) {
            return 'tagchat-duplicate';
        }

        if (t.includes('reactivation')) {
            return 'tagchat-reactivation';
        }

        if (t.includes('highroll')) {
            return 'tagchat-highroll';
        }

        if (/^(privip|previp)$/.test(t)) {
            return 'tagchat-privip';
        }

        if (t === 'vip') {
            return 'tagchat-vip';
        }

        if (t.includes('_v2')) {
            return 'tagchat-v2';
        }

        return 'tagchat-other';
    }



    // =========================================================
    // HTML ESCAPE
    // =========================================================

    function escapeHTML(value) {

        return String(value ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }



    // =========================================================
    // RENDER
    // =========================================================

    function render() {

        const chatItems =
            document.querySelectorAll('.conversation');

        const conversations = cardConversations();

        chatItems.forEach(chat => {

            const nameEl =
                chat.querySelector('.conversation--user');

            if (!nameEl) return;

            const chatName =
                nameEl.textContent.trim();

            const cached =
                dataCache.get(chatName) || {
                    tags: [],
                    project: null,
                    status: null
                };

            const titleContainer =
                nameEl.previousElementSibling;

            if (!titleContainer) return;

            const sourceContainer =
                titleContainer.querySelector('[title]');

            if (!sourceContainer) return;


            // Hide original elements

            const originalElements =
                sourceContainer.querySelectorAll(
                    '.inline-flex, .truncate'
                );

            originalElements.forEach(el => {

                if (el.style.display !== 'none') {
                    el.style.display = 'none';
                }
            });


            let dProj = cached.project;
            let dStat = cached.status;


            if (!dProj) {

                const fullText =
                    sourceContainer.getAttribute('title') || '';

                if (fullText) {

                    const match = fullText.match(
                        /^(.*?)(?:\s+(VIP|PRIVIP|PREVIP|REGULAR|TG|.*_V2))?$/i
                    );

                    dProj = match
                        ? match[1].trim()
                        : fullText;

                    dStat = match && match[2]
                        ? match[2].toUpperCase()
                        : null;
                }
            }


            // Badge wrapper

            let badgeWrapper =
                sourceContainer.querySelector(
                    '.custom-badges-wrapper'
                );

            if (!badgeWrapper) {

                badgeWrapper =
                    document.createElement('div');

                badgeWrapper.className =
                    'custom-badges-wrapper flex items-center gap-1 flex-wrap w-full';

                sourceContainer.appendChild(badgeWrapper);
            }


            // Один бейдж на группу. VIP старше PriVIP.
            const names = [dStat, ...playerGroups(chat, conversations), ...(cached.tags || [])]
                .filter(Boolean)
                .map(t => /^(privip|previp)$/i.test(t) ? 'PriVIP'
                    : /^vip$/i.test(t) ? 'VIP'
                    : /^reactivation$/i.test(t) ? 'Reactivation' : t);
            const isVip = names.includes('VIP');
            const badges = [...new Set(names)].filter(t => !(isVip && t === 'PriVIP'));

            let html = '';

            if (dProj) {
                html += `<span class="tagchat-badge ${getProjectClass(dProj)}">${escapeHTML(dProj)}</span>`;
            }

            badges.forEach(t => {
                html += `<span class="tagchat-badge ${getTagStyle(t)}">${escapeHTML(t)}</span>`;
            });


            if (badgeWrapper.innerHTML !== html) {

                badgeWrapper.innerHTML = html;
            }

        });
    }



    // =========================================================
    // OBSERVER
    // =========================================================

    let observerTimeout = null;

    const observer = new MutationObserver(() => {

        if (observerTimeout) {
            clearTimeout(observerTimeout);
        }

        observerTimeout = setTimeout(() => {

            const activeChat =
                document.querySelector('.conversation.active');

            if (activeChat) {

                const nameEl =
                    activeChat.querySelector('.conversation--user');

                if (nameEl) {

                    const activeName =
                        nameEl.textContent.trim();

                    const extracted =
                        extractData();

                    const existing =
                        dataCache.get(activeName) || {
                            tags: [],
                            project: null,
                            status: null
                        };

                    dataCache.set(activeName, {

                        tags: extracted.tags.length > 0
                            ? extracted.tags
                            : existing.tags,

                        project:
                            extracted.project || existing.project,

                        status:
                            extracted.status || existing.status

                    });
                }
            }

            hideUnwantedAttributes();

            render();

        }, 200);
    });



    // =========================================================
    // INITIALIZATION
    // =========================================================

    initStyles();

    observer.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true
    });

    setInterval(() => {

        loadActivePlayer();
        render();
        hideUnwantedAttributes();

    }, 2000);

    render();
    hideUnwantedAttributes();

})();
