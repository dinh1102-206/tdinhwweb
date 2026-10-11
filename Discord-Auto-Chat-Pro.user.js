// ==UserScript==
// @name         Discord Auto Chat Pro — Slate-native TypeWriter
// @name:vi      Discord Auto Chat Pro — Gõ tự động chuẩn React/Slate
// @namespace    dsh.discord.autochat
// @version      4.8.0
// @description  Tự động gõ và gửi tin nhắn Discord bằng beforeinput + InputEvent đúng chuẩn Slate: không đè chữ, không nhảy con trỏ, ẩn placeholder "Nhắn @..." và kích hoạt đúng state React ẩn của Discord.
// @author       You
// @match        https://discord.com/channels/*
// @match        https://discord.com/app*
// @match        https://ptb.discord.com/channels/*
// @match        https://canary.discord.com/channels/*
// @run-at       document-idle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @noframes
// ==/UserScript==

/* ============================================================================
 *  VÌ SAO BẢN NÀY KHÁC CÁC BẢN CŨ
 *  ---------------------------------------------------------------------------
 *  Ô soạn tin nhắn của Discord là Slate.js (không phải <textarea>).
 *  - Slate gắn listener `beforeinput` NATIVE trực tiếp lên node editor
 *    (editable.tsx: node.addEventListener('beforeinput', onDOMBeforeInput)),
 *    KHÔNG đi qua React. Vì vậy event giả lập vẫn tới được handler của Slate.
 *  - Trong handler đó Slate LUÔN gọi Editor.insertText(editor, data) khi
 *    inputType = 'insertText' và data là string (chèn NGAY nếu data dài hơn 1
 *    ký tự / không phải [a-z ]; DEFERRED nếu là 1 ký tự a-z hoặc space).
 *  - Op bị DEFERRED chỉ được flush trong React `onInput` -> cho nên sau
 *    `beforeinput` BẮT BUỘC phải bắn thêm 1 event `input` nữa thì chữ mới vào
 *    model React. Đây là chi tiết mà hầu hết script cũ làm thiếu.
 *  - Chỉ sửa DOM (textContent) mà không đi qua beforeinput => model Slate vẫn
 *    rỗng => placeholder "Nhắn @..." còn nguyên, nút Send vẫn xám, và lần
 *    render kế tiếp của React xoá sạch chữ vừa viết => đó là các triệu chứng
 *    "đè chữ / nhảy con trỏ / không ẩn placeholder". Chuỗi thực sự được gửi đi
 *    nằm trong Slate model, KHÔNG nằm trong DOM.
 *  - Vài bản Slate (0.128.x, PR #6117) chặn event do script bắn bằng
 *    `if (!event.isTrusted) return`. isTrusted là thuộc tính [Unforgeable] của
 *    trình duyệt nên KHÔNG thể giả lập được. Gặp bản đó thì chỉ còn
 *    `document.execCommand('insertText')` vì nó sinh event NATIVE thật -> script
 *    tự dò và chuyển lớp (xem resolvePlan + nút "🩺 Kiểm tra").
 *  - Thứ tự ưu tiên: Slate beforeinput (+input flush) -> execCommand ->
 *    insertReplacementText -> DOM/InputEvent (chỉ hiển thị, không gửi được).
 *
 *  ---------------------------------------------------------------------------
 *  4.1.0 — SỬA LỖI "GÕ CHẬM":
 *  - Bản 4.0 kiểm tra DOM sau MỖI ký tự và chờ tới 300ms khi React render trễ
 *    => đo thực tế 360–1300 ms/ký tự (React luôn trễ hơn nhịp gõ vài frame nên
 *    lần kiểm tra ngay lập tức hay trượt). Nay: chờ DOM đúng 1 lần ở bước đầu
 *    (để biết lớp có sống) + 1 lần ở CUỐI tin, ở giữa chỉ kiểm tra rẻ không
 *    chờ => 360 -> ~106 ms/ký tự ở ca xấu nhất, ca thường ~15-40 ms/ký tự.
 *  - Thêm preset tốc độ, mặc định mới 25–70 ms/ký tự và nghỉ 1.5–4s.
 *  - Tự chẩn đoán khi tin đầu lỗi: dò lại toàn bộ lớp gõ, tự chuyển sang lớp
 *    hoạt động (kể cả khi cấu hình engine bị đặt sai) rồi gửi lại tin đó.
 *  - Hiện tốc độ thật (ms/ký tự) ngay trên panel để không phải đoán.
 *
 *  ---------------------------------------------------------------------------
 *  4.2.0 — SỬA LỖI "GÕ RA CHỮ NHƯNG KHÔNG GỬI, NÚT SEND VẪN XÁM":
 *  Triệu chứng đó nghĩa là chữ mới chỉ nằm trên DOM, model React vẫn rỗng — tức
 *  cả các lớp gõ thật đều thất bại và script rơi xuống lớp DOM (chỉ vẽ chữ).
 *  Bản này:
 *  - Lớp DOM mặc định TẮT: thà báo lỗi rõ ràng còn hơn để lại "chữ ma".
 *  - Kiểm tra trước khi gõ: ô soạn thảo chỉ-đọc (slowmode/thiếu quyền), focus,
 *    và con trỏ có nằm trong node text của Slate hay không -> báo ĐÚNG thủ phạm
 *    kèm cấu trúc DOM, thay vì im lặng gõ vào khoảng không.
 *  - ensureComposerFocus(): nếu focus() thường thất bại thì mô phỏng pointer
 *    event vào vùng soạn thảo rồi focus lại.
 *  - placeCaretAtEnd(): ưu tiên đúng node [data-slate-string]/[data-slate-zero-
 *    width] để ReactEditor.toSlateRange() chắc chắn map được (nếu không map
 *    được thì Slate coi selection = null và Editor.insertText() KHÔNG làm gì).
 *  - Thêm nút "📋 Chép báo cáo" để gửi log chẩn đoán cho người hỗ trợ.
 *
 *  ---------------------------------------------------------------------------
 *  4.3.0 — TỐC ĐỘ:
 *  Nút thắt không nằm ở code mà ở delay mỗi ký tự + chi phí cố định mỗi tin.
 *  - Thêm preset "🚀 Tối đa" (waitDom): bỏ delay cố định, sau mỗi ký tự chỉ chờ
 *    DOM vẽ kịp rồi gõ tiếp. Đo trong jsdom (chậm hơn Chrome nhiều): ~4 ms/ký tự
 *    khi gõ, tức nhanh hơn preset mặc định cả chục lần mà KHÔNG bị lệch chữ.
 *    Bắt buộc chờ DOM vì Slate luôn suy ra selection từ DOM — nếu DOM trễ mà đặt
 *    caret cho ký tự sau thì chữ bị chèn sai vị trí (đã test: 0ms delay kèm DOM
 *    trễ 25ms -> chữ đảo "Gõ tối" thành "Gõt ối", nên chế độ đó bị chặn).
 *  - Sửa lỗi tiềm ẩn: phép so DOM khi gõ ở chế độ chờ DOM nay đòi khớp CHÍNH XÁC
 *    (trước đây tha dấu cách cuối nên caret bị đặt trước dấu cách chưa vẽ kịp).
 *  - waitForText() ưu tiên microtask (React 18 flush ngay trong lượt dispatch)
 *    nên không tốn thêm frame; waitForComposerEmpty() poll 25ms thay vì 70ms.
 *  - Giảm chi phí cố định mỗi tin: nhịp thở trước khi gửi 120-420ms -> 40-140ms.
 *  - Mặc định mới: 15-45 ms/ký tự, nghỉ 1-2.5s (có migration cho cấu hình cũ).
 *  - Hiện tốc độ thật kèm ký tự/giây trên panel.
 *
 *  ---------------------------------------------------------------------------
 *  4.4.0 — NHANH CẢ GÕ LẪN NGHỈ:
 *  - Preset "⚡ Tổng lực": gõ theo CỤM 3–6 ký tự + chờ DOM (mỗi cụm chỉ tốn 1
 *    lần chờ render thay vì 1 lần/ký tự) + nghỉ 0.2–0.6s. Đo trong jsdom:
 *    ~12 ms/ký tự tính cả gửi và nghỉ (gõ thực chỉ ~4-5 ms/ký tự).
 *  - Hạ sàn nghỉ giữa tin từ 1s xuống 0.15s: script KHÔNG chặn tốc độ bạn muốn.
 *    Thay vào đó rateLimitGuard tự lo giới hạn thật của Discord (~5 tin/5 giây):
 *    đọc đếm ngược/cảnh báo Discord hiện quanh ô soạn thảo, chờ đúng số giây rồi
 *    gửi lại (tối đa 3 lần, có backoff 1.2/2.4/4.8s nếu không đọc được số).
 *    Đã test: bị chặn 2 lần liên tiếp vẫn tự chờ và gửi thành công.
 *  - Nhịp thở trước khi gửi 40-140ms -> 10-40ms.
 *
 *  ---------------------------------------------------------------------------
 *  4.5.0 — NHANH NHẤT CÓ THỂ:
 *  Nút thắt thật sự là SỐ LẦN DISCORD PHẢI RENDER LẠI ô soạn thảo: mỗi event
 *  chèn chữ = 1 lần render cả composer. Vì vậy:
 *  - Preset "⚡⚡ Siêu tốc": chèn CẢ TIN trong 1 event duy nhất (inputType
 *    insertText với chuỗi dài) => 1 lần render cho cả tin, tốc độ KHÔNG phụ
 *    thuộc độ dài tin. Đo trên tin 199 ký tự: 65ms cả gõ lẫn gửi (0.3 ms/ký tự)
 *    so với 879ms khi gõ từng ký tự — nhanh hơn ~13 lần.
 *  - Preset "⚡ Tổng lực" nâng cụm lên 8-14 ký tự (ít lần render hơn).
 *  - Cache nút Send 500ms: trước đây mỗi lần tìm nút là một loạt
 *    getBoundingClientRect (ép layout lại) — rất đắt trong DOM nặng của Discord.
 *  - countMessages() chỉ đếm children của <ol> thay vì querySelectorAll cả kênh.
 *  - Bỏ requestAnimationFrame (~16ms/lần) ở đầu mỗi tin, thay bằng 1 macrotask.
 *  - Log mỗi tin có "⏱ gõ Xms + gửi Yms" để biết chính xác thời gian đi đâu.
 *
 *  ---------------------------------------------------------------------------
 *  4.6.0 — GỬI XONG LÀ GÕ TIẾP NGAY (nghỉ 0):
 *  - Preset "🔥 Liên tục": nghỉ 0s, bỏ nhịp thở, gõ xong gửi ngay, gửi xong gõ
 *    tin kế tiếp ngay lập tức. Đo: 7 tin trong 249ms (~35ms/tin, chỉ còn độ trễ
 *    vòng round-trip của chính Discord).
 *  - Nghỉ giữa tin được phép = 0 (trước đây bị sàn 0.15-1s).
 *  - Thay khoảng nghỉ bằng paceGuard: cửa sổ trượt mặc định 5 tin/5 giây (đúng
 *    giới hạn thật của Discord). Chỉ chờ khi cửa sổ đã đủ tin, và chờ vừa đủ
 *    cho tin cũ nhất hết hạn -> nhanh nhất mà không bị Discord chặn/mất tin.
 *    Đo: 7 tin trong 733ms, 0 lần nghỉ nhân tạo, đúng 1 lần chờ do đủ 5 tin.
 *  - paceLimit/paceWindowMs chỉnh được trong Cấu hình.
 *  - Thứ tự mỗi tin: gõ xong -> giữ nhịp (nếu cần) -> gửi -> xác nhận ô soạn
 *    thảo trống -> gõ tin tiếp. Chỉ còn 1 điểm chờ bắt buộc là xác nhận gửi
 *    (~10-30ms) để không gõ tin sau vào chỗ chữ của tin trước.
 *
 *  ---------------------------------------------------------------------------
 *  4.7.0 — HẾT "GÕ XONG RỒI ĐỢI MỘT TÍ MỚI GỬI":
 *  Khoảng khựng đó là do 4 việc chen giữa lúc gõ xong và lúc bấm gửi, trong đó
 *  có việc ÉP BROWSER TÍNH LẠI STYLE/LAYOUT (thứ cực đắt trên DOM của Discord,
 *  vì vừa chèn chữ xong nên style đang "bẩn"):
 *   1. refreshUI() dựng lại TOÀN BỘ danh sách tin nhắn + gọi channelName()
 *      (getBoundingClientRect) -> nay không dựng lại danh sách trong đường găng,
 *      danh sách chỉ vẽ lại sau khi gửi xong; channelName() cache 4 giây.
 *   2. isSendHardDisabled() gọi getComputedStyle -> nay chỉ đọc thuộc tính
 *      (deep=true chỉ dùng cho chẩn đoán).
 *   3. composerState() trước khi gõ gọi getComputedStyle + getBoundingClientRect
 *      -> nay có bản "light" chỉ đọc thuộc tính + selection.
 *   4. log() ghi lại cả 400 dòng mỗi lần -> nay nối thêm từng dòng.
 *  Đo lại: khoảng "gõ xong -> gửi" = 11ms (trước đây là các lần ép layout liên
 *  tiếp, mỗi lần có thể 10-100ms trên Chrome với DOM thật của Discord).
 *  Nhịp thở trước khi gửi mặc định TẮT (instantSend = true).
 *  Log mỗi tin nay in: "⏱ gõ Xms + gửi Yms" trong đó Y chính là khoảng khựng đó.
 *
 *  ---------------------------------------------------------------------------
 *  4.8.0 — PING THEO ID (không gõ) + SỬA "KHÔNG GỬI ĐƯỢC NGAY SAU TIN TRƯỚC":
 *  1) PING/MENTION THEO ID: token mention được chèn NGUYÊN KHỐI trong 1 event
 *     (như paste) thay vì gõ từng ký tự — gõ từng ký tự sẽ làm Discord bật popup
 *     gợi ý ở ký tự '@' và dễ chèn sai. Cú pháp: {ping:ID}, {pingnick:ID},
 *     {role:ID}, {channel:ID}; dán thẳng <@ID>/<@!ID>/<@&ID>/<#ID> cũng nhận.
 *     Có ô "Ping theo ID" trong tab Tin nhắn (chọn loại + dán ID -> ＋ Chèn ping).
 *     Vì Discord đổi token thô thành chip "@Tên", phần xác minh DOM nay coi mỗi
 *     mention là một wildcard (nếu không sẽ báo sai là gõ lỗi).
 *  2) NHỊP GỬI: cửa sổ trượt 5 tin/5 giây quá chặt — sau cú bùng 5 tin, tin thứ
 *     6 phải chờ tới ~4.9s. Discord thực tế dùng TOKEN BUCKET: bùng N tin rồi nạp
 *     lại dần. Nay: bùng `paceLimit` tin (mặc định 5), sau đó nạp 1 lượt mỗi
 *     `paceRefillMs` (mặc định 1000ms) => tin thứ 6 chỉ chờ ~0.9s.
 *     Bị Discord chặn thật thì tự siết nhịp (x1.5, tối đa 4s/lượt) và tự nới lại
 *     về cấu hình của bạn sau 12 tin trôi chảy.
 * ==========================================================================*/

