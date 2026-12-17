// ==UserScript==
// @name         HideTag
// @namespace    http://tampermonkey.net/
// @version      3.4
// @description  Скрывает дополнительные теги без поломки DOM. Сохраняет оригинальные цвета тегов.
// @author       Calvin/River
// @match        https://*.fundist.org/ru/Users/Summary*
// @match        https://backoffice.*.casino/ru/Users/Summary*
// @match        https://*.boadmin.org/ru/Users/Summary*
// @match        https://backoffice.arkada.casino/ru/Users/Summary*
// @match        https://backoffice.r7.casino/ru/Users/Summary*
// @match        https://backoffice.catcasino.com/ru/Users/Summary*
// @match        https://backoffice.gama.casino/ru/Users/Summary*
// @match        https://backoffice.daddy.casino/ru/Users/Summary*
// @match        https://backoffice.spark.casino/ru/Users/Summary*
// @match        https://backoffice.mers.casino/ru/Users/Summary*
// @match        https://backoffice.kent.casino/ru/Users/Summary*
// @match        https://backoffice.kometa.casino/ru/Users/Summary*
// @updateURL    https://raw.githubusercontent.com/Ridikxs/tampermonkey-scripts/main/HideTag.user.js
// @downloadURL  https://raw.githubusercontent.com/Ridikxs/tampermonkey-scripts/main/HideTag.user.js
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    // =========================================================
    // ОСНОВНЫЕ ТЕГИ (видны всегда, даже когда теги свёрнуты)
    // =========================================================

    const mainTags = [

        "Streamer",
        "Hubble STOP",
        "DUYEKO STOP",
        "Mceko Matching Stop",
        "Advances Block",
        "Chargeback",
        "Vip",
        "Privip",
        "HighRoll",
        "don't call",
        "don't write",
        "ex-VIP",
        "ex-HighRoll",
        "Reactivation"

    ];


    // Сравнение без учёта регистра, лишних пробелов и вида апострофа
    // (например, "Vip" = "VIP", "don’t call" = "don't call")

    function normalize(str) {
        return str
            .replace(/[\u2018\u2019`]/g, "'")
            .replace(/\s+/g, " ")
            .trim()
            .toLowerCase();
    }

    const mainTagsSet = new Set(mainTags.map(normalize));


    // =========================================================
    // STYLES
    // =========================================================

    function initStyles() {

        if (document.getElementById("ht-styles")) return;

        const style = document.createElement("style");

        style.id = "ht-styles";

        style.textContent = `

            /* Контейнер тегов */

            .fun-page-header__statuses {
                display: flex !important;
                flex-wrap: wrap !important;
                align-items: center !important;
                gap: 5px !important;
            }

            /* Фиксация основных кнопок */

            .fun-page-header__add-status-btn {
                order: 2 !important;
                margin-left: 5px;
            }

            .fun-page-header__status-history-btn {
                order: 3 !important;
                margin-left: 5px;
            }

            /* Кнопка Остальные / Скрыть */

            .ht-btn-toggle {
                order: 4;

                display: inline-flex;
                align-items: center;

                height: 30px;

                padding: 0 12px;
                margin-left: 8px;

                background: #f05563;
                color: white;

                border: none;
                border-radius: 4px;

                font-size: 12px;
                font-weight: 600;

                cursor: pointer;
                vertical-align: middle;
            }

            /* Линия-разделитель */

            .ht-break {
                order: 5;

                flex-basis: 100%;

                height: 0;

                margin: 5px 0 0 0;

                border-top: 1px solid #e7eaec;

                display: none;
            }

            /* Дополнительные теги */

            .ht-tag-extra {
                order: 6;
            }

            /* Скрытое состояние */

            .ht-hidden-state .ht-tag-extra {
                display: none !important;
            }

            /* Открытое состояние */

            .ht-visible-state .ht-break {
                display: block !important;
            }

            .ht-visible-state .ht-tag-extra {
                display: inline-flex !important;

                opacity: 0.75 !important;
            }

        `;

        document.head.appendChild(style);
    }


    // =========================================================
    // TAG PROCESSING
    // =========================================================

    function processTags() {

        const container = document.querySelector(
            ".fun-page-header__statuses"
        );

        if (!container) return;

        initStyles();


        // Начальное состояние

        if (!container.classList.contains("ht-container")) {

            container.classList.add(
                "ht-container",
                "ht-hidden-state"
            );

        }


        // Проверяем все теги

        const tags = container.querySelectorAll(
            ".fun-page-header__status-btn.allow-edit"
        );

        tags.forEach(tag => {

            if (tag.dataset.htProcessed) return;

            const nameSpan = tag.querySelector('.name');

            const text = nameSpan
                ? nameSpan.innerText.trim()
                : tag.innerText.trim();


            /*
             * Если тег отсутствует в основном списке,
             * отправляем его в категорию "Остальные".
             */

            if (!mainTagsSet.has(normalize(text))) {

                tag.classList.add("ht-tag-extra");

            }

            tag.dataset.htProcessed = "true";

        });


        // =====================================================
        // TOGGLE BUTTON
        // =====================================================

        let toggleBtn = document.getElementById(
            "toggle-tags-btn"
        );

        if (!toggleBtn) {

            toggleBtn = document.createElement("button");

            toggleBtn.id = "toggle-tags-btn";

            toggleBtn.className = "ht-btn-toggle";

            toggleBtn.innerHTML = `
                <i class="fa fa-tags" style="margin-right: 5px;"></i>
                Остальные
            `;


            toggleBtn.onclick = (e) => {

                e.preventDefault();

                const isHidden = container.classList.contains(
                    "ht-hidden-state"
                );

                if (isHidden) {

                    container.classList.remove(
                        "ht-hidden-state"
                    );

                    container.classList.add(
                        "ht-visible-state"
                    );

                    toggleBtn.style.background = "#1ab394";

                    toggleBtn.innerHTML = `
                        <i class="fa fa-eye-slash" style="margin-right: 5px;"></i>
                        Скрыть
                    `;

                } else {

                    container.classList.remove(
                        "ht-visible-state"
                    );

                    container.classList.add(
                        "ht-hidden-state"
                    );

                    toggleBtn.style.background = "#f05563";

                    toggleBtn.innerHTML = `
                        <i class="fa fa-tags" style="margin-right: 5px;"></i>
                        Остальные
                    `;

                }

            };

            container.appendChild(toggleBtn);

        } else if (toggleBtn.parentElement !== container) {

            container.appendChild(toggleBtn);

        }


        // =====================================================
        // BREAK LINE
        // =====================================================

        let breakEl = document.getElementById(
            "ht-break-line"
        );

        if (!breakEl) {

            breakEl = document.createElement("div");

            breakEl.id = "ht-break-line";

            breakEl.className = "ht-break";

            container.appendChild(breakEl);

        } else if (breakEl.parentElement !== container) {

            container.appendChild(breakEl);

        }

    }


    // =========================================================
    // MUTATION OBSERVER
    // =========================================================

    let timeout = null;

    const observer = new MutationObserver(() => {

        clearTimeout(timeout);

        timeout = setTimeout(
            processTags,
            50
        );

    });

    observer.observe(document.body, {
        childList: true,
        subtree: true
    });

    // Первоначальная обработка

    processTags();

})();
