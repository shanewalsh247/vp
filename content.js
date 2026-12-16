// VoicePrompt Tweaks - adds flip, bold text, hide sidebar and fullscreen to voiceprompt.live/app
(function () {
  if (window.__vpTweaks) return;
  window.__vpTweaks = true;

  var KEY = 'vpTweaks';
  var s = Object.assign(
    { flip: 'none', weight: 400, stroke: 0, font: '', hideSidebar: false, autoLive: true },
    JSON.parse(localStorage.getItem(KEY) || '{}')
  );
  function save() { localStorage.setItem(KEY, JSON.stringify(s)); }

  var FLIPS = {
    none: { label: 'Normal', t: 'none' },
    h: { label: 'Backwards', t: 'scaleX(-1)' },
    v: { label: 'Upside down', t: 'scaleY(-1)' },
    both: { label: 'Backwards + upside down', t: 'scale(-1,-1)' }
  };
  var FONTS = [
    ['', 'Use app font'],
    ["'Arial Black', 'Arial', sans-serif", 'Arial Black'],
    ["Impact, 'Arial Black', sans-serif", 'Impact'],
    ["'Segoe UI Black', 'Segoe UI', sans-serif", 'Segoe UI Black'],
    ["Verdana, sans-serif", 'Verdana'],
    ["Roboto, 'Segoe UI', Arial, sans-serif", 'Roboto']
  ];

  var style = document.createElement('style');
  document.head.appendChild(style);

  function apply() {
    var css = '';
    // Flip (overrides the app's own mirror toggle so they never double up)
    css += '#prompterScroll{transform:' + FLIPS[s.flip].t + ' !important;}';
    // Thickness
    css += '#prompterText,#prompterText *{font-weight:' + s.weight + ' !important;' +
      (s.stroke ? '-webkit-text-stroke:' + s.stroke + 'px currentColor;paint-order:stroke fill;' : '') +
      (s.font ? 'font-family:' + s.font + ' !important;' : '') + '}';
    // Hide sidebar: prompter takes the whole screen
    if (s.hideSidebar) {
      css += '.app-sidebar{display:none !important;}' +
        '.app-main{width:100vw !important;max-width:none !important;flex:1 1 100% !important;margin:0 !important;}';
    }
    style.textContent = css;
    syncUI();
  }

  // ---------- floating toolbar ----------
  var bar = document.createElement('div');
  bar.id = 'vpTweaksBar';
  bar.innerHTML =
    '<style>' +
    '#vpTweaksBar{position:fixed;top:10px;right:10px;z-index:2147483647;font:13px system-ui,sans-serif;color:#eee;' +
    'background:rgba(20,22,35,.92);border:1px solid #444;border-radius:10px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;' +
    'min-width:230px;transition:opacity .4s;box-shadow:0 4px 20px rgba(0,0,0,.5)}' +
    '#vpTweaksBar.vp-idle{opacity:0;pointer-events:none}' +
    '#vpTweaksBar.vp-min .vp-body{display:none}' +
    '#vpTweaksBar .vp-row{display:flex;align-items:center;justify-content:space-between;gap:8px}' +
    '#vpTweaksBar select,#vpTweaksBar button{background:#2a2d40;color:#eee;border:1px solid #555;border-radius:6px;padding:4px 6px;font:inherit;cursor:pointer}' +
    '#vpTweaksBar button.on{background:#e0566b;border-color:#e0566b}' +
    '#vpTweaksBar input[type=range]{width:110px}' +
    '#vpTweaksBar .vp-title{font-weight:700;cursor:pointer;user-select:none}' +
    '#vpTweaksBar .vp-go{background:#e0566b;border-color:#e0566b;font-weight:700}' +
    // Bigger, finger-friendly controls on tablets/phones
    '@media (pointer:coarse){#vpTweaksBar{font-size:17px;min-width:330px;gap:10px;padding:12px 14px}' +
    '#vpTweaksBar select,#vpTweaksBar button{padding:10px 12px;font-size:17px}' +
    '#vpTweaksBar input[type=range]{width:160px;height:30px}#vpTweaksBar input[type=checkbox]{width:22px;height:22px}}' +
    '</style>' +
    '<div class="vp-row"><button class="vp-go" data-k="start">▶ Start</button><button data-k="stop">■ Stop</button></div>' +
    '<div class="vp-row"><span class="vp-title" data-k="min">Tweaks v6 ▾</span>' +
    '<span><button data-k="side" title="Hide sidebar (H)">Sidebar</button> ' +
    '<button data-k="fs" title="Fullscreen (F)">Fullscreen</button></span></div>' +
    '<div class="vp-body" style="display:flex;flex-direction:column;gap:6px">' +
    '<div class="vp-row">Flip <select data-k="flip"></select></div>' +
    '<div class="vp-row">Font <select data-k="font"></select></div>' +
    '<div class="vp-row">Weight <input type="range" min="100" max="900" step="100" data-k="weight"><span data-v="weight"></span></div>' +
    '<div class="vp-row">Extra thick <input type="range" min="0" max="4" step="0.5" data-k="stroke"><span data-v="stroke"></span></div>' +
    '<div class="vp-row"><label><input type="checkbox" data-k="autoLive"> Go fullscreen on Start</label></div>' +
    '<div style="opacity:.6;font-size:11px">Keys: H sidebar · F fullscreen · M flip · Esc exit</div>' +
    '</div>';
  document.body.appendChild(bar);

  function q(k) { return bar.querySelector('[data-k="' + k + '"]'); }
  Object.keys(FLIPS).forEach(function (k) { q('flip').add(new Option(FLIPS[k].label, k)); });
  FONTS.forEach(function (f) { q('font').add(new Option(f[1], f[0])); });

  function syncUI() {
    q('flip').value = s.flip;
    q('font').value = s.font;
    q('weight').value = s.weight;
    q('stroke').value = s.stroke;
    q('autoLive').checked = s.autoLive;
    bar.querySelector('[data-v="weight"]').textContent = s.weight;
    bar.querySelector('[data-v="stroke"]').textContent = s.stroke + 'px';
    q('side').classList.toggle('on', s.hideSidebar);
    q('side').textContent = s.hideSidebar ? 'Show sidebar' : 'Hide sidebar';
    q('fs').classList.toggle('on', !!document.fullscreenElement);
  }

  function set(k, v) { s[k] = v; save(); apply(); }
  q('flip').onchange = function () { set('flip', this.value); };
  q('font').onchange = function () { set('font', this.value); };
  q('weight').oninput = function () { set('weight', +this.value); };
  q('stroke').oninput = function () { set('stroke', +this.value); };
  q('autoLive').onchange = function () { set('autoLive', this.checked); };
  q('side').onclick = function () { set('hideSidebar', !s.hideSidebar); };
  q('fs').onclick = toggleFs;
  q('min').onclick = function () { bar.classList.toggle('vp-min'); };
  q('start').onclick = function () { var b = document.getElementById('btnStart'); if (b) b.click(); };
  q('stop').onclick = function () { var b = document.getElementById('btnStop'); if (b) b.click(); };

  // ---------- keep the tablet screen awake while reading ----------
  var lock = null, wantLock = false;
  function keepAwake(on) {
    wantLock = on;
    if (!('wakeLock' in navigator)) return;
    if (on && !lock) navigator.wakeLock.request('screen').then(function (l) {
      lock = l; l.addEventListener('release', function () { lock = null; });
    }).catch(function () {});
    if (!on && lock) { lock.release(); lock = null; }
  }
  document.addEventListener('visibilitychange', function () {
    if (wantLock && document.visibilityState === 'visible') keepAwake(true);
  });

  function toggleFs() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen().catch(function () {});
  }
  document.addEventListener('fullscreenchange', function () { syncUI(); wake(); });

  // ---------- "live" mode: hide sidebar + fullscreen on Start ----------
  var live = false, running = false, sidebarBefore = false;
  function goLive() {
    keepAwake(true); running = true;
    setTimeout(wake, 0);
    if (!s.autoLive || live) return;
    live = true;
    sidebarBefore = s.hideSidebar;
    s.hideSidebar = true; apply();
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {});
  }
  function endLive() {
    keepAwake(false); running = false;
    if (!live) return;
    live = false;
    s.hideSidebar = sidebarBefore; apply();
    if (document.fullscreenElement) document.exitFullscreen();
  }
  document.addEventListener('click', function (e) {
    if (e.target.closest('#btnStart')) goLive();
    else if (e.target.closest('#btnStop')) endLive();
  }, true);

  function typing(e) {
    var t = e.target;
    return t && (t.tagName === 'TEXTAREA' || t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.isContentEditable);
  }
  document.addEventListener('keydown', function (e) {
    if (typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key.toLowerCase();
    if (k === 'h') set('hideSidebar', !s.hideSidebar);
    else if (k === 'f') toggleFs();
    else if (k === 'm') {
      var ks = Object.keys(FLIPS);
      set('flip', ks[(ks.indexOf(s.flip) + 1) % ks.length]);
    } else if (e.code === 'Space' && s.autoLive) { live ? endLive() : goLive(); }
  }, true);
  // Leaving fullscreen with Esc brings the sidebar back too
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && live) { live = false; s.hideSidebar = sidebarBefore; apply(); }
  });

  // ---------- while live, hide toolbar after 3s without mouse/touch ----------
  var idle, lastPointer = '';
  document.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType; }, true);
  function wake() {
    bar.classList.remove('vp-idle');
    clearTimeout(idle);
    idle = setTimeout(function () {
      // On touch screens :hover "sticks" after a tap, so only respect hover when the
      // last thing used was a real mouse (Samsung tablets report hover support via S Pen)
      var mouseOver = lastPointer === 'mouse' && bar.matches(':hover');
      if ((running || live || document.fullscreenElement) && !mouseOver) bar.classList.add('vp-idle');
    }, 2500);
  }
  ['mousemove', 'touchstart', 'keydown'].forEach(function (ev) { document.addEventListener(ev, wake, true); });
  wake();

  apply();
})();
