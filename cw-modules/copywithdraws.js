// ==UserScript==
// @name         CopyWithdraws
// @namespace    http://tampermonkey.net/
// @version      2.6.0
// @description  Копирование выводов: по одному и несколько выбранных, в том числе завершённых.
// @author       Calvin/River/Will
// @match        https://www2.fundist.org/ru/Users/Summary*
// @match        https://www7.fundist.org/ru/Users/Summary*
// @match        https://backoffice.r7.casino/ru/Users/Summary*
// @match        https://backoffice.catcasino.com/ru/Users/Summary*
// @match        https://backoffice.gama.casino/ru/Users/Summary*
// @match        https://backoffice.daddy.casino/ru/Users/Summary*
// @match        https://backoffice.spark.casino/ru/Users/Summary*
// @match        https://backoffice.mers.casino/ru/Users/Summary*
// @match        https://backoffice.kent.casino/ru/Users/Summary*
// @match        https://backoffice.kometa.casino/ru/Users/Summary*
// @match        https://www9.fundist.org/ru/Users/Summary*
// @match        https://backoffice.arkada.casino/ru/Users/Summary*
// @match        https://ct.boadmin.org/ru/Users/Summary*
// @match        https://gm.boadmin.org/ru/Users/Summary*
// @match        https://dy.boadmin.org/ru/Users/Summary*
// @match        https://mr.boadmin.org/ru/Users/Summary*
// @match        https://kn.boadmin.org/ru/Users/Summary*
// @match        https://rs.boadmin.org/ru/Users/Summary*
// @match        https://kt.boadmin.org/ru/Users/Summary*
// @match        https://ak.boadmin.org/ru/Users/Summary*
// @updateURL    https://raw.githubusercontent.com/Ridikxs/tampermonkey-scripts/main/CopyWithdraws.user.js
// @downloadURL  https://raw.githubusercontent.com/Ridikxs/tampermonkey-scripts/main/CopyWithdraws.user.js
// @grant        GM_setClipboard
// ==/UserScript==

