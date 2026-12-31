/* ورد الكويت: floating WhatsApp / social button, and the «المتواجدون الآن» heartbeat for the admin app.
   The heartbeat sends only a random id kept in this browser, the page and the product being viewed. */
(function () {
  if (window.__zkContact) return; window.__zkContact = true;
  var API = "https://jczqbwhqqmltkidgypfa.supabase.co/functions/v1/api/presence";
  var WA = "96560619588";
  var LINKS = [
    { name: "إنستغرام", url: "https://www.instagram.com/kwflowers24", color: "#E1306C",
      icon: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r=".6" fill="currentColor"/>' },
    { name: "تيك توك", url: "https://www.tiktok.com/@kwflowers24", color: "#111111",
      icon: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.5 2.6 2.4 4.4 5 4.6"/>' },
    { name: "سناب شات", url: "https://snapchat.com/t/RTiHr9j6", color: "#E8C300",
      icon: '<path d="M12 3c3 0 5 2.2 5 5v2.4l1.8-.5c.6 0 .8.8.2 1.1l-2 1c.6 1.8 2 3.1 3.6 3.6-.3.8-1.5 1-2.5 1.1-.2.6-.3 1.2-1 1.2-1 0-1.8-.5-3 0-1 .5-1.4 1.1-2.1 1.1s-1.1-.6-2.1-1.1c-1.2-.5-2 0-3 0-.7 0-.8-.6-1-1.2-1-.1-2.2-.3-2.5-1.1 1.6-.5 3-1.8 3.6-3.6l-2-1c-.6-.3-.4-1.1.2-1.1l1.8.5V8c0-2.8 2-5 5-5z"/>' },
    { name: "اتصال", url: "tel:+" + WA, color: "#2A2D58",
      icon: '<path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>' }
  ];
  var WA_ICON = '<path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"/><path d="M9 8.5c0 3.5 2.6 6.5 6.5 6.5l1-1.6-2-1-1 .9c-1.3-.5-2.3-1.5-2.8-2.8l.9-1-1-2z"/>';

  // ---- page → activity ----
  var path = location.pathname;
  var kind = /^\/p\//.test(path) ? "web_product" : /^\/i\//.test(path) ? "web_invite" : /^\/g\//.test(path) ? "web_gift"
    : /^\/v\//.test(path) ? "web_video" : /^\/f\//.test(path) ? "web_friend" : /^\/terms/.test(path) ? "web_terms"
    : /^\/privacy/.test(path) ? "web_privacy" : /^\/pay/.test(path) ? "web_pay" : "web_home";
  var state = { activity: kind, ref_id: null, ref_name: null };
  if (window.ZK_REF) { state.ref_id = window.ZK_REF.id || null; state.ref_name = window.ZK_REF.name || null; }

  // ---- heartbeat ----
  var id;
  try { id = localStorage.getItem("zk.web.id"); if (!id) { id = (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()); localStorage.setItem("zk.web.id", id); } }
  catch (e) { id = "t" + String(Math.random()).slice(2); }
  var firstPing = true;
  function payload(extra) {
    var b = { device_id: id, source: "web", activity: state.activity, ref_id: state.ref_id, ref_name: state.ref_name };
    if (firstPing && document.referrer) b.referrer = document.referrer.slice(0, 200);
    for (var k in extra) b[k] = extra[k];
    return JSON.stringify(b);
  }
  function ping(extra) {
    var body = payload(extra || {}); firstPing = false;
    try { fetch(API, { method: "POST", body: body, headers: { "Content-Type": "text/plain" }, keepalive: true, mode: "cors" }).catch(function () {}); } catch (e) {}
  }
  function leave() {
    var body = payload({ left: true });
    try { if (navigator.sendBeacon) navigator.sendBeacon(API, new Blob([body], { type: "text/plain" })); else ping({ left: true }); } catch (e) {}
  }
  var timer = null;
  function start() { if (timer) return; ping(); timer = setInterval(ping, 30000); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } leave(); }
  document.addEventListener("visibilitychange", function () { document.visibilityState === "visible" ? start() : stop(); });
  window.addEventListener("pagehide", leave);
  window.zkLive = {
    set: function (activity, refId, refName) {
      state.activity = activity || state.activity; state.ref_id = refId || null; state.ref_name = refName || null;
      if (timer) ping();
    }
  };
  if (document.visibilityState === "visible") start();

  // ---- floating button ----
  if (kind === "web_pay") return; // keep the payment page clean
  var css = '' +
    '.zkc{position:fixed;bottom:18px;left:18px;z-index:9999;font-family:inherit;direction:rtl}' +
    '.zkc *{box-sizing:border-box}' +
    '.zkc-fab{width:58px;height:58px;border-radius:50%;border:0;background:#25D366;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.18);transition:transform .2s}' +
    '.zkc-fab:hover{transform:scale(1.06)}' +
    '.zkc-fab svg{width:30px;height:30px}' +
    '.zkc-fab .x{display:none;font-size:26px;line-height:1}' +
    '.zkc.open .zkc-fab{background:#2A2D58}.zkc.open .zkc-fab svg{display:none}.zkc.open .zkc-fab .x{display:block}' +
    '.zkc-ring{position:absolute;inset:0;border-radius:50%;background:#25D366;opacity:.5;animation:zkcp 2.2s ease-out infinite;z-index:-1}' +
    '.zkc.open .zkc-ring{display:none}' +
    '@keyframes zkcp{0%{transform:scale(1);opacity:.45}100%{transform:scale(1.7);opacity:0}}' +
    '.zkc-tip{position:absolute;bottom:68px;left:0;background:#fff;color:#1c1d3a;padding:10px 14px;border-radius:14px;font-size:14px;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.14);cursor:pointer;animation:zkcin .35s ease}' +
    '.zkc-tip:after{content:"";position:absolute;bottom:-6px;left:22px;width:12px;height:12px;background:#fff;transform:rotate(45deg)}' +
    '.zkc-tip b{color:#C2255C}' +
    '.zkc-tip .c{margin-inline-start:10px;color:#999;font-size:16px}' +
    '.zkc-panel{position:absolute;bottom:72px;left:0;width:300px;max-width:calc(100vw - 36px);background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 16px 48px rgba(0,0,0,.22);display:none;animation:zkcin .25s ease}' +
    '.zkc.open .zkc-panel{display:block}.zkc.open .zkc-tip{display:none}' +
    '@keyframes zkcin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}' +
    '.zkc-head{background:linear-gradient(135deg,#C2255C,#8E1B45);color:#fff;padding:16px;display:flex;gap:12px;align-items:center}' +
    '.zkc-head img{width:44px;height:44px;border-radius:12px;background:#fff}' +
    '.zkc-head b{display:block;font-size:16px}.zkc-head span{font-size:12.5px;opacity:.9}' +
    '.zkc-head .on{display:inline-block;width:8px;height:8px;border-radius:50%;background:#4ADE80;margin-inline-end:5px}' +
    '.zkc-body{padding:16px;background:#FFF7F9}' +
    '.zkc-msg{background:#fff;border-radius:14px 14px 14px 4px;padding:10px 12px;font-size:14px;color:#1c1d3a;box-shadow:0 1px 2px rgba(0,0,0,.06);line-height:1.6}' +
    '.zkc-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;background:#25D366;color:#fff;text-decoration:none;font-weight:700;padding:13px;border-radius:14px;font-size:15px}' +
    '.zkc-wa svg{width:20px;height:20px}' +
    '.zkc-soc{display:flex;justify-content:center;gap:10px;padding:12px 16px 16px;background:#fff}' +
    '.zkc-soc a{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;color:#fff}' +
    '.zkc-soc svg{width:20px;height:20px}' +
    '.zkc-note{text-align:center;font-size:11.5px;color:#8a8aa0;padding:0 16px 12px;background:#fff}';
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  function svg(inner, stroke) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (stroke || 1.8) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  }
  function waText() {
    if (state.activity === "web_product" && state.ref_name) return "مرحباً ورد الكويت 🌸 أبي أستفسر عن «" + state.ref_name + "»\n" + location.href;
    return "مرحباً ورد الكويت 🌸 أبي أستفسر عن طلب";
  }
  function waURL() { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(waText()); }

  var root = document.createElement("div"); root.className = "zkc";
  root.innerHTML =
    '<div class="zkc-panel" role="dialog" aria-label="تواصل معنا">' +
      '<div class="zkc-head"><img src="/assets/icon-256.png" alt=""><div><b>ورد الكويت</b><span><i class="on"></i>متواجدون الآن · نرد عليك بأسرع وقت</span></div></div>' +
      '<div class="zkc-body"><div class="zkc-msg">أهلاً وسهلاً 🌸<br>كيف نقدر نساعدك؟ اسألنا عن أي منتج أو طلب، أو خلّنا نساعدك تختار الهدية المناسبة.</div>' +
        '<a class="zkc-wa" target="_blank" rel="noopener">' + svg(WA_ICON, 2) + 'راسلنا على واتساب</a></div>' +
      '<div class="zkc-soc"></div>' +
      '<div class="zkc-note">أو حمّل التطبيق واطلب خلال دقيقة</div>' +
    '</div>' +
    '<button class="zkc-fab" type="button" aria-label="تواصل معنا على واتساب"><span class="zkc-ring"></span>' + svg(WA_ICON, 2) + '<span class="x">×</span></button>';
  var soc = root.querySelector(".zkc-soc");
  LINKS.forEach(function (l) {
    var a = document.createElement("a"); a.href = l.url; a.target = l.url.indexOf("tel:") === 0 ? "_self" : "_blank"; a.rel = "noopener";
    a.style.background = l.color; a.setAttribute("aria-label", l.name); a.title = l.name; a.innerHTML = svg(l.icon);
    soc.appendChild(a);
  });
  var wa = root.querySelector(".zkc-wa");
  wa.addEventListener("click", function () {
    wa.href = waURL();
    ping({ activity: "whatsapp", ref_id: state.ref_id, ref_name: state.ref_name });
  });
  wa.href = waURL();
  function toggle(open) {
    root.classList.toggle("open", open);
    if (open) wa.href = waURL();
  }
  root.querySelector(".zkc-fab").addEventListener("click", function () { toggle(!root.classList.contains("open")); });
  document.addEventListener("click", function (e) { if (!root.contains(e.target)) toggle(false); });
  document.body.appendChild(root);

  // A gentle hint once per visit, after a few seconds.
  try {
    if (!sessionStorage.getItem("zk.tip")) {
      setTimeout(function () {
        if (root.classList.contains("open")) return;
        var tip = document.createElement("div"); tip.className = "zkc-tip";
        tip.innerHTML = (kind === "web_product" ? "تحتاج مساعدة في هذا المنتج؟ <b>كلّمنا</b>" : "تحتاج مساعدة؟ <b>كلّمنا على واتساب</b>") + '<span class="c" aria-label="إغلاق">×</span>';
        tip.addEventListener("click", function (e) { tip.remove(); if (!e.target.classList.contains("c")) toggle(true); e.stopPropagation(); });
        root.appendChild(tip);
        sessionStorage.setItem("zk.tip", "1");
        setTimeout(function () { tip.remove(); }, 12000);
      }, 7000);
    }
  } catch (e) {}
})();