(function () {
  'use strict';

  /* =========================================================================
   * 0. TIỆN ÍCH CƠ BẢN
   * ====================================================================== */
  const APP = 'DAC';
  const VERSION = '4.8.0';

  const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms | 0)));
  const raf = () => new Promise((r) => requestAnimationFrame(() => r()));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const rndInt = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const isFn = (f) => typeof f === 'function';
  const clock = () => new Date().toLocaleTimeString('vi-VN', { hour12: false });
  const ZW = /[\u200B\uFEFF]/g;

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function preview(s, n) {
    n = n || 46;
    const one = String(s).replace(/\n/g, '⏎');
    return one.length > n ? one.slice(0, n - 1) + '…' : one;
  }

  function stopError(msg) {
    const e = new Error(msg || 'Đã dừng.');
    e.stopped = true;
    return e;
  }

  /* =========================================================================
   * 1. LƯU TRỮ (GM_* + fallback localStorage)
   * ====================================================================== */
  const Store = {
    read(key, fallback) {
      try {
        if (typeof GM_getValue === 'function') {
          const v = GM_getValue(key, undefined);
          if (typeof v !== 'undefined' && v !== null) return v;
        }
        const raw = localStorage.getItem(APP + ':' + key);
        return raw == null ? fallback : JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    },
    write(key, value) {
      try {
        if (typeof GM_setValue === 'function') {
          GM_setValue(key, value);
          return;
        }
        localStorage.setItem(APP + ':' + key, JSON.stringify(value));
      } catch (e) {
        /* bỏ qua */
      }
    },
  };

  /* =========================================================================
   * 2. CẤU HÌNH MẶC ĐỊNH
   * ====================================================================== */
  const DEFAULT_MESSAGES = [
    'Xin chào mọi người 👋',
    'Chúc {bạn|mọi người} một ngày tốt lành!',
    'Hôm nay có ai rảnh {game|chat} không?',
  ];

  const DEFAULT_SETTINGS = {
    messages: DEFAULT_MESSAGES,

    /* tốc độ gõ */
    charMin: 15,
    charMax: 45,
    typeMode: 'char', // char | burst | instant
    burstMin: 2,
    burstMax: 4,
    /* waitDom: không dùng delay cố định, gõ xong mỗi ký tự thì chờ DOM kịp vẽ
     * rồi mới sang ký tự sau -> nhanh nhất mà KHÔNG bị lệch vị trí chèn
     * (Slate luôn suy ra selection từ DOM nên DOM trễ là chữ nhảy sai chỗ). */
    waitDom: false,
    mentionAtomic: true, // ping/mention: chèn nguyên khối 1 lần, KHÔNG gõ từng ký tự
    verifyMode: 'fast', // fast (khuyến nghị) | strict (kiểm tra từng ký tự — chậm)

    /* nhịp nghỉ */
    gapMin: 1,
    gapMax: 2.5,
    instantSend: true, // gõ xong gửi NGAY (bỏ nhịp thở trước khi gửi)
    paceGuard: true, // giữ nhịp theo giới hạn thật của Discord (token bucket)
    paceLimit: 5, // số tin được gửi BÙNG liên tiếp
    paceRefillMs: 1000, // sau đó nạp lại 1 lượt mỗi X ms
    humanPause: true,
    pauseChance: 12, // %
    pauseMin: 1.2,
    pauseMax: 4,

    /* luồng */
    loop: false,
    shuffle: false,
    maxMessages: 0, // 0 = vô hạn

    /* engine */
    engine: 'auto', // auto | slate | exec | dom
    spoofTrust: true, // thử giả lập event.isTrusted = true (xem ghi chú trong code)
    allowDomFallback: false, // lớp DOM chỉ vẽ chữ, KHÔNG gửi được -> mặc định tắt
    sendMode: 'auto', // auto | click | enter
    keyEvents: false, // bắn thêm keydown/keyup mô phỏng
    debug: false, // log chi tiết từng bước gõ ra console

    /* an toàn */
    safeMode: true,
    rateLimitGuard: true, // tự phát hiện bị Discord giới hạn tốc độ rồi chờ & gửi lại
    pauseHidden: true,
    stopOnChannelChange: true,
    typoChance: 0, // % mỗi tin nhắn
    expandVars: true,
    autoDiagnose: true, // tự dò lớp gõ khi tin đầu tiên lỗi

    /* UI */
    minimized: false,
    hidden: false,
    launcher: true,
    pos: null,
    tab: 'msg',
  };

  const settings = Object.assign({}, DEFAULT_SETTINGS, Store.read('settings', {}) || {});
  if (!Array.isArray(settings.messages)) settings.messages = DEFAULT_MESSAGES.slice();

  /* Number(v) || default sẽ biến 0 thành default — với charMin = 0 (chế độ
   * chờ DOM) thì phải giữ đúng 0. */
  function num(v, d) {
    if (v === '' || v === null || typeof v === 'undefined') return d;
    const n = Number(v);
    return Number.isFinite(n) ? n : d;
  }

  function normalizeSettings() {
    const floor = settings.waitDom ? 0 : 10;
    settings.charMin = clamp(num(settings.charMin, 15), floor, 5000);
    settings.charMax = clamp(num(settings.charMax, 45), floor, 8000);
    if (settings.charMax < settings.charMin) settings.charMax = settings.charMin;
    settings.burstMin = clamp(num(settings.burstMin, 2), 2, 12);
    settings.burstMax = clamp(num(settings.burstMax, 4), settings.burstMin, 16);
    settings.gapMin = clamp(num(settings.gapMin, 1), 0, 3600);
    settings.gapMax = clamp(num(settings.gapMax, 2.5), 0, 7200);
    settings.paceLimit = clamp(num(settings.paceLimit, 5), 1, 100);
    // tương thích cấu hình cũ: paceWindowMs / paceLimit chính là khoảng nạp lại
    if (typeof settings.paceRefillMs === 'undefined' && settings.paceWindowMs) {
      settings.paceRefillMs = Math.round(num(settings.paceWindowMs, 5000) / settings.paceLimit);
    }
    settings.paceRefillMs = clamp(num(settings.paceRefillMs, 1000), 200, 60000);
    if (settings.gapMax < settings.gapMin) settings.gapMax = settings.gapMin;
    settings.pauseChance = clamp(num(settings.pauseChance, 0), 0, 100);
    settings.pauseMin = clamp(num(settings.pauseMin, 1), 0.2, 600);
    settings.pauseMax = clamp(num(settings.pauseMax, 4), settings.pauseMin, 900);
    settings.maxMessages = clamp(Number(settings.maxMessages) || 0, 0, 1000000);
    settings.typoChance = clamp(Number(settings.typoChance) || 0, 0, 60);
    if (settings.safeMode) {
      // sàn an toàn chỉ chặn mức vô lý. Nghỉ giữa tin KHÔNG bị chặn nữa: giới
      // hạn thật của Discord do paceGuard + rateLimitGuard xử lý tự động.
      settings.charMin = Math.max(settings.charMin, settings.waitDom ? 0 : 10);
      settings.charMax = Math.max(settings.charMax, settings.charMin + 5);
    }
  }
  normalizeSettings();

  let saveTimer = null;
  function saveSettings() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => Store.write('settings', settings), 350);
  }

  /* Nâng cấp cấu hình cũ: chỉ đổi khi người dùng CHƯA tự chỉnh (giá trị vẫn
   * đúng bằng mặc định của bản trước), không đụng vào cấu hình họ đã đặt. */
  if (!settings.v || settings.v < 2) {
    if (Number(settings.charMin) === 45) settings.charMin = 25;
    if (Number(settings.charMax) === 130) settings.charMax = 70;
    if (Number(settings.gapMin) === 2.5) settings.gapMin = 1.5;
    if (Number(settings.gapMax) === 6) settings.gapMax = 4;
    settings.v = 2;
    normalizeSettings();
    saveSettings();
  }
  if (settings.v < 3) {
    if (Number(settings.charMin) === 25) settings.charMin = 15;
    if (Number(settings.charMax) === 70) settings.charMax = 45;
    if (Number(settings.gapMin) === 1.5) settings.gapMin = 1;
    if (Number(settings.gapMax) === 4) settings.gapMax = 2.5;
    settings.v = 3;
    normalizeSettings();
    saveSettings();
  }

  /* =========================================================================
   * 3. LOG + TOAST
   * ====================================================================== */
  const LOG_MAX = 400;
  const logs = [];

  function log(msg, kind) {
    const line = '[' + clock() + '] ' + msg;
    logs.push({ line: line, kind: kind || 'info' });
    let cut = 0;
    if (logs.length > LOG_MAX) cut = logs.splice(0, logs.length - LOG_MAX).length;
    if (kind === 'err') console.warn('[DAC]', msg);
    else console.log('[DAC]', msg);
    renderLog(cut > 0);
  }

  /* Ghi log theo kiểu NỐI THÊM: trước đây mỗi dòng log là một lần ghi lại toàn
   * bộ 400 dòng (rất tốn, và nằm ngay sát thời điểm gửi tin). */
  let logRendered = 0;

  function renderLog(full) {
    if (!ui.logBox) return;
    if (full || logs.length < logRendered) {
      ui.logBox.textContent = '';
      logRendered = 0;
    }
    if (logRendered >= logs.length) return;
    const frag = document.createDocumentFragment();
    for (let i = logRendered; i < logs.length; i++) frag.appendChild(document.createTextNode(logs[i].line + '\n'));
    logRendered = logs.length;
    ui.logBox.appendChild(frag);
    if (settings.tab === 'log') ui.logBox.scrollTop = ui.logBox.scrollHeight;
  }

  /* =========================================================================
   * 3b. MENTION / PING THEO ID — chèn NGUYÊN KHỐI, không gõ từng ký tự
   * -------------------------------------------------------------------------
   * Gõ từng ký tự "<@123>" sẽ làm Discord bật popup gợi ý mention ở ký tự '@'
   * và rất dễ chèn sai. Vì vậy token mention được chèn trong MỘT event duy nhất
   * (như paste), Discord tự chuyển thành chip mention thật.
   * Hỗ trợ cú pháp thân thiện và token thô:
   *   {ping:ID}     -> <@ID>     ping người dùng
   *   {pingnick:ID} -> <@!ID>    ping kèm nickname
   *   {role:ID}     -> <@&ID>    ping vai trò
   *   {channel:ID}  -> <#ID>     link kênh
   *   <@ID> <@!ID> <@&ID> <#ID>  dán thẳng cũng nhận
   * ====================================================================== */
  const MENTION_RE = /<@[!&]?\d+>|<#\d+>/g;

  function expandMentions(str) {
    return String(str)
      .replace(/\{pingnick:(\d+)\}/gi, '<@!$1>')
      .replace(/\{ping:(\d+)\}/gi, '<@$1>')
      .replace(/\{role:(\d+)\}/gi, '<@&$1>')
      .replace(/\{channel:(\d+)\}/gi, '<#$1>');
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

  function escapeRe(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /** Chuỗi tích lũy -> regex, mỗi mention là một wildcard: Discord thay token
   *  thô "<@123>" bằng chip hiển thị "@Tên" nên DOM không còn khớp token nữa. */
  function accToRegex(acc) {
    let re = '^';
    for (const seg of splitMentions(acc)) re += seg.mention ? '[\\s\\S]*?' : escapeRe(seg.value);
    return new RegExp(re + '$');
  }

  let accReCache = { acc: null, re: null };

  function domMatchesAcc(dom, acc) {
    const d = normalizeText(dom);
    const e = normalizeText(acc);
    if (d === e) return true;
    if (e.startsWith(d) && /^[ \t]*$/.test(e.slice(d.length))) return true;
    if (hasMention(e)) {
      if (accReCache.acc !== e) accReCache = { acc: e, re: accToRegex(e) };
      return accReCache.re.test(d);
    }
    return false;
  }

  function toast(msg, kind) {
    if (!ui.shadow) return;
    const t = document.createElement('div');
    t.className = 'dac-toast ' + (kind || 'info');
    t.textContent = msg;
    ui.shadow.appendChild(t);
    setTimeout(() => t.classList.add('out'), 2600);
    setTimeout(() => t.remove(), 3200);
  }

  /* =========================================================================
   * 4. TIỆN ÍCH DOM / DISCORD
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
    'div[role="textbox"][contenteditable="true"]',
  ];

  function getEditor() {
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
      if (node.querySelector('button[aria-label*="send" i], button[aria-label*="gửi" i]')) return node;
    }
    return fallback || editor.parentElement || null;
  }

  /* Cache tên kênh: hàm này bị gọi để hiển thị trên panel, mà mỗi lần gọi lại
   * là một loạt querySelector + getBoundingClientRect (ép layout). */
  let chanCache = { name: '', at: 0 };

  function channelName() {
    const now = performance.now();
    if (chanCache.at && now - chanCache.at < 4000) return chanCache.name;
    const sels = [
      '[class*="chatContent"] h1',
      '[class*="title"] h1',
      '[class*="upperContainer"] h1',
      'h1[class*="title"]',
      'h1',
    ];
    let name = '';
    for (const s of sels) {
      const el = document.querySelector(s);
      if (el && isVisible(el) && (el.textContent || '').trim()) {
        name = (el.textContent || '').trim();
        break;
      }
    }
    chanCache = { name: name, at: now };
    return name;
  }

  function channelKey(editor) {
    if (editor) {
      const label = editor.getAttribute('aria-label');
      if (label) return label;
    }
    return channelName() || 'unknown';
  }

  function countMessages() {
    const box = document.querySelector('ol[data-list-id="chat-messages"], [data-list-id="chat-messages"]');
    if (box) return box.children.length;
    return document.querySelectorAll('[id^="chat-messages-"]').length;
  }

  /* ---- đọc nội dung ô soạn thảo (KHÔNG tính placeholder / zero-width) ----- */
  function readComposerText(editor) {
    if (!editor) return '';
    let out = '';
    try {
      const clone = editor.cloneNode(true);
      clone.querySelectorAll('[data-slate-placeholder], [data-slate-mark-placeholder], [data-slate-zero-width]').forEach((n) => n.remove());
      clone.querySelectorAll('br').forEach((n) => n.replaceWith('\n'));
      out = clone.textContent || '';
    } catch (e) {
      out = editor.textContent || '';
    }
    return out.replace(ZW, '');
  }

  function normalizeText(s) {
    return String(s == null ? '' : s).replace(ZW, '');
  }

  function textMatches(dom, expected) {
    const d = normalizeText(dom);
    const e = normalizeText(expected);
    if (d === e) return true;
    // chỉ tha thứ phần ĐUÔI là space/tab (một số bản Discord cắt space cuối);
    // thiếu dấu xuống dòng thì KHÔNG tha, phải sửa.
    if (e.startsWith(d) && /^[ \t]*$/.test(e.slice(d.length))) return true;
    if (hasMention(e)) return domMatchesAcc(d, e);
    return false;
  }

  function getPlaceholderEl(editor) {
    return editor ? editor.querySelector('[data-slate-placeholder], [data-slate-mark-placeholder]') : null;
  }

  function isPlaceholderVisible(editor) {
    const p = getPlaceholderEl(editor);
    if (!p) return false;
    const cs = getComputedStyle(p);
    return cs.display !== 'none' && cs.visibility !== 'hidden' && Number(cs.opacity || 1) > 0.01;
  }

  /* ---- nút Send: cache ngắn để không phải quét DOM + getBoundingClientRect
   * (mỗi getBoundingClientRect là một lần ép layout lại — rất đắt trong DOM
   * nặng của Discord) cho mọi lần gọi trong cùng một tin. ------------------ */
  const sendBtnCache = { editor: null, el: null, at: 0 };

  function getSendButton(editor) {
    const now = performance.now();
    if (sendBtnCache.editor === editor && sendBtnCache.el && now - sendBtnCache.at < 500) return sendBtnCache.el;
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

    let hit = btns.find((b) => /^(send message|send|gửi tin nhắn|gui tin nhan|傳送訊息|メッセージを送信)$/i.test(labelOf(b)));
    if (hit) return hit;

    hit = btns.find((b) => /send|gửi/i.test(labelOf(b)));
    if (hit) return hit;

    hit = btns.find((b) => /sendbutton|send_|_send/i.test(String(b.className || '')));
    if (hit) return hit;

    const withSvg = btns.filter((b) => b.querySelector('svg'));
    let pool = withSvg.length ? withSvg : btns;
    // chỉ lấy các nút nằm cùng "hàng" với ô soạn thảo (nút Send là nút phải nhất)
    const er = editor.getBoundingClientRect();
    const sameRow = pool.filter((b) => {
      const r = b.getBoundingClientRect();
      return r.top < er.bottom + 46 && r.bottom > er.top - 46;
    });
    if (sameRow.length) pool = sameRow;
    pool.sort((a, b) => b.getBoundingClientRect().right - a.getBoundingClientRect().right);
    return pool[0] || null;
  }

  /* deep=false (mặc định): CHỈ đọc thuộc tính. Tuyệt đối không gọi
   * getComputedStyle trong đường gửi: vừa chèn chữ xong, mọi lần đọc style đều
   * ép browser tính lại style/layout cho toàn bộ DOM khổng lồ của Discord — đây
   * chính là khoảng "khựng" giữa lúc gõ xong và lúc tin được gửi. */
  function isSendHardDisabled(btn, deep) {
    if (!btn) return true;
    if (btn.disabled) return true;
    if (btn.getAttribute('aria-disabled') === 'true') return true;
    if (!deep) return false;
    const cs = getComputedStyle(btn);
    if (cs.pointerEvents === 'none' || cs.display === 'none' || cs.visibility === 'hidden') return true;
    return false;
  }

  function isSendSoftDisabled(btn) {
    return !!btn && /disabled/i.test(String(btn.className || ''));
  }

  /* =========================================================================
   * 5. ENGINE — GÕ CHỮ VÀO SLATE
   * ====================================================================== */

  /* Gắn thêm thuộc tính "thật" cho event giả lập.
   * - isTrusted: vài bản Slate (>= 0.128, PR #6117) chặn event do script bắn
   *   (`if (!event.isTrusted) return`). Thuộc tính này là [Unforgeable] trong
   *   DOM spec nên hầu như KHÔNG ghi đè được — ta vẫn thử (rẻ, có try/catch),
   *   nếu thất bại thì ladder tự chuyển sang execCommand (xem resolvePlan).
   * - keyCode/which: KeyboardEventInit không nhận, phải defineProperty. */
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
    const init = {
      inputType: inputType,
      data: data == null ? null : String(data),
      bubbles: true,
      cancelable: type === 'beforeinput',
      composed: true,
    };
    try {
      ev = new InputEvent(type, init);
    } catch (e) {
      ev = new Event(type, { bubbles: true, cancelable: type === 'beforeinput', composed: true });
    }
    const props = {
      inputType: inputType,
      data: data == null ? null : String(data),
      isComposing: false,
      getTargetRanges: function () {
        return [];
      },
    };
    if (trust) props.isTrusted = true;
    return harden(ev, props);
  }

  /** beforeinput: trả về false nếu Slate đã preventDefault (đã xử lý nội bộ). */
  function fireBeforeInput(editor, inputType, data, trust) {
    try {
      return editor.dispatchEvent(makeInputEvent('beforeinput', inputType, data, trust));
    } catch (e) {
      return true;
    }
  }

  /** input: BẮT BUỘC bắn để flush các op bị Slate defer (1 ký tự a-z/space). */
  function fireInput(editor, inputType, data, trust) {
    try {
      return editor.dispatchEvent(makeInputEvent('input', inputType, data, trust));
    } catch (e) {
      return true;
    }
  }

  function keyCodeOf(ch) {
    if (ch === ' ') return 32;
    const c = ch.toUpperCase().charCodeAt(0);
    return c;
  }

  function codeOf(ch) {
    if (ch === ' ') return 'Space';
    if (/[a-z]/i.test(ch)) return 'Key' + ch.toUpperCase();
    if (/[0-9]/.test(ch)) return 'Digit' + ch;
    return '';
  }

  function dispatchKey(target, type, ch) {
    try {
      const init = {
        key: ch,
        code: codeOf(ch),
        bubbles: true,
        cancelable: true,
        composed: true,
        shiftKey: ch !== ch.toLowerCase(),
        ctrlKey: false,
        altKey: false,
        metaKey: false,
        repeat: false,
        isComposing: false,
      };
      const ev = new KeyboardEvent(type, init);
      harden(ev, { isTrusted: true, keyCode: keyCodeOf(ch), which: keyCodeOf(ch), charCode: 0 });
      target.dispatchEvent(ev);
    } catch (e) {
      /* bỏ qua */
    }
  }

  function pressEnter(target) {
    const init = {
      key: 'Enter',
      code: 'Enter',
      bubbles: true,
      cancelable: true,
      composed: true,
      shiftKey: false,
      ctrlKey: false,
      altKey: false,
      metaKey: false,
      repeat: false,
      isComposing: false,
    };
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

  /** Node text cuối cùng nằm TRONG cấu trúc text của Slate
   *  ([data-slate-string] / [data-slate-zero-width]) — đây là chỗ mà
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
    // Slate chỉ nhận DOM selection khi IS_FOCUSED = true (activeElement === editor)
    return document.activeElement === editor;
  }

  /** Giống focusEditor nhưng cố gắng hơn: window.focus() rồi (nếu vẫn thất bại)
   *  mô phỏng một cú click vào vùng soạn thảo — một số bản Discord chỉ chịu
   *  nhận soạn thảo sau khi có pointer event thật. */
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
      const x = r.left + Math.max(8, r.width - 12); // lệch phải để caret về cuối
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

  /** Con trỏ hiện tại có nằm trong node text của Slate không? (điều kiện bắt buộc
   *  để ReactEditor.toSlateRange chuyển được DOM selection -> Slate selection) */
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

  /** Ảnh chụp trạng thái ô soạn thảo — dùng để log ra đúng thủ phạm.
   *  light = true: chỉ đọc thuộc tính + selection, KHÔNG gọi getComputedStyle /
   *  getBoundingClientRect (dùng cho đường găng trước khi gửi). */
  function composerState(editor, light) {
    if (!editor) return { editor: false };
    const st = {
      focus: document.activeElement === editor,
      docFocus: document.hasFocus(),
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

  /** Giữ con trỏ ở CUỐI ô soạn thảo (không đè chữ, không nhảy về đầu). */
  function placeCaretAtEnd(editor) {
    try {
      const sel = window.getSelection();
      if (!sel) return false;
      const range = document.createRange();
      // ưu tiên node text TRONG cấu trúc Slate để chắc chắn map được thành Slate range
      const leaf = slateCaretTarget(editor) || lastTextLeaf(editor);
      if (leaf && leaf.length >= 0) {
        const off = leaf.length;
        range.setStart(leaf, off);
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

  /* ---- 1 bước gõ: "cand" = {layer, trust, hard, label} ------------------- */
  function applyStep(editor, step, acc, cand, hard) {
    if (!step) return;
    if (window.__DAC_DEBUG || settings.debug) {
      console.log('[DBG] applyStep step=' + JSON.stringify(step) + ' acc=' + JSON.stringify(acc) + ' layer=' + cand.layer + ' hard=' + hard);
    }
    const useHard = hard != null ? hard : !!cand.hard;
    focusEditor(editor);

    if (cand.layer === 'dom') {
      /* LỚP DOM (đúng mô tả yêu cầu): ghi chuỗi tích lũy vào DOM rồi bắn
       * InputEvent insertText. Vẫn thử đường model trước, nếu model không
       * nhận thì mới ép DOM để ít nhất placeholder biến mất vẫn thấy chữ. */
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
      if (i > 0) insertBreak(editor, cand, useHard);
      if (parts[i]) insertTextOnce(editor, parts[i], cand, useHard);
    }
  }

  function insertTextOnce(editor, text, cand, hard) {
    const realism = settings.keyEvents && text.length === 1;
    if (realism) dispatchKey(editor, 'keydown', text);

    if (cand.layer === 'exec') {
      if (tryExec('insertText', text)) {
        if (realism) dispatchKey(editor, 'keyup', text);
        return true;
      }
    }

    /* hard = true dùng inputType 'insertReplacementText'.
     * Slate chỉ defer op khi inputType === 'insertText' && data là 1 ký tự
     * [a-z ] (chờ browser chèn native rồi flush ở React onInput). Với event
     * giả lập, browser KHÔNG chèn gì cả, nên đường đó phụ thuộc vào việc bắn
     * thêm event `input`. 'insertReplacementText' đi thẳng vào
     * Editor.insertText() đồng bộ nên chắc chắn 100%. */
    const type = hard ? 'insertReplacementText' : 'insertText';
    fireBeforeInput(editor, type, text, cand.trust);
    fireInput(editor, type, text, cand.trust);

    if (realism) dispatchKey(editor, 'keyup', text);
    return true;
  }

  function insertBreak(editor, cand, hard) {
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

    // (1) đường model: chọn hết rồi bắn beforeinput delete
    try {
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(editor);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      fireBeforeInput(editor, 'deleteContentBackward', null, settings.spoofTrust);
      fireInput(editor, 'deleteContentBackward', null, settings.spoofTrust);
    } catch (e) {
      /* bỏ qua */
    }
    if (!normalizeText(readComposerText(editor))) {
      placeCaretAtEnd(editor);
      return;
    }

    // (2) đường native: giữ nguyên range của riêng mình rồi xoá (không dùng
    //     execCommand('selectAll') để tránh quét chọn cả trang)
    try {
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        range.selectNodeContents(editor);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      tryExec('delete');
      if (normalizeText(readComposerText(editor))) tryExec('insertText', '');
    } catch (e) {
      /* bỏ qua */
    }
    if (!normalizeText(readComposerText(editor))) {
      placeCaretAtEnd(editor);
      return;
    }

    // (3) đường DOM (chỉ để nhìn thấy trống)
    if (normalizeText(readComposerText(editor))) {
      setEditorRawText(editor, '');
      fireInput(editor, 'deleteContentBackward', null, settings.spoofTrust);
      placeCaretAtEnd(editor);
    }
  }

  function sameText(dom, expected) {
    return normalizeText(dom) === normalizeText(expected);
  }

  /* ---- chờ DOM khớp chuỗi tích lũy --------------------------------------
   * Ưu tiên microtask trước (React 18 flush update của event `input` ngay trong
   * lượt dispatch, nên thường chỉ cần 1 microtask), sau đó mới tới setTimeout.
   * strict = true: đòi khớp CHÍNH XÁC (dùng cho chế độ "chờ DOM" trước mỗi ký
   * tự — nếu tha phần khoảng trắng cuối thì caret sẽ được đặt trước dấu cách
   * chưa vẽ kịp và ký tự sau bị chèn sai chỗ, ví dụ "Gõ tối" -> "Gõt ối"). */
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

  /* ---- hàng đợi engine --------------------------------------------------- */
  function allCandidates() {
    const mk = (layer, trust, hard, label) => ({ layer: layer, trust: trust, hard: hard, label: label });
    const slateTrust = mk('slate', true, false, 'Slate beforeinput + trust');
    const slateHard = mk('slate', true, true, 'Slate insertReplacementText + trust');
    const slatePlain = mk('slate', false, false, 'Slate beforeinput');
    const slatePlainHard = mk('slate', false, true, 'Slate insertReplacementText');
    const exec = mk('exec', settings.spoofTrust, false, 'execCommand insertText');
    const dom = mk('dom', settings.spoofTrust, false, 'DOM + InputEvent (dự phòng)');
    /* Thứ tự 'auto': đường Slate trước; nếu bản Discord chặn event do script
     * bắn (guard isTrusted) thì execCommand là đường duy nhất còn đi được vì nó
     * sinh event NATIVE thật, nên xếp ngay sau đó.
     * Lớp DOM chỉ vẽ chữ vào giao diện mà KHÔNG cập nhật model React nên
     * Discord sẽ không gửi được — mặc định không dùng (bật trong Cấu hình). */
    const list = settings.spoofTrust
      ? [slateTrust, exec, slateHard, slatePlain, slatePlainHard]
      : [slatePlain, exec, slatePlainHard];
    if (settings.allowDomFallback || settings.engine === 'dom') list.push(dom);
    return list;
  }

  function resolvePlan() {
    const all = allCandidates();
    const inPlan = (c) => all.filter((p) => p.layer === c.layer && !!p.trust === !!c.trust && !!p.hard === !!c.hard);
    const slateVariants = all.filter((p) => p.layer === 'slate');
    const exec = all.find((p) => p.layer === 'exec');
    const dom = all.find((p) => p.layer === 'dom');

    const want = settings.engine;
    let plan;
    if (want === 'slate') plan = slateVariants.slice();
    else if (want === 'exec') plan = [exec].concat(slateVariants.slice(0, 2), [dom]);
    else if (want === 'dom') plan = [dom];
    else plan = all.slice();

    // ưu tiên lớp đã dò được / đã thắng ở tin nhắn trước
    const pref = job.recovered || job.chosen;
    if (pref) {
      const hit = inPlan(pref);
      if (hit.length) plan = [hit[0]].concat(plan.filter((p) => p !== hit[0]));
      else if (job.recovered) plan = [job.recovered].concat(plan);
    }
    return plan;
  }

  function stepDelay(step) {
    const base = rnd(settings.charMin, settings.charMax);
    const factor = step.length > 1 ? 1 + (step.length - 1) * 0.45 : 1;
    return clamp(base * factor, settings.waitDom ? 0 : 4, 12000);
  }

  /** Vị trí (theo code point) bắt đầu của segment thứ n trong chuỗi đã tách. */
  function segStart(segs, n) {
    let at = 0;
    for (let i = 0; i < n; i++) at += Array.from(segs[i].value).length;
    return at;
  }

  /* ---- TypeWriter: gõ 1 tin nhắn ----------------------------------------
   * TỐC ĐỘ: vòng lặp gõ KHÔNG chờ DOM mỗi ký tự (chờ mỗi ký tự từng làm tốc độ
   * rớt xuống 300-1300 ms/ký tự vì React render trễ hơn nhịp gõ).
   *   - Bước ĐẦU TIÊN: chờ tối đa ~0.9s để biết lớp này có sống không.
   *   - Các bước sau: kiểm tra rẻ, không chờ; chỉ đếm số lần DOM lệch.
   *   - CUỐI TIN: chờ DOM đuổi kịp model rồi gõ bù ĐÚNG MỘT LẦN nếu thiếu.
   * Chế độ 'strict' (tuỳ chọn) mới kiểm tra + sửa từng ký tự như bản cũ.
   * ---------------------------------------------------------------------- */
  async function typeWithLayer(editor, text, cand) {
    const chars = Array.from(text);
    let acc = ''; // chuỗi tích lũy — "source of truth"
    let idx = 0;
    let firstProbe = true;
    let misses = 0;
    const strict = settings.verifyMode === 'strict';
    const segs = settings.mentionAtomic ? splitMentions(text) : [{ mention: false, value: text }];
    let si = 0;

    while (idx < chars.length) {
      if (job.stop) throw stopError();

      /* Bỏ qua các segment TEXT đã gõ xong để biết segment hiện tại. */
      while (segs[si] && !segs[si].mention && idx >= segStart(segs, si) + Array.from(segs[si].value).length) si++;

      /* MENTION/PING: chèn NGUYÊN KHỐI trong 1 event (không gõ từng ký tự) để
       * không kích hoạt popup gợi ý mention của Discord. */
      const seg = segs[si];
      if (seg && seg.mention && idx === segStart(segs, si)) {
        const token = seg.value;
        acc += token;
        applyStep(editor, token, acc, cand, false);
        idx += Array.from(token).length;
        si++;
        if (!(await waitForText(editor, acc, 600, true)) && settings.debug) {
          log('… chip mention chưa hiện ngay (bình thường nếu Discord đổi token thành @Tên).');
        }
        firstProbe = false;
        continue;
      }

      /* BƯỚC GÕ: duyệt theo MẢNG CODE POINT (Array.from) nên phải tiến con trỏ
       * theo số phần tử của mảng, KHÔNG dùng step.length (emoji là 1 phần tử
       * nhưng dài 2 code unit -> sẽ nhảy cách 1 ký tự phía sau). */
      let stepArr;
      if (settings.typeMode === 'instant') stepArr = chars.slice(idx);
      else if (settings.typeMode === 'burst') {
        const n = clamp(rndInt(settings.burstMin, settings.burstMax), 1, chars.length - idx);
        stepArr = chars.slice(idx, idx + n);
      } else stepArr = chars.slice(idx, idx + 1);

      const step = stepArr.join('');
      acc += step;
      applyStep(editor, step, acc, cand);
      idx += stepArr.length;

      if (firstProbe) {
        // lớp có thật sự cập nhật model React không?
        const ok = await waitForText(editor, acc, 900);
        if (!ok) return false;
        firstProbe = false;
      } else if (strict) {
        let ok = textMatches(readComposerText(editor), acc);
        if (!ok) ok = await waitForText(editor, acc, 300);
        if (!ok) {
          const dom = normalizeText(readComposerText(editor));
          if (acc.startsWith(dom)) {
            log('⚠ Gõ bù ' + Array.from(acc.slice(dom.length)).length + ' ký tự bằng insertReplacementText.', 'warn');
            applyStep(editor, acc.slice(dom.length), acc, cand, true);
            ok = await waitForText(editor, acc, 450);
          }
          if (!ok) return false;
        }
      } else if (settings.waitDom) {
        /* CHẾ ĐỘ TỐI ĐA: không delay cố định, chỉ chờ DOM vẽ kịp ký tự vừa gõ.
         * Bắt buộc phải chờ (và phải khớp CHÍNH XÁC) vì Slate luôn suy ra
         * selection từ DOM: nếu DOM còn trễ mà ta đặt caret cho ký tự sau thì
         * chữ sẽ chèn sai vị trí. */
        if (!(await waitForText(editor, acc, 300, true))) misses++;
      } else if (idx % 12 === 0) {
        // kiểm tra rẻ định kỳ: DOM phải còn là tiền tố của chuỗi tích lũy
        const dom = normalizeText(readComposerText(editor));
        if (!textMatches(dom, acc) && !acc.startsWith(dom)) misses++;
      }

      if (idx < chars.length) {
        const d = stepDelay(step);
        if (d > 0) await interruptibleSleep(d);
        else if (job.stop) throw stopError();
        if (settings.humanPause && Math.random() * 100 < settings.pauseChance) {
          const long = rnd(settings.pauseMin, settings.pauseMax) * 1000;
          log('… nghỉ ' + (long / 1000).toFixed(1) + 's (ngẫu nhiên)');
          await interruptibleSleep(long);
        }
      }
    }

    // XÁC MINH CUỐI TIN (React có thể trễ vài frame so với model)
    if (!(await waitForText(editor, acc, 1500))) {
      const dom = normalizeText(readComposerText(editor));
      if (acc.startsWith(dom)) {
        const missing = acc.slice(dom.length);
        log('⚠ Thiếu ' + Array.from(missing).length + ' ký tự ở cuối, gõ bù: "' + preview(missing) + '"', 'warn');
        applyStep(editor, missing, acc, cand, true);
        await waitForText(editor, acc, 900);
      }
      if (!textMatches(readComposerText(editor), acc)) return false;
    }
    if (misses) log('… ' + misses + ' lần DOM lệch nhịp trong lúc gõ (đã kiểm tra lại ở cuối tin).', 'warn');

    // gõ lỗi + sửa (tuỳ chọn) — không áp dụng cho lớp DOM vì model có thể lệch
    if (settings.typoChance > 0 && cand.layer !== 'dom' && Math.random() * 100 < settings.typoChance) {
      await simulateTypo(editor, acc, cand);
    }
    return textMatches(readComposerText(editor), acc);
  }

  async function simulateTypo(editor, acc, cand) {
    const letters = 'abcdefghijklmnopqrstuvwxyz';
    const wrong = pick(letters.split(''));
    log('🐞 Giả lập gõ sai rồi sửa: "' + wrong + '"', 'warn');
    applyStep(editor, wrong, acc + wrong, cand);
    await interruptibleSleep(rnd(140, 420));
    fireBeforeInput(editor, 'deleteContentBackward', null, cand.trust);
    fireInput(editor, 'deleteContentBackward', null, cand.trust);
    await sleep(40);
    if (!textMatches(readComposerText(editor), acc)) {
      log('⚠ Không xoá được ký tự gõ sai, bỏ qua bước này.', 'warn');
    }
  }

  /* ---- gửi tin nhắn ------------------------------------------------------ */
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

  /* ---- Giữ nhịp gửi theo TOKEN BUCKET (đúng cách Discord làm) ------------
   * Cửa sổ trượt 5 tin/5 giây là quá chặt: sau cú bùng 5 tin, tin thứ 6 phải
   * chờ tới ~4-5 giây. Discord thực tế cho BÙNG N tin rồi nạp lại dần, nên ở
   * đây: bùng `paceLimit` tin, sau đó nạp lại 1 lượt mỗi `paceRefillMs`.
   * Bị Discord chặn thật thì tự siết (refill lâu hơn), gửi trôi chảy thì tự nới
   * dần về giá trị người dùng đặt. ----------------------------------------- */
  const pace = { tokens: 0, last: 0, refillMs: 1000, clean: 0, inited: false };

  function paceInit() {
    pace.tokens = settings.paceLimit;
    pace.last = Date.now();
    pace.refillMs = settings.paceRefillMs;
    pace.clean = 0;
    pace.inited = true;
  }

  function paceReset() {
    paceInit();
  }

  async function paceSend() {
    if (!settings.paceGuard) return;
    if (!pace.inited) paceInit();
    for (;;) {
      const now = Date.now();
      const gained = (now - pace.last) / pace.refillMs;
      if (gained > 0) {
        pace.tokens = Math.min(settings.paceLimit, pace.tokens + gained);
        pace.last = now;
      }
      if (pace.tokens >= 1) {
        pace.tokens -= 1;
        return;
      }
      const wait = Math.ceil((1 - pace.tokens) * pace.refillMs) + 15;
      log('⏳ Giữ nhịp Discord: chờ ' + (wait / 1000).toFixed(1) + 's (đã dùng hết ' + settings.paceLimit + ' lượt, nạp lại 1 lượt mỗi ' + (pace.refillMs / 1000).toFixed(1) + 's)…');
      await interruptibleSleep(wait);
      if (job.stop) return;
    }
  }

  function markSent() {
    pace.clean++;
    // gửi trôi chảy liên tục => nới dần về đúng cấu hình người dùng
    if (pace.refillMs > settings.paceRefillMs && pace.clean >= 12) {
      pace.clean = 0;
      pace.refillMs = Math.max(settings.paceRefillMs, Math.round(pace.refillMs * 0.85));
    }
  }

  /** Bị Discord chặn thật => siết nhịp lại (tối đa 4s/lượt). */
  function paceTighten() {
    pace.clean = 0;
    if (pace.refillMs >= 4000) return;
    pace.refillMs = Math.min(4000, Math.round(pace.refillMs * 1.5));
    log('🔧 Đã tự siết nhịp: nạp lại 1 lượt mỗi ' + (pace.refillMs / 1000).toFixed(1) + 's để không bị Discord chặn nữa.', 'warn');
  }

  /** Discord giới hạn ~5 tin/5 giây cho mỗi kênh. Khi gửi quá nhanh, Discord
   *  chặn tin và hiện cảnh báo/đếm ngược quanh ô soạn thảo. Hàm này đọc xem
   *  phải chờ bao nhiêu giây (0 = không phát hiện được). */
  function detectRateLimit() {
    const ed = getEditor();
    const root = (ed && composerRoot(ed)) || null;
    const parts = [];
    try {
      if (root) parts.push(root.textContent || '');
      document
        .querySelectorAll('[class*="cooldown" i], [class*="slowmode" i], [class*="slowMode" i], [class*="slow-mode" i], [class*="rateLimit" i], [class*="rate-limit" i], [class*="rateLimited" i]')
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
      if (!btn) return false;
      if (isSendHardDisabled(btn)) return false;
      realClick(btn);
      return true;
    };
    const enterSend = () => {
      if (!focusEditor(editor)) log('⚠ Không focus được ô soạn thảo trước khi Enter.', 'warn');
      placeCaretAtEnd(editor);
      return pressEnter(editor);
    };

    const mode = settings.sendMode;
    let order;
    if (mode === 'click') order = [['click', clickSend], ['enter', enterSend]];
    else if (mode === 'enter') order = [['enter', enterSend], ['click', clickSend]];
    else order = [['click', clickSend], ['enter', enterSend]];

    for (const pair of order) {
      const name = pair[0];
      const fn = pair[1];
      let used = false;
      try {
        used = fn();
      } catch (e) {
        log('⚠ Lỗi khi gửi bằng ' + name + ': ' + e.message, 'warn');
      }
      if (!used) {
        if (name === 'click' && btn && isSendHardDisabled(btn)) {
          log('· Nút Send đang tắt dù ô soạn thảo có chữ — thường do slowmode hoặc không có quyền gửi trong kênh này.', 'warn');
        } else log('· Không dùng được cách gửi "' + name + '".', 'warn');
        continue;
      }
      if (await waitForComposerEmpty(editor, 2600)) return name;
      log('⚠ Gửi bằng "' + name + '" nhưng ô soạn thảo chưa trống — thử cách khác…', 'warn');
    }
    throw new Error('Không gửi được (nút Send tắt hoặc Discord chặn ô soạn thảo).');
  }

  /* ---- gửi 1 tin nhắn hoàn chỉnh ---------------------------------------- */
  async function sendOne(text) {
    const editor = getEditor();
    if (!editor) throw new Error('Không tìm thấy ô soạn tin nhắn (đã đổi kênh?).');

    if (settings.stopOnChannelChange && job.channelKey && channelKey(editor) !== job.channelKey) {
      throw stopError('Kênh đã thay đổi — tự dừng cho an toàn.');
    }

    if (normalizeText(readComposerText(editor))) {
      log('… Ô soạn thảo có sẵn nội dung, đang xoá.', 'warn');
      clearComposer(editor);
      await sleep(140);
    }

    /* --- KIỂM TRA TRƯỚC KHI GÕ (để không "gõ ra chữ mà không gửi được") --- */
    job.chanName = channelName() || job.chanName;
    let st = composerState(editor, true);
    if (!st.editable) {
      throw new Error('Ô soạn thảo Discord đang ở chế độ chỉ-đọc: kênh bật slowmode hoặc bạn không có quyền gửi tin ở đây.');
    }
    if (!ensureComposerFocus(editor)) {
      log('🔧 Trạng thái: ' + JSON.stringify(composerState(editor)), 'warn');
      throw new Error('Không đưa được focus vào ô soạn thảo. Hãy click vào ô soạn thảo Discord một lần rồi chạy lại (Slate bỏ qua event khi ô soạn thảo không được focus).');
    }
    placeCaretAtEnd(editor);
    if (!caretInsideSlate(editor)) {
      // thử đặt lại lần nữa rồi mới cảnh báo kèm cấu trúc DOM để chẩn đoán
      placeCaretAtEnd(editor);
      if (!caretInsideSlate(editor)) {
        st = composerState(editor);
        if (st.text) {
          log('⚠ Con trỏ không nằm trong node text của Slate nên thao tác gõ sẽ bị bỏ qua. Cấu trúc editor: ' + editor.innerHTML.slice(0, 200).replace(/\s+/g, ' '), 'warn');
          throw new Error('Không đặt được con trỏ vào vùng soạn thảo của Discord (DOM lạ). Xem log để biết cấu trúc.');
        }
      }
    }
    if (settings.debug) log('🔧 Trạng thái: ' + JSON.stringify(composerState(editor)));
    await sleep(0); // nhường 1 macrotask cho browser chốt focus/selection (rẻ hơn requestAnimationFrame ~16ms)

    const plan = resolvePlan();
    let done = null;
    let lastErr = null;
    job.typeStartedAt = performance.now();

    for (let i = 0; i < plan.length; i++) {
      const cand = plan[i];
      if (job.stop) throw stopError();
      try {
        const ok = await typeWithLayer(editor, text, cand);
        if (!ok) throw new Error('nội dung không khớp sau khi gõ');
        if (cand.layer === 'dom') {
          const btn = getSendButton(editor);
          if (btn && isSendHardDisabled(btn)) {
            log('⚠ Lớp DOM chỉ cập nhật giao diện, model React chưa có chữ → Discord có thể không gửi.', 'warn');
          }
        }
        done = cand;
        break;
      } catch (e) {
        if (e && e.stopped) throw e;
        lastErr = e;
        if (i === 0) log('🔧 Trạng thái khi lớp đầu thất bại: ' + JSON.stringify(composerState(editor)), 'warn');
        log('✖ Lớp "' + cand.label + '" thất bại: ' + (e && e.message ? e.message : e), 'warn');
        clearComposer(editor);
        await sleep(160);
        focusEditor(editor);
        placeCaretAtEnd(editor);
      }
    }

    if (!done) {
      const fs2 = composerState(editor);
      const why = !fs2.focus
        ? 'không giữ được focus ở ô soạn thảo'
        : !fs2.caretInSlate
          ? 'con trỏ không nằm trong node text của Slate'
          : !fs2.editable
            ? 'ô soạn thảo đang bị khoá (slowmode/quyền gửi)'
            : 'bản Discord này chặn event gõ do script bắn (guard isTrusted) và execCommand không khả dụng';
      throw new Error('Không gõ được nội dung vào Discord: ' + why + (lastErr && lastErr.message ? ' [' + lastErr.message + ']' : ''));
    }

    // chỉ ghi nhớ lớp đã thắng nếu đó là lớp thật sự cập nhật model React;
    // lớp DOM chỉ sửa giao diện nên mỗi tin vẫn phải thử lại từ đầu.
    job.chosen = done.layer === 'dom' ? null : done;
    job.engineLabel = done.label;

    // ĐO TỪ ĐÂY: toàn bộ khoảng "gõ xong -> tin được gửi" mà người dùng cảm nhận
    const tAfterType = performance.now();
    if (job.typeStartedAt) {
      job.typeMs = performance.now() - job.typeStartedAt;
      job.typeChars = Array.from(text).length;
      job.typeStartedAt = 0;
      // refreshUI ở đây rất rẻ (không dựng lại danh sách, không truy vấn DOM)
      refreshUI();
    }

    if (!textMatches(readComposerText(editor), text)) {
      throw new Error('Nội dung trong ô soạn thảo không khớp tin nhắn.');
    }

    // nút Send tắt + đang ở lớp DOM => chắc chắn không gửi được, báo ngay
    if (done.layer === 'dom') {
      const b = getSendButton(editor);
      if (b && isSendHardDisabled(b)) {
        clearComposer(editor);
        throw new Error('Bản Discord này chặn event gõ do script bắn và execCommand không dùng được (model React rỗng).');
      }
    }

    // GIỮ NHỊP: gõ xong là gửi ngay, chỉ chờ khi Discord sắp chặn vì quá nhanh
    await paceSend();
    if (job.stop) throw stopError();
    if (!settings.instantSend) await interruptibleSleep(rnd(10, 40)); // nhịp thở (tắt được)
    let used = null;
    let attempt = 0;
    for (;;) {
      try {
        used = await sendComposer(editor);
        break;
      } catch (e) {
        // ô soạn thảo đã trống => tin đã đi được, không phải lỗi
        if (!normalizeText(readComposerText(editor))) {
          used = 'sent';
          break;
        }
        if (!settings.rateLimitGuard || attempt >= 3 || job.stop) throw e;
        const rl = detectRateLimit();
        if (rl > 0) paceTighten();
        const wait = rl > 0 ? rl + rnd(0.3, 1) : 1.2 * Math.pow(2, attempt);
        log(
          '⏳ ' + (rl > 0 ? 'Discord giới hạn tốc độ' : 'Gửi chưa được') + ' — chờ ' + wait.toFixed(1) + 's rồi gửi lại (lần ' + (attempt + 2) + ')…',
          'warn'
        );
        await interruptibleSleep(wait * 1000);
        attempt++;
        focusEditor(editor);
        placeCaretAtEnd(editor);
      }
    }
    job.sendMs = performance.now() - tAfterType;
    markSent();
    log('➤ Đã gửi bằng: ' + (used === 'click' ? 'click nút Send' : used === 'enter' ? 'phím Enter' : 'gửi lại sau khi chờ rate-limit'));
    refreshUI();

    if (settings.typoChance > 0) await sleep(60);
    return true;
  }

  /* =========================================================================
   * 6. RUNNER
   * ====================================================================== */
  const job = {
    active: false,
    stop: false,
    paused: false,
    sent: 0,
    failed: 0,
    cycle: 0,
    startedAt: 0,
    channelKey: '',
    chosen: null,
    recovered: null,
    engineLabel: '',
    typeMs: 0,
    typeChars: 0,
    typeStartedAt: 0,
    sendMs: 0,
  };

  async function interruptibleSleep(ms) {
    const end = Date.now() + ms;
    while (Date.now() < end) {
      if (job.stop) return;
      await sleep(Math.min(140, end - Date.now()));
      while (job.paused && !job.stop) await sleep(120);
    }
  }

  function expandTemplate(str) {
    let out = String(str);
    if (!settings.expandVars) return out;
    out = out.replace(/\{([^{}|]*\|[^{}]*)\}/g, (m, group) => pick(group.split('|')).trim());
    out = out.replace(/\{(\d+)\s*-\s*(\d+)\}/g, (m, a, b) => String(rndInt(parseInt(a, 10), parseInt(b, 10))));
    out = out.replace(/\{time\}/gi, () => new Date().toLocaleTimeString('vi-VN'));
    out = out.replace(/\{date\}/gi, () => new Date().toLocaleDateString('vi-VN'));
    return out;
  }

  function buildQueue() {
    let list = settings.messages
      .map((m) => expandMentions(expandTemplate(m)))
      .filter((s) => String(s).trim().length > 0);
    if (settings.shuffle) list = shuffle(list);
    return list;
  }

  function pauseRun(force) {
    if (!job.active) return;
    if (typeof force === 'boolean') job.paused = force;
    else job.paused = !job.paused;
    log(job.paused ? '⏸ Tạm dừng.' : '▶ Tiếp tục.', 'warn');
    refreshUI();
  }

  function stopRun(reason) {
    if (!job.active) return;
    job.stop = true;
    job.paused = false;
    log('⏹ Yêu cầu dừng' + (reason ? ': ' + reason : '') + '.', 'warn');
    refreshUI();
  }

  async function startRun() {
    if (job.active) return;
    if (!settings.messages.length) {
      log('✖ Danh sách tin nhắn đang trống.', 'err');
      toast('Danh sách tin nhắn trống', 'err');
      return;
    }
    const editor0 = getEditor();
    if (!editor0) {
      log('✖ Không tìm thấy ô soạn tin nhắn. Hãy mở một kênh văn bản trước.', 'err');
      toast('Chưa mở kênh văn bản', 'err');
      return;
    }

    job.active = true;
    job.stop = false;
    job.paused = false;
    job.sent = 0;
    job.failed = 0;
    job.cycle = 0;
    job.startedAt = Date.now();
    job.channelKey = channelKey(editor0);
    job.chosen = null;
    job.recovered = null;
    job.engineLabel = '';
    paceReset();
    refreshUI();

    log('▶ BẮT ĐẦU · ' + settings.messages.length + ' tin nhắn · engine: ' + settings.engine + ' · kênh: ' + job.channelKey, 'ok');

    try {
      do {
        job.cycle++;
        const queue = buildQueue();
        if (!queue.length) throw stopError('Danh sách rỗng sau khi lọc.');
        log('— Vòng ' + job.cycle + ' (' + queue.length + ' tin nhắn) —');

        for (let i = 0; i < queue.length; i++) {
          while (job.paused && !job.stop) await sleep(150);
          if (job.stop) throw stopError();

          if (settings.maxMessages > 0 && job.sent >= settings.maxMessages) {
            throw stopError('Đã đạt giới hạn ' + settings.maxMessages + ' tin nhắn.');
          }

          const text = queue[i];
          log('✎ [' + (i + 1) + '/' + queue.length + '] ' + preview(text));
          try {
            await sendOne(text);
            job.sent++;
            log(
              '✔ Đã gửi (' + job.sent + ' tổng cộng) · ⏱ gõ ' + Math.round(job.typeMs) + 'ms + gửi ' + Math.round(job.sendMs) + 'ms' +
                (job.typeChars ? ' = ' + (job.typeMs / job.typeChars).toFixed(1) + ' ms/ký tự' : ''),
              'ok'
            );
          } catch (e) {
            if (e && e.stopped) throw e;
            job.failed++;
            log('✖ Lỗi: ' + (e && e.message ? e.message : e), 'err');

            /* Tin ĐẦU TIÊN lỗi => tự dò lớp gõ hoạt động rồi gửi lại ngay,
             * để người dùng không phải tự mò engine. */
            if (settings.autoDiagnose && job.failed === 1 && job.sent === 0 && !job.stop) {
              const winner = await autoProbe();
              if (winner && !job.stop) {
                try {
                  await sendOne(text);
                  job.sent++;
                  job.failed--;
                  log('✔ Đã gửi sau khi tự chẩn đoán (' + job.sent + ' tổng cộng)', 'ok');
                } catch (e2) {
                  log('✖ Thử lại vẫn lỗi: ' + (e2 && e2.message ? e2.message : e2), 'err');
                }
              }
            }
          }
          refreshUI();

          if (job.stop) throw stopError();
          if (settings.maxMessages > 0 && job.sent >= settings.maxMessages) {
            throw stopError('Đã đạt giới hạn ' + settings.maxMessages + ' tin nhắn.');
          }
          if (i < queue.length - 1 || settings.loop) {
            const gap = rnd(settings.gapMin, settings.gapMax) * 1000;
            if (gap >= 5) {
              // nghỉ = 0 => gõ tin tiếp theo NGAY LẬP TỨC
              log('… nghỉ ' + (gap / 1000).toFixed(1) + 's trước tin tiếp theo');
              await interruptibleSleep(gap);
            }
          }
        }
        if (!settings.loop) break;
      } while (!job.stop);
    } catch (e) {
      if (e && e.stopped) log('⏹ Dừng: ' + e.message, 'warn');
      else log('✖ Lỗi không mong đợi: ' + (e && e.message ? e.message : e), 'err');
    } finally {
      const mins = ((Date.now() - job.startedAt) / 60000).toFixed(1);
      job.active = false;
      job.stop = false;
      job.paused = false;
      refreshUI();
      log('■ KẾT THÚC · gửi ' + job.sent + ' · lỗi ' + job.failed + ' · ' + mins + ' phút', 'ok');
      toast('Xong: ' + job.sent + ' tin nhắn, ' + job.failed + ' lỗi', job.failed ? 'warn' : 'ok');
    }
  }

  /* =========================================================================
   * 7. CHẨN ĐOÁN
   * ====================================================================== */
  /** Thử lần lượt từng lớp gõ để tìm lớp hoạt động trên bản Discord hiện tại.
   *  Được gọi tự động khi tin đầu tiên của lượt chạy bị lỗi. */
  async function autoProbe() {
    log('🔎 Tự chẩn đoán sau lỗi đầu tiên — thử từng lớp gõ…', 'warn');
    const editor = getEditor();
    if (!editor) {
      log('✖ Không tìm thấy ô soạn tin nhắn.', 'err');
      return null;
    }
    const plan = allCandidates();
    let winner = null;
    for (const cand of plan) {
      if (job.stop) break;
      try {
        clearComposer(editor);
        await sleep(120);
        focusEditor(editor);
        placeCaretAtEnd(editor);
        const ok = await typeWithLayer(editor, 'DAC test', cand);
        log((ok ? '✔' : '✖') + ' lớp "' + cand.label + '": ' + (ok ? 'hoạt động' : 'không vào model'), ok ? 'ok' : 'warn');
        if (ok && !winner) winner = cand;
      } catch (e) {
        log('✖ lớp "' + cand.label + '" lỗi: ' + (e && e.message ? e.message : e), 'err');
      }
    }
    clearComposer(editor);
    await sleep(150);
    if (winner) {
      // lớp dò được có thể nằm ngoài cấu hình engine người dùng đã chọn ->
      // vẫn dùng, và ghi rõ trong log.
      job.recovered = winner.layer === 'dom' ? null : winner;
      job.chosen = job.recovered;
      if (settings.engine !== 'auto') {
        log('ℹ Cấu hình engine đang đặt "' + settings.engine + '" nhưng lớp hoạt động lại là "' + winner.label + '" — đã tự dùng lớp hoạt động cho lượt chạy này.', 'warn');
      }
      log('🔎 Lớp hoạt động: "' + winner.label + '".', 'ok');
    } else {
      log('⚠ Không lớp nào gõ được vào model React. Hãy chạy "🩺 Kiểm tra" và gửi nội dung tab Log để được hỗ trợ.', 'err');
    }
    return winner;
  }

  async function diagnose(withProbe) {
    log('=== KIỂM TRA HỆ THỐNG ===');
    const editor = getEditor();
    log(editor ? '✔ Tìm thấy ô soạn tin nhắn' : '✖ Không tìm thấy ô soạn tin nhắn');
    if (!editor) {
      log('  → Hãy mở một kênh văn bản (text channel) rồi thử lại.');
      log('=========================');
      return;
    }
    const before = normalizeText(readComposerText(editor));
    log('  aria-label       : ' + (editor.getAttribute('aria-label') || '—'));
    log('  kênh             : ' + (channelName() || '—'));
    log('  placeholder hiện : ' + (isPlaceholderVisible(editor) ? 'có' : 'không'));
    log('  nội dung hiện tại: "' + preview(before) + '"');
    log('  activeElement    : ' + (document.activeElement === editor ? 'chính là editor ✔' : String(document.activeElement && document.activeElement.tagName)));

    const btn = getSendButton(editor);
    if (btn) {
      log('✔ Nút Send: ' + (btn.getAttribute('aria-label') || String(btn.className).slice(0, 40) || '(không nhãn)'));
      log('  hard-disabled: ' + isSendHardDisabled(btn) + ' · soft(class): ' + isSendSoftDisabled(btn));
    } else {
      log('✖ Không tìm thấy nút Send (sẽ dùng phím Enter).', 'warn');
    }
    log('  số message trong kênh: ' + countMessages());

    if (withProbe) {
      log('--- Thử gõ thật chuỗi "DAC test" bằng từng lớp ---');
      if (before) {
        log('… xoá nội dung đang có để thử.');
        clearComposer(editor);
        await sleep(160);
      }
      for (const cand of [
        { layer: 'slate', trust: true, label: 'Slate beforeinput + trust' },
        { layer: 'slate', trust: true, hard: true, label: 'Slate insertReplacementText + trust' },
        { layer: 'slate', trust: false, label: 'Slate beforeinput (không trust)' },
        { layer: 'slate', trust: false, hard: true, label: 'Slate insertReplacementText' },
        { layer: 'exec', trust: false, label: 'execCommand insertText' },
        { layer: 'dom', trust: false, label: 'DOM + InputEvent' },
      ]) {
        if (job.stop) break;
        try {
          clearComposer(editor);
          await sleep(120);
          focusEditor(editor);
          placeCaretAtEnd(editor);
          applyStep(editor, 'DAC', 'DAC', cand);
          applyStep(editor, ' test', 'DAC test', cand);
          const ok = await waitForText(editor, 'DAC test', 600);
          const b2 = getSendButton(editor);
          log(
            (ok ? '✔' : '✖') + ' ' + cand.label + ' · DOM khớp: ' + ok +
              ' · nút Send bật: ' + (b2 ? String(!isSendHardDisabled(b2)) : 'n/a') +
              ' · placeholder ẩn: ' + (isPlaceholderVisible(editor) ? 'không' : 'có')
          );
        } catch (e) {
          log('✖ ' + cand.label + ' lỗi: ' + e.message, 'err');
        }
      }
      clearComposer(editor);
      await sleep(120);
      log('… đã xoá chuỗi thử nghiệm.');
      log('Ghi chú: nếu cả 4 lớp đều ✖ mà nút Send vẫn tắt thì bản Discord này có guard isTrusted — khi chạy thật script sẽ tự dùng execCommand (sinh event native thật).', 'warn');
    }
    log('=========================');
  }

  /** Báo cáo gọn để người dùng copy gửi cho người hỗ trợ. */
  function buildReport() {
    const editor = getEditor();
    const st = composerState(editor);
    const head = [
      '=== BÁO CÁO Discord Auto Chat Pro v' + VERSION + ' ===',
      'Thời gian   : ' + new Date().toLocaleString('vi-VN'),
      'URL         : ' + location.href,
      'Kênh        : ' + (channelName() || '—'),
      'Editor      : ' + (editor ? (editor.getAttribute('aria-label') || '(không nhãn)') + ' | class=' + String(editor.className).slice(0, 50) : 'KHÔNG TÌM THẤY'),
      'Trạng thái  : ' + JSON.stringify(st),
      'DOM editor  : ' + (editor ? editor.innerHTML.slice(0, 220).replace(/\s+/g, ' ') : '—'),
      'Engine dùng : ' + (job.engineLabel || settings.engine) + (job.recovered ? ' (tự chuyển)' : ''),
      'Tốc độ      : ' + (job.typeChars ? (job.typeMs / job.typeChars).toFixed(1) + ' ms/ký tự' : '—'),
      'Đã gửi/Lỗi  : ' + job.sent + '/' + job.failed,
      'execCommand : ' + (typeof document.execCommand === 'function' ? 'có' : 'không'),
      'Cấu hình    : ' + JSON.stringify({
        engine: settings.engine,
        typeMode: settings.typeMode,
        verifyMode: settings.verifyMode,
        spoofTrust: settings.spoofTrust,
        allowDomFallback: settings.allowDomFallback,
        sendMode: settings.sendMode,
        charMin: settings.charMin,
        charMax: settings.charMax,
      }),
      'UA          : ' + navigator.userAgent,
      '',
      '--- LOG (' + logs.length + ' dòng) ---',
    ];
    return head.concat(logs.map((l) => l.line)).join('\n');
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      return false;
    }
  }

  /* =========================================================================
   * 8. GIAO DIỆN (Shadow DOM)
   * ====================================================================== */
  const ui = {
    host: null,
    shadow: null,
    panel: null,
    launcher: null,
    logBox: null,
  };

  const PING_LABEL = { ping: 'ping người dùng', pingnick: 'ping kèm nickname', role: 'ping vai trò', channel: 'link kênh' };

  const CSS = `
  :host { all: initial; }
  .dac-panel, .dac-panel * { box-sizing: border-box; }
  .dac-panel {
    position: fixed; z-index: 2147483000; width: 352px; max-width: calc(100vw - 24px);
    font-family: "gg sans", "Segoe UI", system-ui, -apple-system, sans-serif;
    font-size: 12.5px; color: #e6e8ee; line-height: 1.45;
    background: linear-gradient(180deg, #1b1d24 0%, #15171d 100%);
    border: 1px solid rgba(255,255,255,.09); border-radius: 14px;
    box-shadow: 0 18px 48px rgba(0,0,0,.62); overflow: hidden; pointer-events: auto;
    backdrop-filter: blur(6px);
  }
  .dac-head { display: flex; align-items: center; gap: 8px; padding: 9px 10px; cursor: grab;
    background: linear-gradient(90deg, #5865f2 0%, #7c5cf5 55%, #a353f0 100%); user-select: none; }
  .dac-head.dragging { cursor: grabbing; }
  .dac-logo { font-size: 15px; filter: drop-shadow(0 1px 2px rgba(0,0,0,.4)); }
  .dac-titles { display: flex; flex-direction: column; flex: 1; min-width: 0; }
  .dac-titles b { font-size: 12.5px; font-weight: 700; letter-spacing: .2px; }
  .dac-titles small { font-size: 10.5px; opacity: .85; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dac-dot { width: 9px; height: 9px; border-radius: 50%; background: #8b8f9a; box-shadow: 0 0 0 3px rgba(255,255,255,.12); flex: none; }
  .dac-dot.ok { background: #3ba55d; animation: dacPulse 1.4s infinite; }
  .dac-dot.warn { background: #faa61a; }
  .dac-dot.err { background: #ed4245; }
  @keyframes dacPulse { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
  .dac-ico { background: rgba(255,255,255,.14); color: #fff; border: 0; border-radius: 7px; width: 22px; height: 22px;
    font-size: 14px; line-height: 1; cursor: pointer; display: grid; place-items: center; }
  .dac-ico:hover { background: rgba(255,255,255,.28); }
  .dac-body { max-height: 66vh; overflow: auto; }
  .dac-panel.min .dac-body, .dac-panel.min .dac-foot { display: none; }
  .dac-tabs { display: flex; gap: 4px; padding: 8px 10px 0; position: sticky; top: 0; background: #1b1d24; z-index: 2; }
  .dac-tabs button { flex: 1; padding: 6px 4px; font-size: 11.5px; font-weight: 600; color: #b9bdc9; background: rgba(255,255,255,.05);
    border: 1px solid transparent; border-radius: 8px 8px 0 0; cursor: pointer; }
  .dac-tabs button.on { color: #fff; background: rgba(88,101,242,.24); border-color: rgba(88,101,242,.45); }
  .dac-tab { display: none; padding: 10px; }
  .dac-tab.on { display: block; }
  .dac-row { display: flex; align-items: center; justify-content: space-between; margin: 2px 0 6px; }
  .dac-lbl { font-weight: 700; font-size: 11.5px; color: #cfd4e0; text-transform: uppercase; letter-spacing: .4px; }
  .dac-badge { background: rgba(88,101,242,.3); border: 1px solid rgba(88,101,242,.5); color: #dfe2ff;
    border-radius: 20px; padding: 1px 9px; font-size: 11px; font-weight: 700; }
  textarea, input[type=number], input[type=text], select { width: 100%; background: #101216; color: #e6e8ee;
    border: 1px solid rgba(255,255,255,.12); border-radius: 8px; padding: 6px 8px; font: inherit; outline: none; }
  textarea { resize: vertical; min-height: 68px; font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 11.5px; }
  textarea:focus, input:focus, select:focus { border-color: #5865f2; box-shadow: 0 0 0 2px rgba(88,101,242,.25); }
  .dac-btns { display: flex; flex-wrap: wrap; gap: 5px; margin: 7px 0; }
  .dac-actions { display: flex; gap: 5px; margin: 7px 0; }
  .dac-actions button { flex: 1; }
  button.p, button.ok, button.warn, button.bad, .dac-btns button, .dac-actions button {
    background: rgba(255,255,255,.08); color: #e6e8ee; border: 1px solid rgba(255,255,255,.12);
    border-radius: 8px; padding: 6px 8px; font: inherit; font-weight: 600; cursor: pointer; transition: .12s; }
  .dac-btns button:hover, .dac-actions button:hover { background: rgba(255,255,255,.16); }
  button.p { background: rgba(88,101,242,.32); border-color: rgba(88,101,242,.55); }
  button.ok { background: rgba(59,165,93,.3); border-color: rgba(59,165,93,.6); }
  button.warn { background: rgba(250,166,26,.25); border-color: rgba(250,166,26,.55); }
  button.bad { background: rgba(237,66,69,.28); border-color: rgba(237,66,69,.6); }
  button:disabled { opacity: .42; cursor: not-allowed; }
  .dac-list { list-style: none; margin: 6px 0 0; padding: 0; max-height: 190px; overflow: auto; }
  .dac-list li { display: flex; align-items: center; gap: 6px; padding: 5px 7px; margin-bottom: 4px;
    background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.07); border-radius: 8px; }
  .dac-list li .txt { flex: 1; min-width: 0; cursor: text; word-break: break-word; font-size: 11.5px; }
  .dac-list li .txt:hover { color: #a5b0ff; }
  .dac-list li .del { flex: none; background: rgba(237,66,69,.2); border: 1px solid rgba(237,66,69,.45); color: #ffb4b5;
    border-radius: 6px; width: 20px; height: 20px; cursor: pointer; font-size: 12px; line-height: 1; }
  .dac-list .empty { opacity: .55; font-style: italic; border-style: dashed; }
  .dac-stats { margin-top: 7px; padding: 6px 8px; border-radius: 8px; background: rgba(255,255,255,.04);
    font-size: 11px; color: #b9bdc9; }
  fieldset { border: 1px solid rgba(255,255,255,.09); border-radius: 10px; padding: 8px 9px 9px; margin: 0 0 9px; }
  legend { font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: .5px; color: #9aa0b0; padding: 0 5px; }
  .dac-f { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 6px; }
  .dac-f > span { flex: 1; min-width: 0; color: #cfd4e0; }
  .dac-f input[type=number], .dac-f select { width: 118px; flex: none; }
  .dac-f input[type=checkbox] { width: 16px; height: 16px; accent-color: #5865f2; flex: none; }
  .dac-hint { font-size: 10.5px; color: #8b91a1; margin: 4px 0 0; }
  #dac-log { margin: 0; max-height: 300px; overflow: auto; background: #0c0e12; border: 1px solid rgba(255,255,255,.1);
    border-radius: 8px; padding: 7px; font-family: ui-monospace, Consolas, monospace; font-size: 10.5px; white-space: pre-wrap; word-break: break-word; }
  .dac-foot { padding: 6px 10px 8px; font-size: 10px; color: #838a99; border-top: 1px solid rgba(255,255,255,.07); }
  .dac-toast { position: fixed; z-index: 2147483001; right: 16px; bottom: 16px; max-width: 300px;
    background: #23262f; color: #e6e8ee; border: 1px solid rgba(255,255,255,.14); border-left: 4px solid #5865f2;
    border-radius: 9px; padding: 8px 11px; font-family: "gg sans", "Segoe UI", system-ui, sans-serif; font-size: 12px;
    box-shadow: 0 12px 30px rgba(0,0,0,.5); transition: opacity .4s, transform .4s; }
  .dac-toast.ok { border-left-color: #3ba55d } .dac-toast.warn { border-left-color: #faa61a } .dac-toast.err { border-left-color: #ed4245 }
  .dac-toast.out { opacity: 0; transform: translateY(8px); }
  .dac-launcher { position: fixed; z-index: 2147483000; left: 14px; bottom: 96px; width: 40px; height: 40px; border-radius: 50%;
    border: 1px solid rgba(255,255,255,.2); background: linear-gradient(140deg,#5865f2,#a353f0); color: #fff;
    font-size: 17px; cursor: pointer; box-shadow: 0 8px 22px rgba(0,0,0,.5); pointer-events: auto; }
  .dac-launcher:hover { transform: scale(1.06); }
  `;

  const MARKUP = `
  <div class="dac-panel" id="dac-panel">
    <header class="dac-head" id="dac-drag">
      <span class="dac-logo">✈</span>
      <div class="dac-titles"><b>Discord Auto Chat</b><small id="dac-sub">sẵn sàng</small></div>
      <span class="dac-dot" id="dac-dot"></span>
      <button class="dac-ico" id="dac-min" title="Thu nhỏ">–</button>
      <button class="dac-ico" id="dac-close" title="Ẩn panel (Alt+Shift+D)">×</button>
    </header>

    <div class="dac-body">
      <div class="dac-tabs">
        <button data-tab="msg" class="on">Tin nhắn</button>
        <button data-tab="cfg">Cấu hình</button>
        <button data-tab="log">Log</button>
      </div>

      <section class="dac-tab on" data-panel="msg">
        <div class="dac-row">
          <span class="dac-lbl">Danh sách tin nhắn</span>
          <span class="dac-badge" id="dac-count">0</span>
        </div>
        <textarea id="dac-input" rows="4" placeholder="Mỗi dòng là 1 tin nhắn. Ví dụ:&#10;Xin chào {bạn|mọi người}!&#10;Hôm nay được {1-10} điểm&#10;&#10;Muốn 1 tin nhắn NHIỀU DÒNG thì ngăn cách các tin bằng dòng ---"></textarea>
        <div class="dac-btns">
          <button id="dac-add" class="p">＋ Thêm</button>
          <button id="dac-clear">Xoá hết</button>
          <button id="dac-shuffle">🔀 Xáo trộn</button>
          <button id="dac-import">Nhập tệp</button>
          <button id="dac-export">Xuất tệp</button>
        </div>
        <ul class="dac-list" id="dac-list"></ul>
        <p class="dac-hint">Bấm vào một tin nhắn để sửa. Tin nhắn nhiều dòng: nhập rồi ngăn cách các tin bằng dòng <b>---</b>.</p>

        <div class="dac-row" style="margin-top:8px">
          <span class="dac-lbl">Ping theo ID (không gõ)</span>
        </div>
        <div class="dac-btns">
          <select id="dac-ping-type" style="flex:1 1 120px">
            <option value="ping">Người dùng &lt;@ID&gt;</option>
            <option value="pingnick">Kèm nickname &lt;@!ID&gt;</option>
            <option value="role">Vai trò &lt;@&amp;ID&gt;</option>
            <option value="channel">Kênh &lt;#ID&gt;</option>
          </select>
          <input id="dac-ping-id" type="text" inputmode="numeric" placeholder="Dán ID (chỉ số)" style="flex:1 1 130px">
          <button id="dac-ping-add" class="p">＋ Chèn ping</button>
        </div>
        <p class="dac-hint">Ping được chèn NGUYÊN KHỐI trong 1 lần (như paste) nên Discord không bật popup gợi ý và không gõ sai. Cú pháp trong tin nhắn: <b>{ping:ID}</b>, <b>{pingnick:ID}</b>, <b>{role:ID}</b>, <b>{channel:ID}</b> — hoặc dán thẳng <b>&lt;@ID&gt;</b>.</p>
        <div class="dac-actions">
          <button id="dac-start" class="ok">▶ Bắt đầu</button>
          <button id="dac-pause" class="warn" disabled>⏸ Tạm dừng</button>
          <button id="dac-stop" class="bad" disabled>⏹ Dừng</button>
        </div>
        <div class="dac-actions">
          <button id="dac-test-type">⌨ Test gõ</button>
          <button id="dac-test-send">📨 Test gửi 1 tin</button>
          <button id="dac-diag">🩺 Kiểm tra</button>
        </div>
        <div class="dac-stats" id="dac-stats">Đã gửi: 0 · Lỗi: 0 · Engine: —</div>
      </section>

      <section class="dac-tab" data-panel="cfg">
        <fieldset>
          <legend>Tốc độ gõ</legend>
          <label class="dac-f"><span>Preset nhanh</span>
            <select id="dac-preset">
              <option value="">— chọn nhanh —</option>
              <option value="continuous">🔥 Liên tục · gửi xong gõ tiếp ngay, nghỉ 0s</option>
              <option value="hyper">⚡⚡ Siêu tốc · cả tin trong 1 event, nghỉ 0.2–0.5s</option>
              <option value="power">⚡ Tổng lực · gõ cụm 8–14 ký tự, nghỉ 0.2–0.6s</option>
              <option value="max">🚀 Tối đa · gõ từng ký tự, không delay</option>
              <option value="fast">Nhanh · 15–45 ms/ký tự</option>
              <option value="mid">Vừa · 35–90 ms/ký tự</option>
              <option value="slow">Người thật · 60–160 ms/ký tự</option>
              <option value="turbo">Turbo · gõ theo cụm 2–4 ký tự</option>
            </select>
          </label>
          <label class="dac-f"><span>Ping/mention: chèn nguyên khối (không gõ)</span><input type="checkbox" data-cfg="mentionAtomic" data-type="bool"></label>
          <label class="dac-f"><span>Gõ tối đa: chờ DOM thay vì delay</span><input type="checkbox" data-cfg="waitDom" data-type="bool"></label>
          <p class="dac-hint">Chế độ 🚀 Tối đa bỏ delay cố định, gõ xong mỗi ký tự chỉ chờ DOM vẽ kịp rồi gõ tiếp — nhanh nhất mà không bị lệch chữ (Slate suy ra con trỏ từ DOM, nên DOM trễ là chữ nhảy sai chỗ). Tốc độ thật hiện ở dòng trạng thái sau tin đầu tiên. Lưu ý: nghỉ giữa 2 tin nên ≥ 1s vì Discord giới hạn ~5 tin/5 giây mỗi kênh.</p>
          <label class="dac-f"><span>Nhanh nhất (ms/ký tự)</span><input type="number" data-cfg="charMin" data-type="num" min="10" step="5"></label>
          <label class="dac-f"><span>Chậm nhất (ms/ký tự)</span><input type="number" data-cfg="charMax" data-type="num" min="10" step="5"></label>
          <label class="dac-f"><span>Kiểm tra khi gõ</span>
            <select data-cfg="verifyMode">
              <option value="fast">Nhanh — kiểm tra ở đầu &amp; cuối tin (khuyến nghị)</option>
              <option value="strict">Nghiêm ngặt — kiểm tra từng ký tự (chậm ~10×)</option>
            </select>
          </label>
          <label class="dac-f"><span>Kiểu gõ</span>
            <select data-cfg="typeMode">
              <option value="char">Từng ký tự (chuẩn)</option>
              <option value="burst">Theo cụm</option>
              <option value="instant">Tức thì</option>
            </select>
          </label>
          <label class="dac-f"><span>Cụm nhỏ nhất</span><input type="number" data-cfg="burstMin" data-type="num" min="2" max="12"></label>
          <label class="dac-f"><span>Cụm lớn nhất</span><input type="number" data-cfg="burstMax" data-type="num" min="2" max="16"></label>
          <p class="dac-hint">Kiểu "cụm" gõ 2–4 ký tự mỗi event: Slate chèn đồng bộ 100%, nhanh và chắc hơn nhưng ít giống người thật.</p>
        </fieldset>

        <fieldset>
          <legend>Nhịp &amp; nghỉ</legend>
          <label class="dac-f"><span>Nghỉ giữa tin – nhỏ nhất (giây)</span><input type="number" data-cfg="gapMin" data-type="num" min="0.3" step="0.5"></label>
          <label class="dac-f"><span>Nghỉ giữa tin – lớn nhất (giây)</span><input type="number" data-cfg="gapMax" data-type="num" min="0.3" step="0.5"></label>
          <label class="dac-f"><span>Gửi ngay khi gõ xong (bỏ nhịp thở)</span><input type="checkbox" data-cfg="instantSend" data-type="bool"></label>
          <label class="dac-f"><span>Giữ nhịp theo giới hạn Discord</span><input type="checkbox" data-cfg="paceGuard" data-type="bool"></label>
          <label class="dac-f"><span>Số tin bùng liên tiếp</span>
            <input type="number" data-cfg="paceLimit" data-type="num" min="1" max="100" style="width:72px">
          </label>
          <label class="dac-f"><span>Nạp lại 1 lượt mỗi (ms)</span>
            <input type="number" data-cfg="paceRefillMs" data-type="num" min="200" step="100" style="width:96px">
          </label>
          <label class="dac-f"><span>Nghỉ dài ngẫu nhiên</span><input type="checkbox" data-cfg="humanPause" data-type="bool"></label>
          <label class="dac-f"><span>Xác suất nghỉ dài (%)</span><input type="number" data-cfg="pauseChance" data-type="num" min="0" max="100"></label>
          <label class="dac-f"><span>Nghỉ dài – nhỏ nhất (giây)</span><input type="number" data-cfg="pauseMin" data-type="num" min="0.2" step="0.5"></label>
          <label class="dac-f"><span>Nghỉ dài – lớn nhất (giây)</span><input type="number" data-cfg="pauseMax" data-type="num" min="0.2" step="0.5"></label>
        </fieldset>

        <fieldset>
          <legend>Luồng chạy</legend>
          <label class="dac-f"><span>Lặp lại vô hạn</span><input type="checkbox" data-cfg="loop" data-type="bool"></label>
          <label class="dac-f"><span>Thứ tự ngẫu nhiên</span><input type="checkbox" data-cfg="shuffle" data-type="bool"></label>
          <label class="dac-f"><span>Giới hạn số tin (0 = ∞)</span><input type="number" data-cfg="maxMessages" data-type="num" min="0"></label>
          <label class="dac-f"><span>Biến {a|b}, {1-10}, {time}</span><input type="checkbox" data-cfg="expandVars" data-type="bool"></label>
          <label class="dac-f"><span>Giả lập gõ sai rồi sửa (%/tin)</span><input type="number" data-cfg="typoChance" data-type="num" min="0" max="60"></label>
        </fieldset>

        <fieldset>
          <legend>Engine &amp; cách gửi</legend>
          <label class="dac-f"><span>Engine gõ</span>
            <select data-cfg="engine">
              <option value="auto">Tự động (khuyến nghị)</option>
              <option value="slate">Slate beforeinput</option>
              <option value="exec">execCommand</option>
              <option value="dom">DOM + InputEvent</option>
            </select>
          </label>
          <label class="dac-f"><span>Giả lập event.isTrusted</span><input type="checkbox" data-cfg="spoofTrust" data-type="bool"></label>
          <label class="dac-f"><span>Cách gửi</span>
            <select data-cfg="sendMode">
              <option value="auto">Tự động (click → Enter)</option>
              <option value="click">Click nút Send</option>
              <option value="enter">Phím Enter</option>
            </select>
          </label>
          <label class="dac-f"><span>Bắn thêm keydown/keyup</span><input type="checkbox" data-cfg="keyEvents" data-type="bool"></label>
          <label class="dac-f"><span>Log chi tiết từng bước (debug)</span><input type="checkbox" data-cfg="debug" data-type="bool"></label>
          <label class="dac-f"><span>Cho phép lớp DOM (chỉ vẽ chữ, KHÔNG gửi được)</span><input type="checkbox" data-cfg="allowDomFallback" data-type="bool"></label>
          <p class="dac-hint">isTrusted là thuộc tính "unforgeable" của trình duyệt nên việc giả lập chỉ có tác dụng trên vài engine cũ. Nếu bản Discord của bạn chặn event do script bắn, script tự chuyển sang execCommand (sinh event thật) — xem tab Log sau khi bấm "🩺 Kiểm tra".</p>
          <p class="dac-hint">Nếu Discord không nhận chữ: bấm "🩺 Kiểm tra" để xem lớp nào hoạt động rồi chọn đúng engine đó.</p>
        </fieldset>

        <fieldset>
          <legend>An toàn</legend>
          <label class="dac-f"><span>Chế độ an toàn (delay tối thiểu)</span><input type="checkbox" data-cfg="safeMode" data-type="bool"></label>
          <label class="dac-f"><span>Tự chờ khi bị giới hạn tốc độ</span><input type="checkbox" data-cfg="rateLimitGuard" data-type="bool"></label>
          <label class="dac-f"><span>Tạm dừng khi tab bị ẩn</span><input type="checkbox" data-cfg="pauseHidden" data-type="bool"></label>
          <label class="dac-f"><span>Tự dừng khi đổi kênh</span><input type="checkbox" data-cfg="stopOnChannelChange" data-type="bool"></label>
          <label class="dac-f"><span>Tự chẩn đoán khi tin đầu lỗi</span><input type="checkbox" data-cfg="autoDiagnose" data-type="bool"></label>
          <p class="dac-hint">Nghỉ giữa tin có thể đặt rất thấp (0.2s), nhưng Discord giới hạn ~5 tin/5 giây mỗi kênh: khi bị chặn, script đọc đếm ngược Discord hiện ra và tự chờ rồi gửi lại (bật "Tự chờ khi bị giới hạn tốc độ").</p>
          <p class="dac-hint">Tự động gõ tin nhắn có thể vi phạm điều khoản Discord và khiến tài khoản bị hạn chế. Hãy dùng có trách nhiệm.</p>
        </fieldset>

        <div class="dac-btns">
          <button id="dac-reset" class="bad">Khôi phục mặc định</button>
          <button id="dac-cfg-export">Xuất cấu hình</button>
          <button id="dac-cfg-import">Nhập cấu hình</button>
        </div>
      </section>

      <section class="dac-tab" data-panel="log">
        <pre id="dac-log"></pre>
        <div class="dac-btns">
          <button id="dac-log-copy">Copy log</button>
          <button id="dac-report" class="p">📋 Chép báo cáo (gửi hỗ trợ)</button>
          <button id="dac-log-clear">Xoá log</button>
          <button id="dac-diag2">🩺 Kiểm tra + thử gõ</button>
        </div>
      </section>
    </div>

    <div class="dac-foot">Alt+Shift+D ẩn/hiện · Alt+Shift+S chạy/dừng · Alt+Shift+X dừng khẩn cấp · Esc dừng · v${VERSION}</div>
  </div>
  <button class="dac-launcher" id="dac-launcher" title="Mở Discord Auto Chat">✈</button>
  `;

  function mountUI() {
    if (ui.host) return;
    ui.host = document.createElement('div');
    ui.host.id = 'dac-host';
    ui.host.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;z-index:2147483000;';
    ui.shadow = ui.host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CSS;
    ui.shadow.appendChild(style);
    const wrap = document.createElement('div');
    wrap.innerHTML = MARKUP;
    while (wrap.firstChild) ui.shadow.appendChild(wrap.firstChild);
    (document.body || document.documentElement).appendChild(ui.host);

    ui.panel = ui.shadow.getElementById('dac-panel');
    ui.launcher = ui.shadow.getElementById('dac-launcher');
    ui.logBox = ui.shadow.getElementById('dac-log');
    ui.count = ui.shadow.getElementById('dac-count');
    ui.sub = ui.shadow.getElementById('dac-sub');
    ui.dot = ui.shadow.getElementById('dac-dot');
    ui.stats = ui.shadow.getElementById('dac-stats');
    ui.start = ui.shadow.getElementById('dac-start');
    ui.pause = ui.shadow.getElementById('dac-pause');
    ui.stop = ui.shadow.getElementById('dac-stop');
    ui.input = ui.shadow.getElementById('dac-input');
    ui.list = ui.shadow.getElementById('dac-list');

    bindUI();
    renderList();
    renderLog();
    applyVisibility();
    refreshUI();
  }

  function applyVisibility() {
    if (!ui.panel) return;
    ui.panel.style.display = settings.hidden ? 'none' : '';
    ui.launcher.style.display = settings.hidden && settings.launcher ? '' : 'none';
    ui.panel.classList.toggle('min', !!settings.minimized);
    if (settings.pos) {
      ui.panel.style.left = settings.pos.x + 'px';
      ui.panel.style.top = settings.pos.y + 'px';
      ui.panel.style.right = 'auto';
    } else {
      ui.panel.style.right = '18px';
      ui.panel.style.top = '74px';
      ui.panel.style.left = 'auto';
    }
  }

  /* refreshUI chỉ cập nhật vài chỗ text — KHÔNG dựng lại danh sách tin nhắn và
   * KHÔNG truy vấn DOM (channelName gọi getBoundingClientRect => ép layout).
   * Hàm này được gọi ngay trước khi gửi nên phải thật rẻ. */
  function refreshUI() {
    if (!ui.panel) return;
    ui.count.textContent = String(settings.messages.length);
    ui.start.disabled = job.active;
    ui.pause.disabled = !job.active;
    ui.stop.disabled = !job.active;
    ui.pause.textContent = job.paused ? '▶ Tiếp tục' : '⏸ Tạm dừng';
    const speed = job.typeChars
      ? ' · ≈' + (job.typeMs / job.typeChars).toFixed(1) + ' ms/ký tự (~' + (1000 / Math.max(1, job.typeMs / job.typeChars)).toFixed(0) + ' ký tự/s)'
      : '';
    ui.stats.textContent =
      'Đã gửi: ' + job.sent + ' · Lỗi: ' + job.failed + ' · Engine: ' + (job.engineLabel || '—') + speed + (job.active ? ' · đang chạy…' : '');
    ui.dot.className = 'dac-dot ' + (job.active ? (job.paused ? 'warn' : 'ok') : 'idle');
    ui.sub.textContent = job.active ? (job.paused ? 'tạm dừng' : 'đang chạy · ' + job.sent + ' tin') : 'sẵn sàng · ' + (job.chanName || '—');
    if (ui.__listDirty) scheduleListRender();
  }

  /** Dựng lại danh sách ở ngoài đường găng (sau khi gửi xong), không xen vào
   *  khoảng giữa "gõ xong" và "gửi". */
  function markListDirty() {
    ui.__listDirty = true;
    scheduleListRender();
  }

  function scheduleListRender() {
    if (ui.__listScheduled) return;
    ui.__listScheduled = true;
    setTimeout(() => {
      ui.__listScheduled = false;
      if (!ui.__listDirty || ui.__activeTab !== 'msg') return;
      renderList();
    }, 0);
  }

  function renderList() {
    if (!ui.list) return;
    ui.__listDirty = false;
    ui.list.textContent = '';
    if (!settings.messages.length) {
      const li = document.createElement('li');
      li.className = 'empty';
      li.textContent = 'Chưa có tin nhắn nào — nhập ở trên rồi bấm "＋ Thêm".';
      ui.list.appendChild(li);
      return;
    }
    settings.messages.forEach((m, i) => {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.className = 'txt';
      span.textContent = (i + 1) + '. ' + preview(m, 70);
      span.title = 'Bấm để sửa (tin nhắn sẽ được bỏ khỏi danh sách, sửa xong bấm "＋ Thêm")';
      span.addEventListener('click', () => {
        ui.input.value = m;
        settings.messages.splice(i, 1);
        saveSettings();
        renderList();
        refreshUI();
        ui.input.focus();
        log('✎ Đang sửa tin nhắn #' + (i + 1) + ' — sửa xong bấm "＋ Thêm" để lưu lại.');
      });
      const del = document.createElement('button');
      del.className = 'del';
      del.textContent = '×';
      del.title = 'Xoá tin nhắn này';
      del.addEventListener('click', () => {
        settings.messages.splice(i, 1);
        saveSettings();
        renderList();
        refreshUI();
      });
      li.appendChild(span);
      li.appendChild(del);
      ui.list.appendChild(li);
    });
  }

  function switchTab(name) {
    ui.__activeTab = name;
    settings.tab = name;
    saveSettings();
    ui.shadow.querySelectorAll('.dac-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
    ui.shadow.querySelectorAll('.dac-tab').forEach((s) => s.classList.toggle('on', s.dataset.panel === name));
    if (name === 'log') renderLog();
    if (name === 'msg') renderList();
  }

  function download(name, text) {
    try {
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 800);
    } catch (e) {
      log('✖ Không xuất được tệp: ' + e.message, 'err');
    }
  }

  function pickFile(accept, cb) {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = accept;
    inp.style.display = 'none';
    inp.addEventListener('change', () => {
      const f = inp.files && inp.files[0];
      if (!f) return;
      const fr = new FileReader();
      fr.onload = () => cb(String(fr.result || ''));
      fr.onerror = () => log('✖ Không đọc được tệp.', 'err');
      fr.readAsText(f, 'utf-8');
      setTimeout(() => inp.remove(), 1000);
    });
    (ui.shadow || document.body).appendChild(inp);
    inp.click();
  }

  function bindSettingsInputs() {
    ui.shadow.querySelectorAll('[data-cfg]').forEach((inp) => {
      const key = inp.dataset.cfg;
      const type = inp.dataset.type || (inp.type === 'checkbox' ? 'bool' : inp.type === 'number' ? 'num' : 'str');
      const cur = settings[key];
      if (type === 'bool') inp.checked = !!cur;
      else inp.value = cur;

      const isChoice = inp.tagName === 'SELECT' || type === 'bool';
      inp.addEventListener(isChoice ? 'change' : 'input', () => {
        settings[key] = type === 'bool' ? inp.checked : type === 'num' ? Number(inp.value) : inp.value;
        normalizeSettings();
        saveSettings();
        refreshUI();
      });
    });
  }

  function syncSettingsInputs() {
    ui.shadow.querySelectorAll('[data-cfg]').forEach((inp) => {
      const key = inp.dataset.cfg;
      const type = inp.dataset.type || (inp.type === 'checkbox' ? 'bool' : inp.type === 'number' ? 'num' : 'str');
      const v = settings[key];
      if (type === 'bool') inp.checked = !!v;
      else inp.value = v;
    });
  }

  function bindUI() {
    const $ = (id) => ui.shadow.getElementById(id);

    ui.shadow.querySelectorAll('.dac-tabs button').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

    $('dac-close').addEventListener('click', () => {
      settings.hidden = true;
      saveSettings();
      applyVisibility();
    });
    ui.launcher.addEventListener('click', () => {
      settings.hidden = false;
      saveSettings();
      applyVisibility();
    });
    $('dac-min').addEventListener('click', () => {
      settings.minimized = !settings.minimized;
      saveSettings();
      applyVisibility();
    });

    // kéo panel
    const drag = $('dac-drag');
    let dragging = null;
    drag.addEventListener('mousedown', (e) => {
      if (e.target.closest('.dac-ico')) return;
      const r = ui.panel.getBoundingClientRect();
      dragging = { dx: e.clientX - r.left, dy: e.clientY - r.top };
      drag.classList.add('dragging');
      e.preventDefault();
    });
    document.addEventListener('mousemove', (e) => {
      if (!dragging) return;
      const x = clamp(e.clientX - dragging.dx, 4, window.innerWidth - ui.panel.offsetWidth - 4);
      const y = clamp(e.clientY - dragging.dy, 4, window.innerHeight - 40);
      ui.panel.style.left = x + 'px';
      ui.panel.style.top = y + 'px';
      ui.panel.style.right = 'auto';
      settings.pos = { x: Math.round(x), y: Math.round(y) };
    });
    document.addEventListener('mouseup', () => {
      if (!dragging) return;
      dragging = null;
      drag.classList.remove('dragging');
      saveSettings();
    });

    // danh sách tin nhắn
    /* Tách nội dung textarea thành các tin nhắn:
     *  - mặc định: mỗi DÒNG là 1 tin nhắn
     *  - nếu có dòng chỉ chứa '---' thì đó là dấu ngăn cách, nhờ vậy tin nhắn
     *    nhiều dòng (Shift+Enter) vẫn nhập được. */
    const splitMessages = (raw) => {
      const lines = String(raw).replace(/\r\n?/g, '\n').split('\n');
      if (!lines.some((l) => l.trim() === '---')) {
        return lines.map((s) => s.trim()).filter((s) => s.length);
      }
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
    };

    const addMessages = () => {
      const raw = ui.input.value;
      const lines = splitMessages(raw);
      if (!lines.length) {
        toast('Chưa nhập nội dung', 'warn');
        return;
      }
      settings.messages = settings.messages.concat(lines);
      ui.input.value = '';
      saveSettings();
      renderList();
      refreshUI();
      log('＋ Đã thêm ' + lines.length + ' tin nhắn (' + settings.messages.length + ' tổng).');
    };
    $('dac-add').addEventListener('click', addMessages);
    ui.input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        addMessages();
      }
    });
    $('dac-clear').addEventListener('click', () => {
      settings.messages = [];
      saveSettings();
      renderList();
      refreshUI();
      log('🗑 Đã xoá toàn bộ danh sách.');
    });
    $('dac-shuffle').addEventListener('click', () => {
      settings.messages = shuffle(settings.messages);
      saveSettings();
      renderList();
      log('🔀 Đã xáo trộn danh sách.');
    });
    $('dac-export').addEventListener('click', () => download('discord-messages.txt', settings.messages.join('\n')));
    $('dac-import').addEventListener('click', () =>
      pickFile('.txt,.json,text/plain,application/json', (txt) => {
        let list = null;
        const t = txt.trim();
        if (t.startsWith('[')) {
          try {
            const j = JSON.parse(t);
            if (Array.isArray(j)) list = j.map((x) => String(x));
          } catch (e) {
            list = null;
          }
        }
        if (!list) list = t.split(/\r?\n/).map((s) => s.trim()).filter((s) => s.length);
        settings.messages = settings.messages.concat(list);
        saveSettings();
        renderList();
        refreshUI();
        log('📥 Đã nhập ' + list.length + ' tin nhắn.');
      })
    );

    // chạy
    $('dac-start').addEventListener('click', () => startRun());
    ui.pause.addEventListener('click', () => pauseRun());
    ui.stop.addEventListener('click', () => stopRun('bấm nút Dừng'));

    $('dac-test-type').addEventListener('click', async () => {
      const text = settings.messages[0] ? expandTemplate(settings.messages[0]) : 'DAC test';
      log('⌨ Test gõ: "' + preview(text) + '" (không gửi)');
      const editor = getEditor();
      if (!editor) return log('✖ Không tìm thấy ô soạn tin nhắn.', 'err');
      try {
        clearComposer(editor);
        await sleep(140);
        const ok = await typeWithLayer(editor, text, resolvePlan()[0]);
        log(ok ? '✔ Gõ xong, chữ đã vào model. Nút Send bật: ' + String(!isSendHardDisabled(getSendButton(editor))) : '✖ Gõ không thành công.', ok ? 'ok' : 'err');
      } catch (e) {
        log('✖ Lỗi test gõ: ' + e.message, 'err');
      }
    });

    $('dac-test-send').addEventListener('click', async () => {
      const text = settings.messages[0] ? expandTemplate(settings.messages[0]) : 'DAC test';
      if (!confirm('Gửi thử 1 tin nhắn thật vào kênh hiện tại?\n\n"' + preview(text) + '"')) return;
      log('📨 Test gửi 1 tin: "' + preview(text) + '"');
      try {
        await sendOne(text);
        job.sent++;
        log('✔ Test gửi thành công.', 'ok');
        toast('Đã gửi 1 tin nhắn test', 'ok');
      } catch (e) {
        job.failed++;
        log('✖ Test gửi lỗi: ' + e.message, 'err');
        toast('Test gửi lỗi: ' + e.message, 'err');
      }
      refreshUI();
    });

    $('dac-diag').addEventListener('click', () => diagnose(false));
    $('dac-diag2').addEventListener('click', () => diagnose(true));

    $('dac-log-copy').addEventListener('click', async () => {
      const text = logs.map((l) => l.line).join('\n');
      if (await copyText(text)) toast('Đã copy log', 'ok');
      else {
        download('discord-autochat-log.txt', text);
        toast('Trình duyệt chặn clipboard — đã tải log thành tệp', 'warn');
      }
    });
    $('dac-report').addEventListener('click', async () => {
      const text = buildReport();
      if (await copyText(text)) {
        toast('Đã copy báo cáo — dán vào chat hỗ trợ', 'ok');
        log('📋 Đã copy báo cáo chẩn đoán vào clipboard.');
      } else {
        download('discord-autochat-report.txt', text);
        toast('Trình duyệt chặn clipboard — đã tải báo cáo thành tệp', 'warn');
      }
    });
    $('dac-log-clear').addEventListener('click', () => {
      logs.length = 0;
      renderLog();
    });

    /* chèn ping theo ID: ghi cú pháp thân thiện vào ô soạn, engine sẽ chèn
     * nguyên khối khi gửi (không gõ từng ký tự) */
    $('dac-ping-add').addEventListener('click', () => {
      const raw = $('dac-ping-id').value;
      const id = (raw.match(/\d{5,25}/) || [''])[0];
      if (!id) {
        toast('Hãy dán ID (chỉ gồm chữ số)', 'warn');
        return;
      }
      const kind = $('dac-ping-type').value;
      const token = '{' + kind + ':' + id + '}';
      const cur = ui.input.value;
      ui.input.value = cur && !/\s$/.test(cur) ? cur + ' ' + token : cur + token;
      $('dac-ping-id').value = '';
      ui.input.focus();
      log('＋ Đã chèn ping ' + token + ' vào ô soạn (' + (PING_LABEL[kind] || kind) + ').');
    });
    $('dac-ping-id').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        $('dac-ping-add').click();
      }
    });

    /* preset tốc độ */
    const PRESETS = {
      continuous: { instantSend: true, waitDom: true, typeMode: 'instant', charMin: 0, charMax: 0, gapMin: 0, gapMax: 0, humanPause: false },
      hyper: { instantSend: false, waitDom: true, typeMode: 'instant', charMin: 0, charMax: 0, gapMin: 0.2, gapMax: 0.5, humanPause: false },
      power: { waitDom: true, typeMode: 'burst', burstMin: 8, burstMax: 14, charMin: 0, charMax: 0, gapMin: 0.2, gapMax: 0.6, humanPause: false },
      max: { waitDom: true, typeMode: 'char', charMin: 0, charMax: 0, gapMin: 0.5, gapMax: 1.2, humanPause: false },
      fast: { waitDom: false, charMin: 15, charMax: 45, gapMin: 1, gapMax: 2.5, typeMode: 'char' },
      mid: { waitDom: false, charMin: 35, charMax: 90, gapMin: 1.5, gapMax: 4, typeMode: 'char' },
      slow: { waitDom: false, charMin: 60, charMax: 160, gapMin: 3, gapMax: 8, typeMode: 'char' },
      turbo: { waitDom: false, charMin: 8, charMax: 18, gapMin: 0.6, gapMax: 1.5, typeMode: 'burst', burstMin: 2, burstMax: 4 },
    };
    $('dac-preset').addEventListener('change', (e) => {
      const key = e.target.value;
      const p = PRESETS[key];
      e.target.value = '';
      if (!p) return;
      Object.assign(settings, p);
      normalizeSettings();
      saveSettings();
      syncSettingsInputs();
      refreshUI();
      log(
        '⚡ Preset "' + key + '" · ' +
          (settings.waitDom ? 'gõ theo nhịp render (không delay)' : settings.charMin + '–' + settings.charMax + ' ms/ký tự') +
          (settings.typeMode === 'burst' ? ' · cụm ' + settings.burstMin + '–' + settings.burstMax + ' ký tự' : '') +
          ' · nghỉ ' + settings.gapMin + '–' + settings.gapMax + 's'
      );
      if (settings.gapMin < 1) {
        log('ℹ Nghỉ dưới 1s sẽ đụng giới hạn ~5 tin/5 giây của Discord; script tự phát hiện và chờ đúng lúc bị chặn (bật "Tự chờ khi bị giới hạn tốc độ").', 'warn');
      }
    });

    $('dac-reset').addEventListener('click', () => {
      if (!confirm('Khôi phục toàn bộ cấu hình về mặc định?')) return;
      Object.assign(settings, DEFAULT_SETTINGS, { messages: DEFAULT_MESSAGES.slice(), pos: settings.pos, hidden: settings.hidden });
      normalizeSettings();
      saveSettings();
      syncSettingsInputs();
      renderList();
      refreshUI();
      log('♻ Đã khôi phục mặc định.');
    });
    $('dac-cfg-export').addEventListener('click', () => download('discord-autochat-config.json', JSON.stringify(settings, null, 2)));
    $('dac-cfg-import').addEventListener('click', () =>
      pickFile('.json,application/json', (txt) => {
        try {
          const obj = JSON.parse(txt);
          if (obj && typeof obj === 'object') {
            Object.assign(settings, obj);
            if (!Array.isArray(settings.messages)) settings.messages = DEFAULT_MESSAGES.slice();
            normalizeSettings();
            saveSettings();
            syncSettingsInputs();
            renderList();
            refreshUI();
            log('📥 Đã nhập cấu hình.');
          }
        } catch (e) {
          log('✖ Tệp cấu hình không hợp lệ.', 'err');
        }
      })
    );

    bindSettingsInputs();
    switchTab(settings.tab || 'msg');
    ui.__activeTab = settings.tab || 'msg';
  }

  /* =========================================================================
   * 9. HOTKEY + KHỞI ĐỘNG
   * ====================================================================== */
  function togglePanel() {
    settings.hidden = !settings.hidden;
    saveSettings();
    applyVisibility();
  }

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.altKey && e.shiftKey) {
        if (e.code === 'KeyD') {
          e.preventDefault();
          togglePanel();
          return;
        }
        if (e.code === 'KeyS') {
          e.preventDefault();
          if (job.active) stopRun('phím tắt Alt+Shift+S');
          else startRun();
          return;
        }
        if (e.code === 'KeyX') {
          e.preventDefault();
          stopRun('phím tắt dừng khẩn cấp');
          return;
        }
      }
      if (e.key === 'Escape' && job.active) stopRun('phím Esc');
    },
    true
  );

  document.addEventListener('visibilitychange', () => {
    if (!job.active) return;
    if (settings.pauseHidden && document.hidden && !job.paused) {
      job.paused = true;
      log('👁 Tab bị ẩn — tạm dừng.', 'warn');
      refreshUI();
    }
  });

  function registerMenus() {
    try {
      if (typeof GM_registerMenuCommand !== 'function') return;
      GM_registerMenuCommand('Ẩn/hiện panel', togglePanel);
      GM_registerMenuCommand('Bắt đầu', () => startRun());
      GM_registerMenuCommand('Tạm dừng / Tiếp tục', () => pauseRun());
      GM_registerMenuCommand('Dừng khẩn cấp', () => stopRun('menu'));
      GM_registerMenuCommand('Chẩn đoán', () => diagnose(true));
    } catch (e) {
      /* bỏ qua */
    }
  }

  function boot() {
    mountUI();
    registerMenus();
    log('Discord Auto Chat Pro v' + VERSION + ' đã nạp. Alt+Shift+D để ẩn/hiện panel.');
    log('Mẹo: bấm "🩺 Kiểm tra" ở tab Log để xem engine nào hoạt động trên bản Discord của bạn.');

    // chờ Discord render xong ô soạn tin nhắn
    let tries = 0;
    const timer = setInterval(() => {
      tries++;
      const ed = getEditor();
      if (ed) {
        clearInterval(timer);
        log('✔ Đã thấy ô soạn tin nhắn. Sẵn sàng.', 'ok');
        refreshUI();
      } else if (tries > 60) {
        clearInterval(timer);
        log('… Chưa thấy ô soạn tin nhắn — hãy mở một kênh văn bản.', 'warn');
      }
    }, 1000);

    window.addEventListener('beforeunload', () => saveSettings());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