(function() {
    'use strict';


    // =========================================================
    // USER INFO
    // =========================================================

    function getUserInfoFromHeader() {

        const userIdEl =
            document.querySelector('#SummaryUserId');

        const userId =
            userIdEl
                ? userIdEl.textContent.trim()
                : '';


        let userStatus = ' ';


        const statusesContainer =
            document.querySelector(
                '#summary-header > div.fun-page-header__statuses'
            );


        if (statusesContainer) {

            const nodes =
                statusesContainer.children;

            let bestPriority = 0;
            let bestStatus = ' ';


            for (let i = 0; i < nodes.length; i++) {

                const txt =
                    nodes[i].textContent.trim();

                let prio = 0;


                if (txt.toLowerCase() === 'highroll') {

                    prio = 5;

                } else if (txt.toLowerCase() === 'vip') {

                    prio = 4;

                } else if (txt === 'PreVIP') {

                    prio = 3;

                } else if (txt === 'PriVip') {

                    prio = 2;

                } else if (txt === 'Privip') {

                    prio = 1;
                }


                if (prio > bestPriority) {

                    bestPriority = prio;
                    bestStatus = txt;
                }
            }


            if (bestPriority > 0) {

                userStatus = bestStatus;
            }
        }


        let projectName = '';


        const projectNameEl =
            document.querySelector(
                '.navbar-default.navbar-static-side .project-name.word-break'
            );


        if (projectNameEl) {

            projectName =
                projectNameEl.textContent.trim();
        }


        if (!projectName) {

            const currentLoginEl =
                document.querySelector('#CurrentLogin');


            if (currentLoginEl) {

                const dataLogin =
                    currentLoginEl.getAttribute('data-login') || '';


                if (dataLogin) {

                    const idx =
                        dataLogin.indexOf('_');


                    if (idx > 0) {

                        projectName =
                            dataLogin.substring(0, idx);

                    } else {

                        projectName =
                            dataLogin;
                    }
                }
            }
        }


        return {
            userId,
            userStatus,
            projectName
        };
    }



    // =========================================================
    // PAYMENT SYSTEM DETECTION
    // =========================================================

    function getPaymentSystemInfo(paymentSystem) {

        const ps =
            (paymentSystem || '').trim();


        const lowerPs =
            ps.toLowerCase();


        /*
         * =====================================================
         * KAURI
         *
         * Kauri
         * KTTT
         *
         * Полное название метода → PS
         * =====================================================
         */

        if (
            /^kauri\b/i.test(ps) ||
            /^kttt\b/i.test(ps)
        ) {

            return {

                psTitle: ps,

                showOriginal: false
            };
        }


        /*
         * =====================================================
         * PAYCOS
         *
         * PTTT
         *
         * Полное название метода → PS
         * =====================================================
         */

        if (
            /^paycos\b/i.test(ps) ||
            /^pttt\b/i.test(ps)
        ) {

            return {

                psTitle: ps,

                showOriginal: false
            };
        }


        /*
         * =====================================================
         * CRYPTO
         *
         * Для криптовалюты всегда используем
         * полное название метода в PS.
         * =====================================================
         */

        const cryptoPatterns = [

            'crypto',
            'cryptocurrency',

            'bitcoin',
            'btc',

            'ethereum',
            'eth',

            'tether',
            'usdt',

            'usd coin',
            'usdc',

            'tron',
            'trx',

            'litecoin',
            'ltc',

            'binance coin',
            'bnb',

            'ripple',
            'xrp',

            'dogecoin',
            'doge',

            'solana',
            'sol',

            'polygon',
            'matic',

            'avalanche',
            'avax',

            'dash',

            'monero',
            'xmr',

            'toncoin',
            'ton'
        ];


        const isCrypto =
            cryptoPatterns.some(
                pattern =>
                    lowerPs.includes(pattern)
            );


        if (isCrypto) {

            return {

                psTitle: ps,

                showOriginal: false
            };
        }


        /*
         * =====================================================
         * HGATE
         *
         * HTTT / Hgate → Hub
         * Оригинальное название показываем ниже.
         * =====================================================
         */

        if (
            /^httt\b/i.test(ps) ||
            /^hgate\b/i.test(ps)
        ) {

            return {

                psTitle: 'Hub',

                showOriginal: true
            };
        }


        /*
         * =====================================================
         * BEEZYY
         *
         * BTTT / Beezyy → Hub
         * Оригинальное название показываем ниже.
         * =====================================================
         */

        if (
            /^bttt\b/i.test(ps) ||
            /^beezyy\b/i.test(ps)
        ) {

            return {

                psTitle: 'Hub',

                showOriginal: true
            };
        }


        /*
         * =====================================================
         * ВСЁ ОСТАЛЬНОЕ
         *
         * По умолчанию → Hub
         * Оригинальный метод показываем ниже.
         * =====================================================
         */

        return {

            psTitle: 'Hub',

            showOriginal: true
        };
    }



    // =========================================================
    // STATUS NORMALIZATION
    // =========================================================

    function normalizeStatus(status) {

        const s =
            (status || '').toLowerCase();


        if (s === 'highroll') {

            return 'VIP';
        }


        if (s === 'vip') {

            return 'VIP';
        }


        if (
            s === 'previp' ||
            s === 'privip'
        ) {

            return 'PriVIP';
        }


        return '';
    }



    // =========================================================
    // ТЕКСТ ДЛЯ КОПИРОВАНИЯ
    // Одна заявка — тот же текст, что и раньше; несколько — шапка клиента один раз.
    // =========================================================

    function client() {
        const { userId, userStatus, projectName } = getUserInfoFromHeader();
        const status = normalizeStatus(userStatus);
        return { userId, project: status ? `${status} ${projectName}` : projectName };
    }

    function idText(w) {
        return [
            `ID: ${w.requestId}`,
            `Дата: ${w.date}`,
            `Сумма: ${w.amount}`,
            `Платежная система: ${w.paymentSystem}`,
            `Реквизиты: ${w.requisites}`,
            // У завершённых заявок этой колонки нет — строку не добавляем.
            ...(w.paymentId === null ? [] : [`ID платежа: ${w.paymentId}`])
        ];
    }

    // 📋 — передача на ускорение (VIP)
    function paymentText(list) {
        const { userId, project } = client();
        const lines = [userId, project];
        list.forEach(w => {
            const [id, ...rest] = idText(w);
            lines.push('', id, '', ...rest);
        });
        return lines.join('\n');
    }

    // 🤖 — тикет. Разные PS идут отдельными тикетами.
    function ticketText(list) {
        const { userId, project } = client();
        const groups = new Map();

        list.forEach(w => {
            const title = getPaymentSystemInfo(w.paymentSystem).psTitle;
            if (!groups.has(title)) groups.set(title, []);
            groups.get(title).push(w);
        });

        const details = w => [
            `Дата: ${w.date}`,
            `Сумма: ${w.amount}`,
            ...(getPaymentSystemInfo(w.paymentSystem).showOriginal
                ? [`Платежная система: ${w.paymentSystem}`] : []),
            `Реквизиты: ${w.requisites}`
        ];

        return [...groups].map(([psTitle, items]) => [
            `ID: ${items.map(w => w.requestId).join(', ')}`,
            '',
            'Выписка',
            '',
            `PS: ${psTitle}`,
            '',
            '',
            `ID клиента: ${userId}`,
            project,
            '',
            ...(items.length === 1
                ? details(items[0])
                : items.flatMap((w, i) => [...(i ? [''] : []), `ID: ${w.requestId}`, ...details(w)])),
            '',
            'Доп. информация:'
        ].join('\n')).join('\n\n———\n\n');
    }



    // =========================================================
    // КНОПКИ И ГАЛОЧКИ В СТРОКАХ
    // =========================================================

    const records = new WeakMap(); // галочка -> данные заявки

    function button(className, text, color, title, onClick) {
        const span = document.createElement('span');
        span.className = className;
        span.textContent = text;
        span.style.color = color;
        span.style.cursor = 'pointer';
        span.style.fontWeight = 'bold';
        span.title = title;
        span.addEventListener('click', (e) => {
            e.stopPropagation();
            onClick();
        });
        return span;
    }

    function decorate(idCell, w) {
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.className = 'myPick';
        check.title = 'Выбрать заявку';
        check.style.cssText = 'margin:0 6px 0 0;vertical-align:middle;cursor:pointer';
        check.addEventListener('click', (e) => e.stopPropagation());
        check.addEventListener('change', updateBar);
        records.set(check, w);

        idCell.textContent = '';
        idCell.style.whiteSpace = 'nowrap';
        idCell.append(
            check,
            button('myIDSpan', w.requestId, '#007bff', 'Копировать заявку',
                () => GM_setClipboard(idText(w).join('\n').trim())),
            button('myRobotSpan', ' 🤖', '#28a745', 'Копировать заявку (структурно)',
                () => GM_setClipboard(ticketText([w]))),
            button('myNormalSpan', ' 📋', '#6f42c1', 'Копировать платеж',
                () => GM_setClipboard(paymentText([w])))
        );
    }

    const text = (cell) => cell ? cell.textContent.trim() : '';
    const requestIdOf = (cell) => text(cell).match(/^\d+/)?.[0] || '';

    function processWithdraws() {

        // Заявки в работе
        document.querySelectorAll("#LastWithdrawsContainer .table-responsive [id^='withdraw_row_']").forEach(row => {
            const idCell = row.querySelector('td.text-left');
            if (!idCell || idCell.querySelector('.myIDSpan')) return;
            const cell = (n) => text(row.querySelector(`td:nth-child(${n})`));
            decorate(idCell, {
                requestId: requestIdOf(idCell),
                date: cell(2),
                amount: cell(3),
                paymentSystem: cell(4),
                requisites: cell(5),
                paymentId: cell(7)
            });
        });

        // Завершённые заявки (отклонённые и другие таблицы выводов)
        document.querySelectorAll('table[id*="Withdraw" i] tbody tr').forEach(row => {
            const cell = (name) => row.querySelector(`td[name="col-${name}"]`);
            const idCell = cell('ID');
            if (!idCell || idCell.querySelector('.myIDSpan') || !cell('Amount') || !cell('PaySystem')) return;
            const requestId = requestIdOf(idCell);
            if (!requestId) return;
            decorate(idCell, {
                requestId,
                date: text(cell('Date')),
                amount: text(cell('Amount')),
                paymentSystem: text(cell('PaySystem')),
                requisites: text(cell('Payer')),
                paymentId: null
            });
        });

        updateBar();
    }



    // =========================================================
    // ПАНЕЛЬ ВЫБРАННЫХ ЗАЯВОК
    // =========================================================

    let bar = null;

    const picked = () => [...document.querySelectorAll('input.myPick:checked')];

    function createBar() {
        const node = document.createElement('div');
        node.id = 'myPickBar';
        node.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:100000;' +
            'display:none;align-items:center;gap:10px;padding:10px 14px;border-radius:8px;white-space:nowrap;' +
            'background:#263238;color:#fff;font:14px sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)';

        const count = document.createElement('b');
        const action = (label, make) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = label;
            b.style.cssText = 'border:0;border-radius:5px;padding:6px 12px;cursor:pointer;background:#fff;color:#222';
            if (make) {
                b.addEventListener('click', () => {
                    // Порядок как на странице: сверху вниз.
                    GM_setClipboard(make(picked().map(c => records.get(c))));
                    b.textContent = '✓ Скопировано';
                    setTimeout(() => { b.textContent = label; }, 1500);
                });
            }
            return b;
        };
        const clear = action('✕ Снять');
        clear.addEventListener('click', () => {
            picked().forEach(c => { c.checked = false; });
            updateBar();
        });

        node.append(count, action('🤖 Для тикета', ticketText), action('📋 На ускорение', paymentText), clear);
        document.body.appendChild(node);
        return node;
    }

    function updateBar() {
        const n = picked().length;
        if (!bar && !n) return;
        bar = bar || createBar();
        const label = `Выбрано: ${n}`;
        const count = bar.querySelector('b');
        if (count.textContent !== label) count.textContent = label;
        bar.style.display = n ? 'flex' : 'none';
    }



    // =========================================================
    // ЗАПУСК И ОБНОВЛЕНИЕ ТАБЛИЦ
    // =========================================================

    let timer = null;

    new MutationObserver(() => {
        clearTimeout(timer);
        timer = setTimeout(processWithdraws, 200);
    }).observe(document.body, { childList: true, subtree: true });

    processWithdraws();

})();
