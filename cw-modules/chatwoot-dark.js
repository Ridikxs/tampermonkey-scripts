// ==UserScript==
// @name         Chatwoot: мягкая тёмная тема
// @namespace    cw-platform
// @version      1.1.0
// @description  Тёмная тема Chatwoot в одном стиле с бэкофисом, с кнопкой переключения и зелёными галочками «прочитано».
// @match        https://sparkmoth.com/*
// @match        https://hd.sparkmoth.com/*
// @match        https://blueripple.xyz/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(() => {
    'use strict';

    const KEY = 'cw-dark-theme';
    const root = document.documentElement;
    const body = document.body;
    const enabled = () => localStorage.getItem(KEY) !== 'off';

    // Та же палитра, что в бэкофисе. Chatwoot берёт цвета из этих переменных.
    const CSS = `
    html.cw-dark body.dark {
        --background-color: 23 26 31;
        --surface-1: 27 30 37;
        --surface-2: 31 35 42;
        --surface-active: 52 59 70;
        --solid-1: 27 30 37;
        --solid-2: 31 35 42;
        --solid-3: 38 43 51;
        --solid-active: 52 59 70;
        --card-color: 31 35 42;
        --button-color: 38 43 51;
        --label-background: 38 43 51;
        --solid-blue: 40 62 96;
        --solid-blue-2: 31 35 42;
        --border-weak: 43 49 59;
        --border-strong: 52 59 70;
        --alpha-1: 38, 43, 51, 0.85;
        --alpha-3: 31, 35, 42, 0.97;

        --slate-1: 23 26 31;
        --slate-2: 27 30 37;
        --slate-3: 34 39 47;
        --slate-4: 40 46 55;
        --slate-5: 47 53 64;
        --slate-6: 52 59 70;
        --slate-7: 66 74 87;
        --slate-8: 90 99 114;
        --slate-9: 114 123 138;
        --slate-10: 128 137 152;
        --slate-11: 162 170 184;
        --slate-12: 207 212 220;

        --blue-11: 127 180 255;
        background-color: #171a1f;
        color: #cfd4dc;
    }
    /* Боковое меню: приглушённый фиолетовый */
    html.cw-dark body.dark aside.z-40 {
        --background-color: 29 24 48;
        --alpha-1: 40, 33, 66, 0.9;
        --alpha-2: 125, 105, 190, 0.28;
        --border-weak: 48 40 78;
    }
    html.cw-dark body.dark img:not([src*="emoji"]) { filter: brightness(.92); }
    /* Галочки «прочитано»: зелёные в обеих темах */
    body [class*="i-lucide-check-check"][class*="text-[#7EB6FF]"] { color: #16964a !important; }
    body.dark [class*="i-lucide-check-check"][class*="text-[#7EB6FF]"] { color: #4ade80 !important; }
    #cw-theme-toggle { position: fixed; right: 0; top: 50%; z-index: 2147483000; width: 24px; height: 36px;
        border-radius: 8px 0 0 8px; border: 1px solid #6b7482; border-right: 0; background: #262b33;
        color: #fff; font-size: 13px; cursor: pointer; opacity: .45; padding: 0; }
    #cw-theme-toggle:hover { opacity: 1; width: 32px; }
    `;

    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const button = document.createElement('button');
    button.id = 'cw-theme-toggle';
    button.type = 'button';
    body.appendChild(button);

    function apply() {
        const dark = enabled();
        root.classList.toggle('cw-dark', dark);
        // Меняем только при расхождении, иначе наблюдатель зациклится.
        if (body.classList.contains('dark') !== dark) body.classList.toggle('dark', dark);
        const scheme = dark ? 'dark' : 'light';
        if (root.style.colorScheme !== scheme) root.style.colorScheme = scheme;
        button.textContent = dark ? '☀️' : '🌙';
        button.title = dark ? 'Светлая тема' : 'Тёмная тема';
    }

    button.addEventListener('click', () => {
        localStorage.setItem(KEY, enabled() ? 'off' : 'on');
        apply();
    });

    // Chatwoot сам выставляет тему (при загрузке и смене темы системы) — возвращаем выбранную.
    new MutationObserver(apply).observe(body, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('storage', event => { if (event.key === KEY) apply(); });
    apply();
})();
