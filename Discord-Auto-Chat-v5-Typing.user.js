// ==UserScript==
// @name         Discord Auto Chat ∞ v5 — Typing Edition
// @namespace    http://tampermonkey.net/
// @version      5.1.0
// @description  Tự động GÕ và gửi tin nhắn Discord bằng TypeWriter chuẩn Slate/React (KHÔNG paste, không đè chữ, ẩn placeholder, kích hoạt đúng state React) - Multi-tab, Delay Random, Prefix/Suffix/Tag, Ảnh/Link, Ping theo ID, TXT, Mobile Friendly, Console & Userscript Compatible
// @author       @nhatminh.3 — engine gõ: bản 4.8.0
// @match        https://discord.com/*
// @match        https://*.discord.com/*
// @grant        GM_setValue
// @grant        GM_getValue
// @grant        GM_addStyle
// @grant        unsafeWindow
// @run-at       document-end
// ==/UserScript==

/* ============================================================================
 *  VÌ SAO BẢN NÀY "GÕ" ĐƯỢC CÒN BẢN PASTE THÌ KHÔNG
 *  ---------------------------------------------------------------------------
 *  Ô soạn tin nhắn Discord là Slate.js. Slate gắn listener `beforeinput`
 *  NATIVE lên chính node editor và LUÔN gọi Editor.insertText() khi
 *  inputType='insertText' + data là string. Vì vậy:
 *    - Cách paste (dispatch ClipboardEvent 'paste' giả) không đi qua đường đó
 *      nên model React rỗng: placeholder còn nguyên, nút Send vẫn xám, và lần
 *      render sau React xoá sạch chữ => "đè chữ / nhảy con trỏ".
 *    - Cách đúng: đặt caret ở cuối -> bắn `beforeinput` (insertText) -> bắn
 *      thêm `input` (Slate DEFER op với 1 ký tự a-z/space, chỉ flush trong
 *      React onInput, nên thiếu event `input` là mất chữ) -> xác minh lại DOM.
 *  Mọi thứ khác (UI, delay, prefix/suffix/tag, TXT, hotkey) giữ như v5.
 * ==========================================================================*/

