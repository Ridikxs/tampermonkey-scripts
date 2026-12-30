// ==UserScript==
// @name         Бэкофис CAT: cc → ct
// @version      1.0.0
// @description  Ссылки cc.boadmin.org в Chatwoot (в том числе userId контакта) открываются на ct.boadmin.org
// @match        https://sparkmoth.com/*
// @grant        none
// ==/UserScript==

// Меняется только то, что вы видите и копируете. Значения атрибутов в самом Chatwoot не переписываются.
(function () {
  const OLD = /\/\/cc\.boadmin\.org(?![\w.-])/gi;
  const fix = (value) => String(value).replace(OLD, '//ct.boadmin.org');
  const has = (value) => { OLD.lastIndex = 0; return OLD.test(value); };
  const EDITABLE = 'input, textarea, [contenteditable]:not([contenteditable="false"])';

  function fixLink(a) {
    const href = a.getAttribute('href');
    if (href && has(href)) a.setAttribute('href', fix(href));
  }

  function fixText(node) {
    const text = node.nodeValue;
    const parent = node.parentElement;
    if (!parent || !has(text) || parent.closest(EDITABLE)) return;
    // Только сами ссылки: обычные сообщения с упоминанием адреса не трогаем.
    if (parent.closest('a') || /^\s*https?:\/\/\S+\s*$/i.test(text)) node.nodeValue = fix(text);
  }

  function walk(root) {
    if (root.nodeType === Node.TEXT_NODE) return fixText(root);
    if (root.nodeType !== Node.ELEMENT_NODE) return;
    if (root.matches('a[href]')) fixLink(root);
    root.querySelectorAll('a[href]').forEach(fixLink);
    const texts = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) fixText(texts.currentNode);
  }

  new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList') record.addedNodes.forEach(walk);
      else if (record.type === 'characterData') fixText(record.target);
      else if (record.target.matches('a[href]')) fixLink(record.target);
    }
  }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['href'] });
  walk(document.documentElement);

  // Кнопка копирования у атрибута берёт значение не со страницы, поэтому правим и буфер обмена.
  const clipboard = navigator.clipboard;
  if (clipboard?.writeText) {
    const write = clipboard.writeText.bind(clipboard);
    clipboard.writeText = (text) => write(fix(text));
  }
})();