(function () {
  'use strict';

  const STORAGE_KEY = 'autoChatConfigV5';
  const VERSION = '5.1.0';
  const LOG_MAX = 300;

  /* =========================================================================
   * 1. CẤU HÌNH — giữ nguyên khoá của v5, thêm khoá cho engine gõ
   * ====================================================================== */
  const DEFAULT_CONFIG = {
    /* --- v5 gốc --- */
    messages: [],
    minDelay: 1.5,
    maxDelay: 3.0,
    startKey: 'F8', // v5 để F5 (trùng phím refresh) -> mặc định mới an toàn hơn
    stopKey: 'F9',
    prefix: '',
    enablePrefix: false,
    suffix: '',
    enableSuffix: false,
    tag: '',
    enableTag: false,
    tagPosition: 'cuoi',
    isRandom: false,
    enableImage: false,
    imageUrl: '',
    enableLink: false,
    linkUrl: '',

    /* --- engine gõ (mới) --- */
    typeSpeed: 'power', // hyper | power | max | fast | mid | slow
    typeMode: 'burst', // char | burst | instant
    burstMin: 3,
    burstMax: 8,
    waitDom: true, // gõ xong mỗi bước chờ DOM vẽ kịp rồi gõ tiếp
    verifyMode: 'fast', // fast | strict
    instantSend: true, // gõ xong gửi ngay
    mentionAtomic: true, // ping/mention chèn nguyên khối (không gõ từng ký tự)
    expandVars: false, // {a|b}, {1-10}, {time}
    engine: 'auto', // auto | slate | exec | dom
    spoofTrust: true,
    allowDomFallback: false,
    sendMode: 'auto', // auto | click | enter
    paceGuard: true, // token bucket theo giới hạn Discord
    paceLimit: 5,
    paceRefillMs: 1000,
    rateLimitGuard: true,
    debug: false,
  };

  const STRING_KEYS = true; // v5 lưu JSON dạng CHUỖI để dùng được từ F12 console

  function loadConfig() {
    try {
      let data = null;
      if (typeof GM_getValue !== 'undefined') data = GM_getValue(STORAGE_KEY);
      else data = localStorage.getItem(STORAGE_KEY);
      if (data) {
        const obj = typeof data === 'string' ? JSON.parse(data) : data;
        return Object.assign({}, DEFAULT_CONFIG, obj);
      }
    } catch (e) {
      /* bỏ qua */
    }
    return JSON.parse(JSON.stringify(DEFAULT_CONFIG));
  }

  function saveConfig(cfg) {
    try {
      const str = JSON.stringify(cfg);
      if (typeof GM_setValue !== 'undefined') GM_setValue(STORAGE_KEY, str);
      else localStorage.setItem(STORAGE_KEY, str);
    } catch (e) {
      /* bỏ qua */
    }
  }

  const config = loadConfig();
  let currentMessages = Array.isArray(config.messages) ? config.messages.slice() : [];

  /* =========================================================================
   * 2. TIỆN ÍCH CHUNG
   * ====================================================================== */
  const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms | 0)));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const num = (v, d) => {
    if (v === '' || v === null || typeof v === 'undefined') return d;
    const n = Number(v);
    return Number.isFinite(n) ? n : d;
  };
  const ZW = /[\u200B\uFEFF]/g;
  const clock = () => new Date().toLocaleTimeString('vi-VN', { hour12: false });
  const preview = (s, n) => {
    const one = String(s).replace(/\n/g, '⏎');
    n = n || 40;
    return one.length > n ? one.slice(0, n - 1) + '…' : one;
  };
  const stopError = (msg) => {
    const e = new Error(msg || 'Đã dừng.');
    e.stopped = true;
    return e;
  };

  function normalizeSettings() {
    config.minDelay = clamp(num(config.minDelay, 1.5), 0, 3600);
    config.maxDelay = clamp(num(config.maxDelay, 3), config.minDelay, 7200);
    config.burstMin = clamp(num(config.burstMin, 3), 2, 16);
    config.burstMax = clamp(num(config.burstMax, 8), config.burstMin, 24);
    config.paceLimit = clamp(num(config.paceLimit, 5), 1, 100);
    config.paceRefillMs = clamp(num(config.paceRefillMs, 1000), 200, 60000);
    if (typeof config.typeSpeed === 'undefined') config.typeSpeed = 'power';
    if (typeof config.waitDom === 'undefined') config.waitDom = true;
  }
  normalizeSettings();

  /* =========================================================================
   * 3. MENTION / PING THEO ID — chèn nguyên khối, không gõ từng ký tự
   *   {ping:ID} {pingnick:ID} {role:ID} {channel:ID}  hoặc  <@ID> <@&ID> <#ID>
   * ====================================================================== */
  const MENTION_RE = /<@[!&]?\d+>|<#\d+>/g;

  function expandMentions(str) {
    return String(str)
      .replace(/\{pingnick:(\d+)\}/gi, '<@!$1>')
      .replace(/\{ping:(\d+)\}/gi, '<@$1>')
      .replace(/\{role:(\d+)\}/gi, '<@&$1>')
      .replace(/\{channel:(\d+)\}/gi, '<#$1>');
  }

  function expandVars(str) {
    if (!config.expandVars) return str;
    let out = String(str);
    out = out.replace(/\{([^{}|]*\|[^{}]*)\}/g, (m, g) => {
      const opts = g.split('|');
      return opts[Math.floor(Math.random() * opts.length)].trim();
    });
    out = out.replace(/\{(\d+)\s*-\s*(\d+)\}/g, (m, a, b) => String(rndInt(parseInt(a, 10), parseInt(b, 10))));
    out = out.replace(/\{time\}/gi, () => new Date().toLocaleTimeString('vi-VN'));
    out = out.replace(/\{date\}/gi, () => new Date().toLocaleDateString('vi-VN'));
    return out;
  }

  function splitMentions(text) {
    const out = [];
    const s = String(text);
    let last = 0;
    let m;
    MENTION_RE.lastIndex = 0;
    while ((m = MENTION_RE.exec(s))) {
      if (m.index > last) out.push({ mention: false, value: s.slice(last, m.index) });
      out.push({ mention: true, value: m[0] });
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push({ mention: false, value: s.slice(last) });
    return out.length ? out : [{ mention: false, value: s }];
  }

  function hasMention(text) {
    MENTION_RE.lastIndex = 0;
    return MENTION_RE.test(String(text));
  }

  const escapeRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

  /** Discord đổi token thô <@123> thành chip "@Tên" nên khi đối chiếu DOM phải
   *  coi mỗi mention là một wildcard, nếu không sẽ báo sai là gõ lỗi. */
  function accToRegex(acc) {
    let re = '^';
    for (const seg of splitMentions(acc)) re += seg.mention ? '[\\s\\S]*?' : escapeRe(seg.value);
    return new RegExp(re + '$');
  }
  let accReCache = { acc: null, re: null };

  function segStart(segs, n) {
    let at = 0;
    for (let i = 0; i < n; i++) at += Array.from(segs[i].value).length;
    return at;
  }

  /* =========================================================================
   * 4. LOG (nối thêm từng dòng, không ghi lại 300 dòng mỗi lần)
   * ====================================================================== */
  const logs = [];
  let logRendered = 0;

  function logLine(msg, kind) {
    logs.push('[' + clock() + '] ' + msg);
    if (logs.length > LOG_MAX) logs.splice(0, logs.length - LOG_MAX);
    if (kind === 'err') console.warn('[AutoChat]', msg);
    else console.log('[AutoChat]', msg);
    const box = document.getElementById('acLog');
    if (!box) return;
    if (logs.length < logRendered) {
      box.textContent = '';
      logRendered = 0;
    }
    const frag = document.createDocumentFragment();
    for (let i = logRendered; i < logs.length; i++) frag.appendChild(document.createTextNode(logs[i] + '\n'));
    logRendered = logs.length;
    box.appendChild(frag);
    box.scrollTop = box.scrollHeight;
  }

  function setStatus(text, color) {
    const el = document.getElementById('acStatusLine');
    if (el) {
      el.textContent = text;
      el.style.color = color || '#949ba4';
    }
  }

  /* =========================================================================
   * 5. DOM / DISCORD HELPERS
   * ====================================================================== */
  function isVisible(node) {
    if (!node || !node.getBoundingClientRect) return false;
    const r = node.getBoundingClientRect();
    if (r.width <= 0 && r.height <= 0) return false;
    const cs = getComputedStyle(node);
    return cs.display !== 'none' && cs.visibility !== 'hidden';
  }

  const EDITOR_SELECTORS = [
    'div[data-slate-editor="true"][contenteditable="true"]',
    'div[data-slate-editor="true"]',
    'div[contenteditable="true"][role="textbox"]',
    'div[contenteditable="true"][aria-multiline="true"]',
  ];

  function getMessageInput() {
    const seen = new Set();
    const all = [];
    for (const sel of EDITOR_SELECTORS) {
      document.querySelectorAll(sel).forEach((n) => {
        if (!seen.has(n)) {
          seen.add(n);
          all.push(n);
        }
      });
    }
    if (!all.length) return null;
    const vis = all.filter(isVisible);
    const pool = vis.length ? vis : all;
    pool.sort((a, b) => scoreEditor(b) - scoreEditor(a));
    return pool[0] || null;
  }

  function scoreEditor(n) {
    let s = 0;
    if (n.closest('[class*="channelTextArea"]')) s += 6;
    if (n.getAttribute('role') === 'textbox') s += 2;
    if (n.closest('[class*="chatContent"]')) s += 1;
    const r = n.getBoundingClientRect();
    s += Math.min(1.5, r.width / 800);
    return s;
  }

  function composerRoot(editor) {
    if (!editor) return null;
    let node = editor;
    let fallback = null;
    for (let i = 0; i < 9 && node && node !== document.body; i++, node = node.parentElement) {
      if (!node.querySelectorAll) continue;
      const btns = node.querySelectorAll('button, [role="button"]');
      if (btns.length >= 2 && !fallback) fallback = node;
      if (node.querySelector('button[aria-label*="Gửi" i], button[aria-label*="Send" i]')) return node;
    }
    return fallback || editor.parentElement || null;
  }

  let chanCache = { name: '', at: 0 };
  function channelName() {
    const now = performance.now();
    if (chanCache.at && now - chanCache.at < 4000) return chanCache.name;
    let name = '';
    for (const s of ['[class*="chatContent"] h1', '[class*="title"] h1', '[class*="upperContainer"] h1', 'h1[class*="title"]', 'h1']) {
      const el = document.querySelector(s);
      if (el && isVisible(el) && (el.textContent || '').trim()) {
        name = (el.textContent || '').trim();
        break;
      }
    }
    chanCache = { name, at: now };
    return name;
  }

  function channelKey(editor) {
    if (editor && editor.getAttribute('aria-label')) return editor.getAttribute('aria-label');
    return channelName() || 'unknown';
  }

  function countMessages() {
    const box = document.querySelector('ol[data-list-id="chat-messages"], [data-list-id="chat-messages"]');
    if (box) return box.children.length;
    return document.querySelectorAll('[id^="chat-messages-"]').length;
  }

  function readComposerText(editor) {
    if (!editor) return '';
    let out = '';
    try {
      const clone = editor.cloneNode(true);
      clone
        .querySelectorAll('[data-slate-placeholder], [data-slate-mark-placeholder], [data-slate-zero-width]')
        .forEach((n) => n.remove());
      clone.querySelectorAll('br').forEach((n) => n.replaceWith('\n'));
      out = clone.textContent || '';
    } catch (e) {
      out = editor.textContent || '';
    }
    return out.replace(ZW, '');
  }

  const normalizeText = (s) => String(s == null ? '' : s).replace(ZW, '');

  function textMatches(dom, expected) {
    const d = normalizeText(dom);
    const e = normalizeText(expected);
    if (d === e) return true;
    if (e.startsWith(d) && /^[ \t]*$/.test(e.slice(d.length))) return true;
    if (hasMention(e)) {
      if (accReCache.acc !== e) accReCache = { acc: e, re: accToRegex(e) };
      return accReCache.re.test(d);
    }
    return false;
  }

  const sameText = (a, b) => normalizeText(a) === normalizeText(b);

  function getPlaceholderEl(editor) {
    return editor ? editor.querySelector('[data-slate-placeholder], [data-slate-mark-placeholder]') : null;
  }

  function isPlaceholderVisible(editor) {
    const p = getPlaceholderEl(editor);
    if (!p) return false;
    const cs = getComputedStyle(p);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0.01;
  }

  /* ---- nút Send: cache ngắn để không quét DOM + ép layout mỗi tin -------- */
  const sendBtnCache = { editor: null, el: null, at: 0 };

  function getSendButton(editor) {
    const now = performance.now();
    if (sendBtnCache.editor === editor && sendBtnCache.el && sendBtnCache.el.isConnected && now - sendBtnCache.at < 500) return sendBtnCache.el;
    const found = findSendButton(editor);
    sendBtnCache.editor = editor;
    sendBtnCache.el = found;
    sendBtnCache.at = now;
    return found;
  }

  function findSendButton(editor) {
    const root = composerRoot(editor) || document;
    const btns = Array.from(root.querySelectorAll('button, [role="button"]')).filter(isVisible);
    if (!btns.length) return null;
    const labelOf = (b) => (b.getAttribute('aria-label') || b.getAttribute('title') || '').trim();

    let hit = btns.find((b) => /^(send message|send|gửi tin nhắn|gui tin nhan)$/i.test(labelOf(b)));
    if (hit) return hit;
    hit = btns.find((b) => /send|gửi/i.test(labelOf(b)));
    if (hit) return hit;
    hit = btns.find((b) => /sendbutton|send_|_send/i.test(String(b.className || '')));
    if (hit) return hit;

    let pool = btns.filter((b) => b.querySelector('svg'));
    if (!pool.length) pool = btns;
    const er = editor.getBoundingClientRect();
    const sameRow = pool.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.top < er.bottom + 46 && r.bottom > er.top - 46;
    });
    if (sameRow.length) pool = sameRow;
    pool.sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right);
    return pool[0] || null;
  }

  /* deep=false: CHỈ đọc thuộc tính. Không gọi getComputedStyle trong đường gửi
   * (sau khi vừa chèn chữ, đọc style sẽ ép browser tính lại layout toàn trang
   * => đây chính là khoảng "khựng" giữa gõ xong và gửi). */
  function isSendHardDisabled(btn, deep) {
    if (!btn) return true;
    if (btn.disabled) return true;
    if (btn.getAttribute('aria-disabled') === 'true') return true;
    if (!deep) return false;
    const cs = getComputedStyle(btn);
    return cs.pointerEvents === 'none' || cs.display === 'none' || cs.visibility === 'hidden';
  }

  /* =========================================================================
   * 6. ENGINE — SỰ KIỆN + CARET
   * ====================================================================== */
  function harden(ev, props) {
    for (const k in props) {
      try {
        Object.defineProperty(ev, k, { value: props[k], configurable: true, enumerable: true, writable: true });
      } catch (e) {
        /* bỏ qua */
      }
    }
    return ev;
  }

  function makeInputEvent(type, inputType, data, trust) {
    let ev;
    const init = { inputType, data: data == null ? null : String(data), bubbles: true, cancelable: type === 'beforeinput', composed: true };
    try {
      ev = new InputEvent(type, init);
    } catch (e) {
      ev = new Event(type, { bubbles: true, cancelable: type === 'beforeinput', composed: true });
    }
    const props = {
      inputType,
      data: data == null ? null : String(data),
      isComposing: false,
      getTargetRanges: () => [],
    };
    if (trust) props.isTrusted = true; // isTrusted là [Unforgeable]: chỉ có tác dụng ở vài engine cũ
    return harden(ev, props);
  }

  function fireBeforeInput(editor, inputType, data, trust) {
    try {
      return editor.dispatchEvent(makeInputEvent('beforeinput', inputType, data, trust));
    } catch (e) {
      return true;
    }
  }

  function fireInput(editor, inputType, data, trust) {
    try {
      return editor.dispatchEvent(makeInputEvent('input', inputType, data, trust));
    } catch (e) {
      return true;
    }
  }

  function keyCodeOf(ch) {
    if (ch === ' ') return 32;
    return ch.toUpperCase().charCodeAt(0);
  }

  function pressEnter(target) {
    const init = { key: 'Enter', code: 'Enter', bubbles: true, cancelable: true, composed: true, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, repeat: false, isComposing: false };
    try {
      const down = new KeyboardEvent('keydown', init);
      harden(down, { isTrusted: true, keyCode: 13, which: 13, charCode: 0 });
      target.dispatchEvent(down);
      const up = new KeyboardEvent('keyup', init);
      harden(up, { isTrusted: true, keyCode: 13, which: 13, charCode: 0 });
      target.dispatchEvent(up);
      return true;
    } catch (e) {
      return false;
    }
  }

  /** Node text cuối cùng TRONG cấu trúc text của Slate — chỗ mà
   *  ReactEditor.toSlateRange() chắc chắn chuyển được thành Slate range. */
  function slateCaretTarget(editor) {
    try {
      const cands = editor.querySelectorAll('[data-slate-zero-width], [data-slate-string]');
      for (let i = cands.length - 1; i >= 0; i--) {
        const el = cands[i];
        if (el.closest('[data-slate-placeholder], [data-slate-mark-placeholder]')) continue;
        let t = el.firstChild;
        while (t && t.nodeType !== 3) t = t.nextSibling;
        if (t) return t;
      }
    } catch (e) {
      /* bỏ qua */
    }
    return null;
  }

  function lastTextLeaf(editor) {
    try {
      const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT, {
        acceptNode(n) {
          const p = n.parentElement;
          if (!p) return NodeFilter.FILTER_REJECT;
          if (p.closest('[data-slate-placeholder], [data-slate-mark-placeholder]')) return NodeFilter.FILTER_REJECT;
          return NodeFilter.FILTER_ACCEPT;
        },
      });
      let last = null;
      while (walker.nextNode()) last = walker.currentNode;
      return last;
    } catch (e) {
      return null;
    }
  }

  function focusEditor(editor) {
    if (!editor) return false;
    try {
      editor.focus({ preventScroll: true });
    } catch (e) {
      try {
        editor.focus();
      } catch (e2) {
        /* bỏ qua */
      }
    }
    return document.activeElement === editor;
  }

  function ensureComposerFocus(editor) {
    if (!editor) return false;
    if (focusEditor(editor)) return true;
    try {
      window.focus();
    } catch (e) {
      /* bỏ qua */
    }
    if (focusEditor(editor)) return true;
    try {
      const r = editor.getBoundingClientRect();
      const x = r.left + Math.max(8, r.width - 12);
      const y = r.top + Math.max(4, r.height / 2);
      const base = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, button: 0, view: window, detail: 1 };
      const fire = (Ctor, type, extra) => {
        try {
          editor.dispatchEvent(new Ctor(type, Object.assign({}, base, extra)));
        } catch (e) {
          /* bỏ qua */
        }
      };
      const pe = { pointerId: 1, pointerType: 'mouse', isPrimary: true };
      if (typeof PointerEvent === 'function') {
        fire(PointerEvent, 'pointerover', Object.assign({ buttons: 0 }, pe));
        fire(PointerEvent, 'pointerdown', Object.assign({ buttons: 1 }, pe));
      }
      fire(MouseEvent, 'mouseover', { buttons: 0 });
      fire(MouseEvent, 'mousedown', { buttons: 1 });
      focusEditor(editor);
      if (typeof PointerEvent === 'function') fire(PointerEvent, 'pointerup', Object.assign({ buttons: 0 }, pe));
      fire(MouseEvent, 'mouseup', { buttons: 0 });
      fire(MouseEvent, 'click', { buttons: 0 });
    } catch (e) {
      /* bỏ qua */
    }
    return document.activeElement === editor;
  }

  function caretInsideSlate(editor) {
    try {
      const sel = window.getSelection();
      if (!sel || !sel.rangeCount) return false;
      const n = sel.anchorNode;
      if (!n) return false;
      const el = n.nodeType === 1 ? n : n.parentElement;
      if (!el || !editor.contains(el)) return false;
      return !!el.closest('[data-slate-string], [data-slate-zero-width]');
    } catch (e) {
      return false;
    }
  }

  function placeCaretAtEnd(editor) {
    try {
      const sel = window.getSelection();
      if (!sel) return false;
      const range = document.createRange();
      const leaf = slateCaretTarget(editor) || lastTextLeaf(editor);
      if (leaf) {
        range.setStart(leaf, leaf.length);
        range.collapse(true);
      } else {
        range.selectNodeContents(editor);
        range.collapse(false);
      }
      sel.removeAllRanges();
      sel.addRange(range);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* light=true: chỉ đọc thuộc tính + selection (đường găng trước khi gửi) */
  function composerState(editor, light) {
    if (!editor) return { editor: false };
    const st = {
      focus: document.activeElement === editor,
      editable: editor.getAttribute('contenteditable') !== 'false' && editor.getAttribute('aria-disabled') !== 'true',
      caretInSlate: caretInsideSlate(editor),
    };
    if (light) return st;
    const btn = getSendButton(editor);
    st.placeholder = isPlaceholderVisible(editor);
    st.sendFound = !!btn;
    st.sendDisabled = btn ? isSendHardDisabled(btn, true) : null;
    st.text = normalizeText(readComposerText(editor)).slice(0, 40);
    return st;
  }

  function tryExec(cmd, value) {
    try {
      return document.execCommand(cmd, false, typeof value === 'undefined' ? null : value);
    } catch (e) {
      return false;
    }
  }

  function setEditorRawText(editor, text) {
    editor.textContent = '';
    if (text) editor.appendChild(document.createTextNode(text));
  }

  /* =========================================================================
   * 7. ENGINE — GÕ
   * ====================================================================== */
  function applyStep(editor, step, acc, cand, hard) {
    if (!step) return;
    const useHard = hard != null ? hard : !!cand.hard;
    focusEditor(editor);

    if (cand.layer === 'dom') {
      placeCaretAtEnd(editor);
      const before = normalizeText(readComposerText(editor));
      fireBeforeInput(editor, 'insertText', step, cand.trust);
      fireInput(editor, 'insertText', step, cand.trust);
      const after = normalizeText(readComposerText(editor));
      if (!textMatches(after, acc) && after === before) {
        setEditorRawText(editor, acc);
        placeCaretAtEnd(editor);
        fireInput(editor, 'insertText', acc.slice(-step.length), cand.trust);
      }
      return;
    }

    placeCaretAtEnd(editor);
    const parts = String(step).split('\n');
    for (let i = 0; i < parts.length; i++) {
      if (i > 0) insertBreak(editor, cand);
      if (parts[i]) insertTextOnce(editor, parts[i], cand, useHard);
    }
  }

  function insertTextOnce(editor, text, cand, hard) {
    if (cand.layer === 'exec') {
      if (tryExec('insertText', text)) return true;
    }
    /* hard = inputType 'insertReplacementText': Slate chỉ DEFER op khi
     * inputType === 'insertText' && data là 1 ký tự [a-z ]; 'insertReplacementText'
     * đi thẳng vào Editor.insertText() đồng bộ nên chắc chắn 100%. */
    const type = hard ? 'insertReplacementText' : 'insertText';
    fireBeforeInput(editor, type, text, cand.trust);
    fireInput(editor, type, text, cand.trust);
    return true;
  }

  function insertBreak(editor, cand) {
    if (cand.layer === 'exec') {
      if (tryExec('insertLineBreak')) return true;
      if (tryExec('insertText', '\n')) return true;
    }
    fireBeforeInput(editor, 'insertLineBreak', null, cand.trust);
    fireInput(editor, 'insertLineBreak', null, cand.trust);
    return true;
  }

  function clearComposer(editor) {
    if (!editor) return;
    focusEditor(editor);
    if (!normalizeText(readComposerText(editor))) return;
    const selectAllInEditor = () => {
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(editor);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    };
    try {
      selectAllInEditor();
      fireBeforeInput(editor, 'deleteContentBackward', null, config.spoofTrust);
      fireInput(editor, 'deleteContentBackward', null, config.spoofTrust);
    } catch (e) {
      /* bỏ qua */
    }
    if (!normalizeText(readComposerText(editor))) return;
    try {
      selectAllInEditor();
      tryExec('delete');
      if (normalizeText(readComposerText(editor))) tryExec('insertText', '');
    } catch (e) {
      /* bỏ qua */
    }
    if (!normalizeText(readComposerText(editor))) return;
    setEditorRawText(editor, '');
    fireInput(editor, 'deleteContentBackward', null, config.spoofTrust);
    placeCaretAtEnd(editor);
  }

  async function waitForText(editor, expected, timeout, strict) {
    const okNow = () => (strict ? sameText(readComposerText(editor), expected) : textMatches(readComposerText(editor), expected));
    if (okNow()) return true;
    const t0 = performance.now();
    for (let i = 0; ; i++) {
      if (i < 3) await Promise.resolve();
      else await sleep(i < 14 ? 0 : 9);
      if (okNow()) return true;
      if (performance.now() - t0 > timeout) return false;
    }
  }

  function allCandidates() {
    const mk = (layer, trust, hard, label) => ({ layer, trust, hard, label });
    const slateTrust = mk('slate', true, false, 'Slate beforeinput + trust');
    const slateHard = mk('slate', true, true, 'Slate insertReplacementText + trust');
    const slatePlain = mk('slate', false, false, 'Slate beforeinput');
    const slatePlainHard = mk('slate', false, true, 'Slate insertReplacementText');
    const exec = mk('exec', config.spoofTrust, false, 'execCommand insertText');
    const dom = mk('dom', config.spoofTrust, false, 'DOM + InputEvent (dự phòng)');
    const list = config.spoofTrust
      ? [slateTrust, exec, slateHard, slatePlain, slatePlainHard]
      : [slatePlain, exec, slatePlainHard];
    if (config.allowDomFallback || config.engine === 'dom') list.push(dom);
    return list;
  }

  function resolvePlan() {
    const all = allCandidates();
    const slateVariants = all.filter((p) => p.layer === 'slate');
    const exec = all.find((p) => p.layer === 'exec');
    const dom = all.find((p) => p.layer === 'dom');
    const want = config.engine;
    let plan;
    if (want === 'slate') plan = slateVariants.slice();
    else if (want === 'exec') plan = [exec].concat(slateVariants.slice(0, 2), dom ? [dom] : []);
    else if (want === 'dom') plan = dom ? [dom] : all.slice();
    else plan = all.slice();

    const pref = job.recovered || job.chosen;
    if (pref) {
      const hit = plan.find((p) => p.layer === pref.layer && !!p.trust === !!pref.trust && !!p.hard === !!pref.hard);
      if (hit) plan = [hit].concat(plan.filter((p) => p !== hit));
      else if (job.recovered) plan = [job.recovered].concat(plan);
    }
    return plan;
  }

  function stepDelay(step) {
    const speed = config.typeSpeed;
    const preset = {
      hyper: [0, 0],
      power: [0, 0],
      max: [0, 0],
      fast: [15, 45],
      mid: [35, 90],
      slow: [60, 160],
    }[speed] || [0, 0];
    const base = rnd(preset[0], preset[1]);
    const factor = step.length > 1 ? 1 + (step.length - 1) * 0.45 : 1;
    return clamp(base * factor, config.waitDom ? 0 : 4, 12000);
  }

  async function typeWithLayer(editor, text, cand) {
    const chars = Array.from(text);
    let acc = '';
    let idx = 0;
    let firstProbe = true;
    let misses = 0;
    const strict = config.verifyMode === 'strict';
    const segs = config.mentionAtomic ? splitMentions(text) : [{ mention: false, value: text }];
    let si = 0;

    while (idx < chars.length) {
      if (stopFlag) throw stopError();

      while (segs[si] && !segs[si].mention && idx >= segStart(segs, si) + Array.from(segs[si].value).length) si++;

      const seg = segs[si];
      if (seg && seg.mention && idx === segStart(segs, si)) {
        /* PING: chèn NGUYÊN KHỐI 1 event — không gõ từng ký tự (gõ sẽ bật popup
         * gợi ý mention của Discord ở ký tự '@' và dễ chèn sai). */
        const token = seg.value;
        acc += token;
        applyStep(editor, token, acc, cand, false);
        idx += Array.from(token).length;
        si++;
        await waitForText(editor, acc, 600, true);
        firstProbe = false;
        continue;
      }

      /* Duyệt theo MẢNG CODE POINT: phải tiến con trỏ theo số phần tử, KHÔNG
       * dùng step.length (emoji dài 2 code unit -> sẽ nhảy cách 1 ký tự). */
      let stepArr;
      if (config.typeMode === 'instant') stepArr = chars.slice(idx);
      else if (config.typeMode === 'burst') {
        const n = clamp(rndInt(config.burstMin, config.burstMax), 1, chars.length - idx);
        stepArr = chars.slice(idx, idx + n);
      } else stepArr = chars.slice(idx, idx + 1);

      const step = stepArr.join('');
      acc += step;
      applyStep(editor, step, acc, cand);
      idx += stepArr.length;

      if (firstProbe) {
        if (!(await waitForText(editor, acc, 900))) return false;
        firstProbe = false;
      } else if (strict) {
        let ok = textMatches(readComposerText(editor), acc);
        if (!ok) ok = await waitForText(editor, acc, 300);
        if (!ok) {
          const dom = normalizeText(readComposerText(editor));
          if (acc.startsWith(dom)) {
            applyStep(editor, acc.slice(dom.length), acc, cand, true);
            ok = await waitForText(editor, acc, 450);
          }
          if (!ok) return false;
        }
      } else if (config.waitDom) {
        if (!(await waitForText(editor, acc, 300, true))) misses++;
      } else if (idx % 12 === 0) {
        const dom = normalizeText(readComposerText(editor));
        if (!textMatches(dom, acc) && !acc.startsWith(dom)) misses++;
      }

      if (idx < chars.length) {
        const d = stepDelay(step);
        if (d > 0) await interruptibleSleep(d);
        else if (stopFlag) throw stopError();
      }
    }

    if (!(await waitForText(editor, acc, 1500))) {
      const dom = normalizeText(readComposerText(editor));
      if (acc.startsWith(dom)) {
        const missing = acc.slice(dom.length);
        logLine('⚠ Thiếu ' + Array.from(missing).length + ' ký tự ở cuối, gõ bù: "' + preview(missing) + '"', 'err');
        applyStep(editor, missing, acc, cand, true);
        await waitForText(editor, acc, 900);
      }
      if (!textMatches(readComposerText(editor), acc)) return false;
    }
    if (misses && config.debug) logLine('… ' + misses + ' lần DOM lệch nhịp trong lúc gõ.');
    return textMatches(readComposerText(editor), acc);
  }

  /* =========================================================================
   * 8. ENGINE — GỬI + NHỊP
   * ====================================================================== */
  function realClick(el) {
    if (!el) return false;
    const base = { bubbles: true, cancelable: true, composed: true, view: window, detail: 1 };
    const fire = (Ctor, type, extra) => {
      try {
        el.dispatchEvent(new Ctor(type, Object.assign({}, base, extra)));
      } catch (e) {
        /* bỏ qua */
      }
    };
    const pe = (extra) => Object.assign({ pointerId: 1, pointerType: 'mouse', isPrimary: true, width: 1, height: 1 }, extra);
    if (typeof PointerEvent === 'function') {
      fire(PointerEvent, 'pointerover', pe({ buttons: 0 }));
      fire(PointerEvent, 'pointerenter', pe({ buttons: 0 }));
      fire(PointerEvent, 'pointerdown', pe({ buttons: 1, button: 0 }));
    }
    fire(MouseEvent, 'mouseover', { buttons: 0 });
    fire(MouseEvent, 'mousedown', { buttons: 1, button: 0 });
    try {
      el.focus({ preventScroll: true });
    } catch (e) {
      /* bỏ qua */
    }
    if (typeof PointerEvent === 'function') fire(PointerEvent, 'pointerup', pe({ buttons: 0, button: 0 }));
    fire(MouseEvent, 'mouseup', { buttons: 0, button: 0 });
    fire(MouseEvent, 'click', { buttons: 0, button: 0, detail: 1 });
    return true;
  }

  async function waitForComposerEmpty(editor, timeout) {
    const t0 = performance.now();
    const before = countMessages();
    for (let i = 0; ; i++) {
      if (!normalizeText(readComposerText(editor))) return true;
      if (countMessages() > before) return true;
      if (performance.now() - t0 > timeout) return false;
      if (i < 3) await Promise.resolve();
      else await sleep(i < 14 ? 0 : 25);
    }
  }

  const pace = { tokens: 0, last: 0, refillMs: 1000, clean: 0, inited: false };

  function paceInit() {
    pace.tokens = config.paceLimit;
    pace.last = Date.now();
    pace.refillMs = config.paceRefillMs;
    pace.clean = 0;
    pace.inited = true;
  }

  async function paceSend() {
    if (!config.paceGuard) return;
    if (!pace.inited) paceInit();
    for (;;) {
      const now = Date.now();
      const gained = (now - pace.last) / pace.refillMs;
      if (gained > 0) {
        pace.tokens = Math.min(config.paceLimit, pace.tokens + gained);
        pace.last = now;
      }
      if (pace.tokens >= 1) {
        pace.tokens -= 1;
        return;
      }
      const wait = Math.ceil((1 - pace.tokens) * pace.refillMs) + 15;
      setStatus('⏳ Giữ nhịp Discord: chờ ' + (wait / 1000).toFixed(1) + 's…', '#FAA61A');
      await interruptibleSleep(wait);
      if (stopFlag) return;
    }
  }

  function markSent() {
    pace.clean++;
    if (pace.refillMs > config.paceRefillMs && pace.clean >= 12) {
      pace.clean = 0;
      pace.refillMs = Math.max(config.paceRefillMs, Math.round(pace.refillMs * 0.85));
    }
  }

  function paceTighten() {
    pace.clean = 0;
    if (pace.refillMs >= 4000) return;
    pace.refillMs = Math.min(4000, Math.round(pace.refillMs * 1.5));
    logLine('🔧 Đã tự siết nhịp: nạp lại 1 lượt mỗi ' + (pace.refillMs / 1000).toFixed(1) + 's để không bị Discord chặn nữa.', 'err');
  }

  function detectRateLimit() {
    const ed = getMessageInput();
    const root = (ed && composerRoot(ed)) || null;
    const parts = [];
    try {
      if (root) parts.push(root.textContent || '');
      document
        .querySelectorAll('[class*="cooldown" i], [class*="slowmode" i], [class*="slowMode" i], [class*="rateLimit" i], [class*="rateLimited" i]')
        .forEach((n) => parts.push(n.textContent || ''));
    } catch (e) {
      /* bỏ qua */
    }
    const t = parts.join(' ');
    const m = /(\d+(?:[.,]\d+)?)\s*(giây|giay|seconds?|secs?|s\b)/i.exec(t) || /(?:sau|after)\s*(\d+(?:[.,]\d+)?)/i.exec(t);
    if (m) {
      const sec = parseFloat(String(m[1]).replace(',', '.'));
      if (Number.isFinite(sec) && sec > 0 && sec <= 300) return sec;
    }
    if (/rate.?limit|quá nhanh|qua nhanh|too fast|too many|slowmode|chế độ chậm/i.test(t)) return 3;
    return 0;
  }

  async function sendComposer(editor) {
    const btn = getSendButton(editor);
    const clickSend = () => {
      if (!btn || isSendHardDisabled(btn)) return false;
      realClick(btn);
      return true;
    };
    const enterSend = () => {
      focusEditor(editor);
      placeCaretAtEnd(editor);
      return pressEnter(editor);
    };

    const mode = config.sendMode;
    const order = mode === 'enter' ? [['enter', enterSend], ['click', clickSend]] : [['click', clickSend], ['enter', enterSend]];

    for (const pair of order) {
      const name = pair[0];
      let used = false;
      try {
        used = pair[1]();
      } catch (e) {
        /* bỏ qua */
      }
      if (!used) continue;
      if (await waitForComposerEmpty(editor, 2600)) return name;
      logLine('⚠ Gửi bằng "' + name + '" nhưng ô soạn thảo chưa trống — thử cách khác…');
    }
    throw new Error('Không gửi được (nút Send tắt hoặc Discord chặn ô soạn thảo).');
  }

  /** GÕ + GỬI một tin. Ném lỗi nếu thất bại. */
  async function sendOneMessage(text) {
    const editor = getMessageInput();
    if (!editor) throw new Error('Không tìm thấy ô soạn tin nhắn — hãy mở một kênh văn bản.');

    if (job.channelKey && channelKey(editor) !== job.channelKey) {
      throw stopError('Kênh đã thay đổi — tự dừng cho an toàn.');
    }

    if (normalizeText(readComposerText(editor))) {
      clearComposer(editor);
      await sleep(120);
    }

    let st = composerState(editor, true);
    if (!st.editable) throw new Error('Ô soạn thảo đang bị khoá (slowmode hoặc bạn không có quyền gửi).');
    if (!ensureComposerFocus(editor)) {
      throw new Error('Không đưa được focus vào ô soạn thảo — hãy click vào ô soạn thảo Discord một lần rồi chạy lại.');
    }
    placeCaretAtEnd(editor);
    if (!caretInsideSlate(editor)) {
      placeCaretAtEnd(editor);
      if (!caretInsideSlate(editor) && normalizeText(readComposerText(editor))) {
        throw new Error('Không đặt được con trỏ vào vùng soạn thảo của Discord.');
      }
    }
    await sleep(0);

    const plan = resolvePlan();
    let done = null;
    let lastErr = null;
    const tType = performance.now();

    for (let i = 0; i < plan.length; i++) {
      const cand = plan[i];
      if (stopFlag) throw stopError();
      try {
        const ok = await typeWithLayer(editor, text, cand);
        if (!ok) throw new Error('nội dung không khớp sau khi gõ');
        done = cand;
        break;
      } catch (e) {
        if (e && e.stopped) throw e;
        lastErr = e;
        logLine('✖ Lớp "' + cand.label + '" thất bại: ' + (e && e.message ? e.message : e));
        clearComposer(editor);
        await sleep(120);
        focusEditor(editor);
        placeCaretAtEnd(editor);
      }
    }
    if (!done) {
      const fs2 = composerState(editor, true);
      const why = !fs2.focus
        ? 'không giữ được focus ở ô soạn thảo'
        : !fs2.caretInSlate
          ? 'con trỏ không nằm trong node text của Slate'
          : !fs2.editable
            ? 'ô soạn thảo đang bị khoá (slowmode/quyền gửi)'
            : 'bản Discord này chặn event gõ do script gửi và execCommand không khả dụng';
      throw new Error('Không gõ được nội dung vào Discord: ' + why + (lastErr && lastErr.message ? ' [' + lastErr.message + ']' : ''));
    }

    job.chosen = done.layer === 'dom' ? null : done;
    job.engineLabel = done.label;
    const typeMs = performance.now() - tType;
    const tAfterType = performance.now();

    if (!textMatches(readComposerText(editor), text)) throw new Error('Nội dung trong ô soạn thảo không khớp tin nhắn.');

    if (done.layer === 'dom') {
      const b = getSendButton(editor);
      if (b && isSendHardDisabled(b)) {
        clearComposer(editor);
        throw new Error('Bản Discord này chặn event gõ do script gửi và execCommand không dùng được.');
      }
    }

    await paceSend();
    if (stopFlag) throw stopError();
    if (!config.instantSend) await sleep(rnd(10, 40));

    let used = null;
    let attempt = 0;
    for (;;) {
      try {
        used = await sendComposer(editor);
        break;
      } catch (e) {
        if (!normalizeText(readComposerText(editor))) {
          used = 'sent';
          break;
        }
        if (!config.rateLimitGuard || attempt >= 3 || stopFlag) throw e;
        const rl = detectRateLimit();
        if (rl > 0) paceTighten();
        const wait = rl > 0 ? rl + rnd(0.3, 1) : 1.2 * Math.pow(2, attempt);
        setStatus('⏳ ' + (rl > 0 ? 'Discord giới hạn tốc độ' : 'Gửi chưa được') + ' — chờ ' + wait.toFixed(1) + 's…', '#FAA61A');
        await interruptibleSleep(wait * 1000);
        attempt++;
        focusEditor(editor);
        placeCaretAtEnd(editor);
      }
    }

    markSent();
    const sendMs = performance.now() - tAfterType;
    job.speed = { typeMs, sendMs, chars: Array.from(text).length };
    logLine('✔ Đã gửi bằng ' + (used === 'click' ? 'click nút Send' : used === 'enter' ? 'phím Enter' : 'gửi lại sau rate-limit') + ' · ⏱ gõ ' + Math.round(typeMs) + 'ms + gửi ' + Math.round(sendMs) + 'ms');
    return true;
  }

  /* =========================================================================
   * 9. VÒNG LẶP
   * ====================================================================== */
  let isRunning = false;
  let stopFlag = false;
  let isSending = false;
  let sentCount = 0;
  let failCount = 0;
  let countdownInterval = null;
  const job = { chosen: null, recovered: null, engineLabel: '', channelKey: '', speed: null };

  async function interruptibleSleep(ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (stopFlag) return;
      await sleep(Math.min(140, end - Date.now()));
    }
  }

  function buildFullMessage(text) {
    let full = expandVars(String(text));
    if (config.enablePrefix && config.prefix) full = config.prefix + ' ' + full;
    if (config.enableTag && config.tag) full = config.tagPosition === 'dau' ? config.tag + ' ' + full : full + ' ' + config.tag;
    if (config.enableSuffix && config.suffix) full = full + ' ' + config.suffix;
    if (config.enableImage && config.imageUrl) full += '\n' + config.imageUrl;
    if (config.enableLink && config.linkUrl) full += '\n' + config.linkUrl;
    return expandMentions(full);
  }

  function startChatLoop() {
    if (isRunning) {
      notify('Đang chạy rồi!', 'warning');
      return;
    }
    if (!currentMessages.length) {
      notify('Danh sách tin nhắn trống!', 'warning');
      return;
    }
    const editor = getMessageInput();
    if (!editor) {
      notify('Hãy mở một kênh văn bản trước!', 'warning');
      return;
    }

    isRunning = true;
    stopFlag = false;
    sentCount = 0;
    failCount = 0;
    job.chosen = null;
    job.recovered = null;
    job.engineLabel = '';
    job.channelKey = channelKey(editor);
    paceInit();
    updateUIState();
    updateCounts();
    notify('🔥 Đã bắt đầu AUTO CHAT (gõ thật, không paste)!', 'success');
    logLine('▶ BẮT ĐẦU · ' + currentMessages.length + ' tin · kênh: ' + job.channelKey);

    (async () => {
      let index = 0;
      try {
        while (!stopFlag) {
          if (isSending) {
            await sleep(50);
            continue;
          }
          const raw = config.isRandom ? currentMessages[rndInt(0, currentMessages.length - 1)] : currentMessages[index];
          if (!config.isRandom) index = (index + 1) % currentMessages.length;
          if (!raw) break;

          isSending = true;
          setStatus('✎ Đang gõ: ' + preview(raw), '#5865F2');
          try {
            await sendOneMessage(buildFullMessage(raw));
            sentCount++;
            updateCounts();
            const sp = job.speed;
            setStatus(
              '✔ Đã gửi ' + sentCount + ' tin' + (sp ? ' · ⏱ gõ ' + Math.round(sp.typeMs) + 'ms + gửi ' + Math.round(sp.sendMs) + 'ms' : ''),
              '#23A55A'
            );
          } catch (e) {
            if (e && e.stopped) {
              logLine('⏹ ' + e.message);
              break;
            }
            failCount++;
            updateCounts();
            setStatus('✖ Lỗi: ' + (e && e.message ? e.message : e), '#F23F43');
            logLine('✖ Lỗi: ' + (e && e.message ? e.message : e), 'err');
          } finally {
            isSending = false;
          }
          if (stopFlag) break;

          const minD = Math.max(0, num(config.minDelay, 1.5));
          const maxD = Math.max(minD, num(config.maxDelay, 3));
          const delay = rnd(minD, maxD);
          startCountdown(delay);
          if (delay > 0) await interruptibleSleep(delay * 1000);
        }
      } catch (e) {
        logLine('✖ Lỗi vòng lặp: ' + (e && e.message ? e.message : e), 'err');
      } finally {
        stopChatLoop(true);
      }
    })();
  }

  function stopChatLoop(silent) {
    const wasRunning = isRunning;
    stopFlag = true;
    isRunning = false;
    isSending = false;
    if (countdownInterval) clearInterval(countdownInterval);
    countdownInterval = null;
    const timerEl = document.getElementById('autoTimerDisplay');
    if (timerEl) timerEl.textContent = '0.0s';
    updateUIState();
    if (wasRunning) {
      logLine('■ KẾT THÚC · gửi ' + sentCount + ' · lỗi ' + failCount);
      if (!silent) notify('Đã dừng. Tổng gửi: ' + sentCount, 'warning');
      setStatus('■ Đã dừng · gửi ' + sentCount + ' tin · lỗi ' + failCount, '#949ba4');
    }
  }

  function startCountdown(seconds) {
    if (countdownInterval) clearInterval(countdownInterval);
    let remain = seconds;
    const timerEl = document.getElementById('autoTimerDisplay');
    countdownInterval = setInterval(() => {
      remain -= 0.1;
      if (remain <= 0) {
        remain = 0;
        clearInterval(countdownInterval);
        countdownInterval = null;
      }
      if (timerEl) timerEl.textContent = remain.toFixed(1) + 's';
    }, 100);
  }

  /* =========================================================================
   * 10. THÔNG BÁO + UI STATE
   * ====================================================================== */
  function notify(text, type) {
    const colors = { info: '#5865F2', warning: '#FAA61A', success: '#23A55A', error: '#F23F43' };
    const div = document.createElement('div');
    div.style.cssText =
      'position:fixed;bottom:20px;right:20px;background:' + (colors[type] || colors.info) + ';color:#fff;' +
      'padding:10px 16px;border-radius:8px;font-weight:700;font-size:12px;box-shadow:0 8px 24px rgba(0,0,0,.5);' +
      'z-index:999999;pointer-events:none;transition:all .3s ease;max-width:70vw;';
    div.textContent = text;
    document.body.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transform = 'translateY(10px)';
      setTimeout(() => div.remove(), 300);
    }, 2500);
  }

  function updateUIState() {
    const statusEl = document.getElementById('autoChatStatus');
    const panel = document.getElementById('autoChatPanel');
    if (!statusEl) return;
    if (isRunning) {
      statusEl.textContent = '🔴 RUNNING';
      statusEl.style.color = '#F23F43';
      if (panel) panel.style.animation = 'pulseGlow 2s infinite';
    } else {
      statusEl.textContent = '🟢 READY';
      statusEl.style.color = '#23A55A';
      if (panel) panel.style.animation = 'none';
    }
  }

  function updateCounts() {
    const s = document.getElementById('autoSentCount');
    if (s) s.textContent = sentCount;
    const f = document.getElementById('autoFailCount');
    if (f) f.textContent = failCount;
    const c = document.getElementById('autoMsgCount');
    if (c) c.textContent = currentMessages.length;
    const b = document.getElementById('acMsgBadge');
    if (b) b.textContent = currentMessages.length;
  }

  /* =========================================================================
   * 11. GIAO DIỆN (giữ bố cục 2 tab của v5 + thêm tab "Gõ")
   * ====================================================================== */
  const cssStyles = `
    @keyframes slideIn { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
    @keyframes pulseGlow { 0% { box-shadow: 0 0 10px rgba(88,101,242,.4); } 50% { box-shadow: 0 0 22px rgba(88,101,242,.8); } 100% { box-shadow: 0 0 10px rgba(88,101,242,.4); } }
    #autoChatPanel, #autoChatPanel * { box-sizing: border-box; }
    #autoChatPanel::-webkit-scrollbar, .ac-scroll::-webkit-scrollbar, #acLog::-webkit-scrollbar { width: 5px; }
    #autoChatPanel::-webkit-scrollbar-thumb, .ac-scroll::-webkit-scrollbar-thumb, #acLog::-webkit-scrollbar-thumb { background: #2b2d31; border-radius: 4px; }
    .ac-btn { border: none; border-radius: 6px; font-weight: 700; font-size: 11px; transition: all .2s ease; cursor: pointer;
      display: inline-flex; align-items: center; justify-content: center; gap: 4px; padding: 6px 10px; }
    .ac-btn:hover { transform: translateY(-1px); filter: brightness(1.15); }
    .ac-btn:active { transform: translateY(0); filter: brightness(.9); }
    .ac-input { background: #111214 !important; border: 1px solid #2b2d31 !important; color: #dbdee1 !important;
      border-radius: 6px !important; padding: 5px 8px !important; outline: none !important; font-size: 12px !important;
      transition: border-color .2s; width: 100%; font-family: inherit; }
    .ac-input:focus { border-color: #5865F2 !important; }
    .ac-card { background: #2b2d31; padding: 6px 10px; border-radius: 8px; display: flex; align-items: center; gap: 6px; font-size: 12px; }
    .ac-tab-btn { flex: 1; background: #2b2d31; color: #949ba4; border: none; padding: 8px 4px; font-weight: 700; font-size: 12px;
      cursor: pointer; border-radius: 6px 6px 0 0; transition: all .2s; }
    .ac-tab-btn.active { background: #1e1f22; color: #5865F2; border-bottom: 2px solid #5865F2; }
    .ac-row { display: flex; align-items: center; justify-content: space-between; gap: 6px; }
    #acLog { background: #111214; border: 1px solid #2b2d31; border-radius: 6px; padding: 6px; margin: 0;
      max-height: 130px; overflow-y: auto; font-family: ui-monospace, Consolas, monospace; font-size: 10.5px;
      white-space: pre-wrap; word-break: break-word; color: #b5bac1; }
    #autoChatPanel .ac-hint { font-size: 10.5px; color: #949ba4; margin: 2px 0 0; line-height: 1.45; }
  `;

  if (typeof GM_addStyle !== 'undefined') GM_addStyle(cssStyles);
  else {
    const styleEl = document.createElement('style');
    styleEl.textContent = cssStyles;
    document.head.appendChild(styleEl);
  }

  function el(tag, props, children) {
    const n = document.createElement(tag);
    if (props) for (const k in props) {
      if (k === 'style') n.style.cssText = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k === 'html') n.innerHTML = props[k];
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    }
    (children || []).forEach((c) => n.appendChild(c));
    return n;
  }

  function buildUI() {
    if (document.getElementById('autoChatPanel')) return;
    const $ = (id) => document.getElementById(id);

    const container = el('div', { id: 'autoChatPanel' });
    container.style.cssText =
      'position:fixed;top:50px;right:15px;width:348px;max-width:94vw;background:#1e1f22;border-radius:12px;padding:12px;' +
      'box-shadow:0 12px 32px rgba(0,0,0,.7);z-index:99999;font-family:"gg sans",Arial,sans-serif;color:#dbdee1;' +
      'border:1px solid #35363c;animation:slideIn .25s ease;';

    /* --- Header --- */
    const header = el('div', {
      style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;cursor:move;user-select:none;touch-action:none;padding-right:26px;',
      html:
        '<div style="display:flex;align-items:center;gap:6px;"><span style="font-weight:800;font-size:14px;color:#5865F2;">🤖 AUTO CHAT ∞</span>' +
        '<span id="autoChatStatus" style="font-size:10px;font-weight:800;color:#23A55A;background:#111214;padding:2px 6px;border-radius:10px;">🟢 READY</span></div>' +
        '<div style="font-size:11px;color:#949ba4;font-weight:700;">⏱️ <span id="autoTimerDisplay" style="color:#FAA61A;">0.0s</span></div>',
    });
    container.appendChild(header);

    const toggleBtn = el('button', { class: 'ac-btn', text: '−' });
    toggleBtn.style.cssText = 'position:absolute;top:10px;right:10px;background:#2b2d31;color:#dbdee1;width:22px;height:22px;padding:0;border-radius:50%;';
    container.appendChild(toggleBtn);

    /* --- Kéo thả (chuột + cảm ứng) --- */
    let drag = null;
    header.addEventListener('pointerdown', (e) => {
      if (e.target.closest('input,button,select')) return;
      const r = container.getBoundingClientRect();
      drag = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      container.style.right = 'auto';
      header.setPointerCapture && header.setPointerCapture(e.pointerId);
      e.preventDefault();
    });
    header.addEventListener('pointermove', (e) => {
      if (!drag) return;
      container.style.left = Math.max(0, Math.min(window.innerWidth - 60, e.clientX - drag.dx)) + 'px';
      container.style.top = Math.max(0, Math.min(window.innerHeight - 40, e.clientY - drag.dy)) + 'px';
    });
    header.addEventListener('pointerup', () => {
      drag = null;
    });
    header.addEventListener('pointercancel', () => {
      drag = null;
    });

    /* --- Tabs --- */
    const tabHeader = el('div', { style: 'display:flex;margin-bottom:10px;border-bottom:1px solid #2b2d31;' });
    tabHeader.innerHTML =
      '<button id="acTabCfgBtn" class="ac-tab-btn active">⚙️ Cấu Hình</button>' +
      '<button id="acTabMsgBtn" class="ac-tab-btn">💬 Tin Nhắn (<span id="acMsgBadge">0</span>)</button>' +
      '<button id="acTabEngBtn" class="ac-tab-btn">⌨️ Gõ</button>';
    container.appendChild(tabHeader);

    const body = el('div', { id: 'acBodyContent' });

    /* --- TAB 1: CẤU HÌNH --- */
    const tabConfig = el('div', { id: 'acTabConfig', style: 'display:flex;flex-direction:column;gap:6px;' });
    tabConfig.innerHTML = `
      <div class="ac-card ac-row">
        <span>⏱️ Delay Min / Max (s):</span>
        <div style="display:flex;gap:4px;width:118px;">
          <input id="autoMinDelay" class="ac-input" type="number" step="0.1" style="text-align:center;">
          <input id="autoMaxDelay" class="ac-input" type="number" step="0.1" style="text-align:center;">
        </div>
      </div>
      <div class="ac-card ac-row">
        <span>⌨️ Phím Bật / Tắt:</span>
        <div style="display:flex;gap:4px;width:118px;">
          <input id="autoStartKey" class="ac-input" type="text" style="text-align:center;">
          <input id="autoStopKey" class="ac-input" type="text" style="text-align:center;">
        </div>
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="autoPrefixEnable" type="checkbox"><span>🔤 Prefix đầu:</span>
        </label>
        <input id="autoPrefixInput" class="ac-input" type="text" placeholder="!, ., >" style="width:104px;">
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="autoSuffixEnable" type="checkbox"><span>🔤 Suffix cuối:</span>
        </label>
        <input id="autoSuffixInput" class="ac-input" type="text" placeholder="Ký tự cuối" style="width:104px;">
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="autoTagEnable" type="checkbox"><span>🏷️ Tag:</span>
        </label>
        <input id="autoTagInput" class="ac-input" type="text" placeholder="@user" style="width:82px;">
        <select id="autoTagPosition" class="ac-input" style="width:66px;cursor:pointer;">
          <option value="dau">Đầu</option>
          <option value="cuoi">Cuối</option>
        </select>
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="autoRandom" type="checkbox"><span>🔀 Gửi Ngẫu Nhiên (Random)</span>
        </label>
      </div>
      <div class="ac-card">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;flex:none;">
          <input id="autoImageEnable" type="checkbox"><span>🖼️ Ảnh:</span>
        </label>
        <input id="autoImageInput" class="ac-input" type="text" placeholder="URL ảnh" style="flex:1;">
      </div>
      <div class="ac-card">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;flex:none;">
          <input id="autoLinkEnable" type="checkbox"><span>🔗 Link:</span>
        </label>
        <input id="autoLinkInput" class="ac-input" type="text" placeholder="URL link" style="flex:1;">
      </div>
      <p class="ac-hint">Delay là khoảng nghỉ SAU khi tin được gửi. Script gõ thật nên tin luôn vào đúng model React của Discord (không bị đè chữ / nháy con trỏ như cách paste).</p>
    `;

    /* --- TAB 2: TIN NHẮN --- */
    const tabMsg = el('div', { id: 'acTabMsg', style: 'display:none;flex-direction:column;gap:6px;' });
    tabMsg.innerHTML = `
      <textarea id="autoMultiMsgInput" class="ac-input" rows="3" placeholder="Dán nhiều dòng tin nhắn vào đây rồi bấm 'Nạp Nhanh'...&#10;Muốn 1 tin NHIỀU DÒNG thì ngăn cách các tin bằng dòng ---"></textarea>
      <div style="display:flex;gap:4px;flex-wrap:wrap;">
        <button id="autoAddMultiBtn" class="ac-btn" style="background:#5865F2;color:#fff;flex:1;">➕ Nạp Nhanh</button>
        <button id="autoClearMsg" class="ac-btn" style="background:#DA373C;color:#fff;">🗑️ Clear</button>
        <button id="autoLoadFile" class="ac-btn" style="background:#E5A100;color:#fff;">📂 TXT</button>
        <button id="autoExportFile" class="ac-btn" style="background:#23A55A;color:#fff;">💾 Xuất</button>
      </div>
      <div class="ac-scroll" style="max-height:140px;overflow-y:auto;background:#111214;border:1px solid #2b2d31;border-radius:6px;padding:4px;">
        <ul id="autoMsgList" style="list-style:none;margin:0;padding:0;"></ul>
      </div>
      <div class="ac-card ac-row" style="gap:4px;">
        <select id="autoPingType" class="ac-input" style="flex:1 1 104px;">
          <option value="ping">Người dùng &lt;@ID&gt;</option>
          <option value="pingnick">Kèm nickname &lt;@!ID&gt;</option>
          <option value="role">Vai trò &lt;@&amp;ID&gt;</option>
          <option value="channel">Kênh &lt;#ID&gt;</option>
        </select>
        <input id="autoPingId" class="ac-input" type="text" inputmode="numeric" placeholder="Dán ID" style="flex:1 1 92px;">
        <button id="autoPingAdd" class="ac-btn" style="background:#5865F2;color:#fff;flex:none;">＋ Ping</button>
      </div>
      <p class="ac-hint">Ping được chèn NGUYÊN KHỐI trong 1 lần (không gõ từng ký tự) nên Discord không bật popup gợi ý. Cú pháp: <b>{ping:ID}</b>, <b>{pingnick:ID}</b>, <b>{role:ID}</b>, <b>{channel:ID}</b> — hoặc dán thẳng <b>&lt;@ID&gt;</b>.</p>
    `;

    /* --- TAB 3: GÕ (engine) --- */
    const tabEng = el('div', { id: 'acTabEng', style: 'display:none;flex-direction:column;gap:6px;' });
    tabEng.innerHTML = `
      <div class="ac-card ac-row">
        <span>Tốc độ gõ:</span>
        <select id="acTypeSpeed" class="ac-input" style="width:190px;">
          <option value="hyper">⚡⚡ Siêu tốc (1 event cả tin)</option>
          <option value="power">⚡ Tổng lực (cụm, nhanh nhất)</option>
          <option value="max">🚀 Tối đa (từng ký tự, không delay)</option>
          <option value="fast">Nhanh (15–45 ms/ký tự)</option>
          <option value="mid">Vừa (35–90 ms/ký tự)</option>
          <option value="slow">Người thật (60–160 ms/ký tự)</option>
        </select>
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="acWaitDom" type="checkbox"><span>Gõ bám nhịp render (chờ DOM)</span>
        </label>
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="acInstantSend" type="checkbox"><span>Gõ xong gửi NGAY</span>
        </label>
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="acMentionAtomic" type="checkbox"><span>Ping/mention: chèn nguyên khối</span>
        </label>
      </div>
      <div class="ac-card ac-row">
        <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <input id="acPaceGuard" type="checkbox"><span>Giữ nhịp theo giới hạn Discord</span>
        </label>
      </div>
      <div class="ac-card ac-row">
        <span>Bùng / Nạp lại:</span>
        <div style="display:flex;gap:4px;width:160px;">
          <input id="acPaceLimit" class="ac-input" type="number" min="1" max="100" style="text-align:center;">
          <input id="acPaceRefill" class="ac-input" type="number" min="200" step="100" style="text-align:center;" title="ms cho 1 lượt">
        </div>
      </div>
      <div class="ac-card ac-row">
        <span>Engine gõ:</span>
        <select id="acEngine" class="ac-input" style="width:190px;">
          <option value="auto">Tự động (khuyến nghị)</option>
          <option value="slate">Slate beforeinput</option>
          <option value="exec">execCommand</option>
          <option value="dom">DOM + InputEvent</option>
        </select>
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;">
        <button id="acTestType" class="ac-btn" style="background:#5865F2;color:#fff;flex:1;">⌨ Test gõ</button>
        <button id="acDiag" class="ac-btn" style="background:#E5A100;color:#fff;flex:1;">🩺 Kiểm tra</button>
      </div>
      <pre id="acLog"></pre>
      <div style="display:flex;gap:4px;">
        <button id="acCopyLog" class="ac-btn" style="background:#2b2d31;color:#dbdee1;flex:1;">📋 Chép log</button>
        <button id="acClearLog" class="ac-btn" style="background:#2b2d31;color:#dbdee1;">Xoá log</button>
      </div>
      <p class="ac-hint">Ghi chú: nếu bấm "🩺 Kiểm tra" mà cả các lớp beforeinput đều ✖ thì bản Discord của bạn chặn event do script gửi — script sẽ tự dùng execCommand (sinh event native thật).</p>
    `;

    body.appendChild(tabConfig);
    body.appendChild(tabMsg);
    body.appendChild(tabEng);
    container.appendChild(body);

    /* --- Điều khiển + footer --- */
    const controlSection = el('div', { style: 'display:flex;gap:6px;margin-top:10px;border-top:1px solid #2b2d31;padding-top:8px;' });
    controlSection.innerHTML =
      '<button id="autoStartBtn" class="ac-btn" style="flex:2;background:#23A55A;color:#fff;padding:8px;">▶ BẮT ĐẦU</button>' +
      '<button id="autoStopBtn" class="ac-btn" style="flex:2;background:#DA373C;color:#fff;padding:8px;">⏹ DỪNG</button>' +
      '<button id="autoSaveBtn" class="ac-btn" style="flex:1;background:#5865F2;color:#fff;padding:8px;">💾 LƯU</button>';
    container.appendChild(controlSection);

    const statusLine = el('div', { id: 'acStatusLine', style: 'font-size:10.5px;color:#949ba4;margin-top:6px;min-height:14px;font-weight:700;' });
    statusLine.textContent = 'Sẵn sàng.';
    container.appendChild(statusLine);

    const footerInfo = el('div', { style: 'display:flex;justify-content:space-between;font-size:10px;color:#949ba4;margin-top:4px;font-weight:700;' });
    footerInfo.innerHTML =
      '<span>Tổng tin: <span id="autoMsgCount" style="color:#dbdee1;">0</span></span>' +
      '<span>Đã gửi: <span id="autoSentCount" style="color:#23A55A;">0</span></span>' +
      '<span>Lỗi: <span id="autoFailCount" style="color:#F23F43;">0</span></span>';
    container.appendChild(footerInfo);

    document.body.appendChild(container);

    /* ================== ĐỔ DỮ LIỆU CẤU HÌNH VÀO UI ================== */
    $('autoMinDelay').value = config.minDelay;
    $('autoMaxDelay').value = config.maxDelay;
    $('autoStartKey').value = config.startKey;
    $('autoStopKey').value = config.stopKey;
    $('autoPrefixEnable').checked = !!config.enablePrefix;
    $('autoPrefixInput').value = config.prefix || '';
    $('autoSuffixEnable').checked = !!config.enableSuffix;
    $('autoSuffixInput').value = config.suffix || '';
    $('autoTagEnable').checked = !!config.enableTag;
    $('autoTagInput').value = config.tag || '';
    $('autoTagPosition').value = config.tagPosition || 'cuoi';
    $('autoRandom').checked = !!config.isRandom;
    $('autoImageEnable').checked = !!config.enableImage;
    $('autoImageInput').value = config.imageUrl || '';
    $('autoLinkEnable').checked = !!config.enableLink;
    $('autoLinkInput').value = config.linkUrl || '';
    $('acTypeSpeed').value = config.typeSpeed || 'power';
    $('acWaitDom').checked = !!config.waitDom;
    $('acInstantSend').checked = !!config.instantSend;
    $('acMentionAtomic').checked = !!config.mentionAtomic;
    $('acPaceGuard').checked = !!config.paceGuard;
    $('acPaceLimit').value = config.paceLimit;
    $('acPaceRefill').value = config.paceRefillMs;
    $('acEngine').value = config.engine || 'auto';
    updateCounts();

    /* ================== TAB SWITCHING ================== */
    const tabs = [
      ['acTabCfgBtn', tabConfig],
      ['acTabMsgBtn', tabMsg],
      ['acTabEngBtn', tabEng],
    ];
    tabs.forEach(([id, node]) => {
      $(id).addEventListener('click', () => {
        tabs.forEach(([bid, bnode]) => {
          $(bid).classList.toggle('active', bid === id);
          bnode.style.display = bid === id ? 'flex' : 'none';
        });
      });
    });

    /* ================== DANH SÁCH TIN NHẮN ================== */
    function renderMsgList() {
      const ul = $('autoMsgList');
      ul.textContent = '';
      if (!currentMessages.length) {
        const li = el('li', { style: 'padding:6px 8px;font-size:11px;color:#949ba4;font-style:italic;' });
        li.textContent = 'Chưa có tin nhắn nào — dán vào ô trên rồi bấm "➕ Nạp Nhanh".';
        ul.appendChild(li);
      }
      currentMessages.forEach((msg, i) => {
        const li = el('li', { style: 'padding:4px 8px;border-bottom:1px solid #1e1f22;display:flex;justify-content:space-between;align-items:center;font-size:11px;gap:6px;' });
        const span = el('span', { style: 'white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:250px;cursor:text;' });
        span.textContent = (i + 1) + '. ' + preview(msg, 60);
        span.title = 'Bấm để sửa (tin sẽ rời danh sách, sửa xong bấm Nạp Nhanh)';
        span.addEventListener('click', () => {
          $('autoMultiMsgInput').value = msg;
          currentMessages.splice(i, 1);
          renderMsgList();
          saveCurrentConfig();
        });
        const del = el('button', { text: '✕', style: 'background:none;border:none;color:#DA373C;cursor:pointer;font-weight:800;font-size:12px;padding:0 4px;' });
        del.addEventListener('click', () => {
          currentMessages.splice(i, 1);
          renderMsgList();
          saveCurrentConfig();
        });
        li.appendChild(span);
        li.appendChild(del);
        ul.appendChild(li);
      });
      updateCounts();
    }

    function saveCurrentConfig() {
      config.minDelay = num($('autoMinDelay').value, 1.5);
      config.maxDelay = num($('autoMaxDelay').value, 3);
      config.startKey = $('autoStartKey').value || 'F8';
      config.stopKey = $('autoStopKey').value || 'F9';
      config.enablePrefix = $('autoPrefixEnable').checked;
      config.prefix = $('autoPrefixInput').value || '';
      config.enableSuffix = $('autoSuffixEnable').checked;
      config.suffix = $('autoSuffixInput').value || '';
      config.isRandom = $('autoRandom').checked;
      config.enableTag = $('autoTagEnable').checked;
      config.tag = $('autoTagInput').value || '';
      config.tagPosition = $('autoTagPosition').value;
      config.enableImage = $('autoImageEnable').checked;
      config.imageUrl = $('autoImageInput').value || '';
      config.enableLink = $('autoLinkEnable').checked;
      config.linkUrl = $('autoLinkInput').value || '';
      config.typeSpeed = $('acTypeSpeed').value;
      config.waitDom = $('acWaitDom').checked;
      config.typeMode = config.typeSpeed === 'hyper' ? 'instant' : config.typeSpeed === 'max' || config.typeSpeed === 'fast' || config.typeSpeed === 'mid' || config.typeSpeed === 'slow' ? 'char' : 'burst';
      config.instantSend = $('acInstantSend').checked;
      config.mentionAtomic = $('acMentionAtomic').checked;
      config.paceGuard = $('acPaceGuard').checked;
      config.paceLimit = Math.max(1, num($('acPaceLimit').value, 5));
      config.paceRefillMs = Math.max(200, num($('acPaceRefill').value, 1000));
      config.engine = $('acEngine').value;
      config.messages = currentMessages;
      normalizeSettings();
      saveConfig(config);
    }

    /* ================== SỰ KIỆN ================== */
    $('autoStartBtn').addEventListener('click', () => {
      saveCurrentConfig();
      startChatLoop();
    });
    $('autoStopBtn').addEventListener('click', () => stopChatLoop(false));
    $('autoSaveBtn').addEventListener('click', () => {
      saveCurrentConfig();
      notify('Đã lưu cấu hình!', 'success');
    });

    /** Tách textarea thành các tin: mặc định mỗi dòng 1 tin; nếu có dòng '---'
     *  thì đó là dấu ngăn cách (cho phép tin nhiều dòng). */
    function splitMessages(raw) {
      const lines = String(raw).replace(/\r\n?/g, '\n').split('\n');
      if (!lines.some((l) => l.trim() === '---')) return lines.map((s) => s.trim()).filter((s) => s.length);
      const out = [];
      let buf = [];
      const flush = () => {
        const text = buf.join('\n').replace(/^\n+|\n+$/g, '');
        if (text.trim().length) out.push(text);
        buf = [];
      };
      for (const l of lines) {
        if (l.trim() === '---') flush();
        else buf.push(l);
      }
      flush();
      return out;
    }

    $('autoAddMultiBtn').addEventListener('click', () => {
      const area = $('autoMultiMsgInput');
      const lines = splitMessages(area.value);
      if (!lines.length) return;
      currentMessages = currentMessages.concat(lines);
      area.value = '';
      renderMsgList();
      saveCurrentConfig();
      notify('Đã thêm ' + lines.length + ' tin nhắn!', 'success');
    });

    $('autoClearMsg').addEventListener('click', () => {
      if (!confirm('Xóa toàn bộ tin nhắn?')) return;
      currentMessages = [];
      renderMsgList();
      saveCurrentConfig();
      notify('Đã xóa tất cả!', 'warning');
    });

    $('autoLoadFile').addEventListener('click', () => {
      const input = el('input', { type: 'file', accept: '.txt' });
      input.style.display = 'none';
      input.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          const lines = splitMessages(String(ev.target.result || ''));
          if (!lines.length) return;
          currentMessages = currentMessages.concat(lines);
          renderMsgList();
          saveCurrentConfig();
          notify('Đã nạp ' + lines.length + ' tin nhắn!', 'success');
        };
        reader.readAsText(file, 'UTF-8');
        setTimeout(() => input.remove(), 800);
      });
      document.body.appendChild(input);
      input.click();
    });

    $('autoExportFile').addEventListener('click', () => {
      if (!currentMessages.length) return;
      const blob = new Blob([currentMessages.join('\n')], { type: 'text/plain;charset=utf-8' });
      const a = el('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'discord_chat_' + new Date().toISOString().slice(0, 10) + '.txt';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 800);
    });

    /* Ping theo ID */
    $('autoPingAdd').addEventListener('click', () => {
      const id = (($('autoPingId').value || '').match(/\d{5,25}/) || [''])[0];
      if (!id) {
        notify('Hãy dán ID (chỉ gồm chữ số)', 'warning');
        return;
      }
      const token = '{' + $('autoPingType').value + ':' + id + '}';
      const cur = $('autoMultiMsgInput').value;
      $('autoMultiMsgInput').value = cur && !/\s$/.test(cur) ? cur + ' ' + token : cur + token;
      $('autoPingId').value = '';
      $('autoMultiMsgInput').focus();
    });
    $('autoPingId').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('autoPingAdd').click();
      }
    });

    /* Test gõ / kiểm tra / log */
    $('acTestType').addEventListener('click', async () => {
      saveCurrentConfig();
      const editor = getMessageInput();
      if (!editor) return notify('Chưa thấy ô soạn tin nhắn!', 'warning');
      const text = buildFullMessage(currentMessages[0] || 'Xin chào! Đây là test gõ 👋');
      setStatus('⌨ Đang test gõ (không gửi)…', '#5865F2');
      try {
        clearComposer(editor);
        await sleep(120);
        const plan = resolvePlan();
        const ok = await typeWithLayer(editor, text, plan[0]);
        const st = composerState(editor, false);
        setStatus(ok ? '✔ Test gõ OK — nút Send bật: ' + String(!st.sendDisabled) : '✖ Test gõ thất bại', ok ? '#23A55A' : '#F23F43');
        logLine((ok ? '✔' : '✖') + ' Test gõ · nội dung: "' + preview(text, 80) + '"');
      } catch (e) {
        setStatus('✖ Test gõ lỗi: ' + e.message, '#F23F43');
      }
    });

    $('acDiag').addEventListener('click', () => {
      saveCurrentConfig();
      const editor = getMessageInput();
      logLine('=== KIỂM TRA v' + VERSION + ' ===');
      logLine('URL: ' + location.href + ' · kênh: ' + (channelName() || '—'));
      if (!editor) {
        logLine('✖ Không thấy ô soạn tin nhắn — hãy mở kênh văn bản.', 'err');
        return;
      }
      const st = composerState(editor, false);
      logLine('editor: ' + (editor.getAttribute('aria-label') || '(không nhãn)'));
      logLine('trạng thái: ' + JSON.stringify(st));
      logLine('execCommand: ' + (typeof document.execCommand === 'function' ? 'có' : 'không'));
      logLine('engine: ' + (job.engineLabel || config.engine) + ' · tốc độ: ' + config.typeSpeed + ' · waitDom: ' + config.waitDom);
      logLine('placeholder: ' + (isPlaceholderVisible(editor) ? 'đang hiện (ô trống)' : 'đã ẩn (có chữ)'));
    });

    $('acCopyLog').addEventListener('click', async () => {
      const text = logs.join('\n');
      try {
        await navigator.clipboard.writeText(text);
        notify('Đã copy log', 'success');
      } catch (e) {
        notify('Trình duyệt chặn clipboard — xem trực tiếp trong tab Gõ', 'warning');
      }
    });
    $('acClearLog').addEventListener('click', () => {
      logs.length = 0;
      logRendered = 0;
      const box = $('acLog');
      if (box) box.textContent = '';
    });

    /* Tự động lưu khi đổi */
    container.querySelectorAll('input, select').forEach((node) => node.addEventListener('change', saveCurrentConfig));

    /* Thu nhỏ */
    let isCollapsed = false;
    toggleBtn.addEventListener('click', () => {
      isCollapsed = !isCollapsed;
      tabHeader.style.display = isCollapsed ? 'none' : 'flex';
      body.style.display = isCollapsed ? 'none' : 'block';
      controlSection.style.display = isCollapsed ? 'none' : 'flex';
      statusLine.style.display = isCollapsed ? 'none' : 'block';
      footerInfo.style.display = isCollapsed ? 'none' : 'flex';
      toggleBtn.textContent = isCollapsed ? '+' : '−';
      container.style.width = isCollapsed ? '196px' : '348px';
    });

    /* Phím tắt (chặn cả phím mặc định của browser, ví dụ F5) */
    document.addEventListener(
      'keydown',
      (e) => {
        const tag = (e.target && e.target.tagName) || '';
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || (e.target && e.target.getAttribute && e.target.getAttribute('contenteditable') === 'true')) return;
        const sk = String(config.startKey || 'F8').toUpperCase();
        const ek = String(config.stopKey || 'F9').toUpperCase();
        const key = String(e.key || '').toUpperCase();
        if (key === sk) {
          e.preventDefault();
          saveCurrentConfig();
          startChatLoop();
        } else if (key === ek) {
          e.preventDefault();
          stopChatLoop(false);
        }
      },
      true
    );

    renderMsgList();
    logLine('✅ Discord Auto Chat ∞ v' + VERSION + ' (Typing Edition) đã nạp · UI v5 + engine gõ 4.8.0');
  }

  /* =========================================================================
   * 12. API CHO F12 CONSOLE + KHỞI CHẠY
   * ====================================================================== */
  const api = {
    version: VERSION,
    get config() {
      return config;
    },
    get messages() {
      return currentMessages;
    },
    set messages(v) {
      currentMessages = Array.isArray(v) ? v.slice() : [];
      config.messages = currentMessages;
      saveConfig(config);
    },
    start: startChatLoop,
    stop: () => stopChatLoop(false),
    test: () => document.getElementById('acTestType') && document.getElementById('acTestType').click(),
    diag: () => document.getElementById('acDiag') && document.getElementById('acDiag').click(),
  };
  try {
    (typeof unsafeWindow !== 'undefined' ? unsafeWindow : window).AutoChatV5 = api;
  } catch (e) {
    /* bỏ qua */
  }

  if (document.readyState === 'complete') setTimeout(buildUI, 800);
  else window.addEventListener('load', () => setTimeout(buildUI, 800));

  console.log('✅ Discord Auto Chat ∞ v' + VERSION + ' (Typing Edition) Loaded!');
})();
