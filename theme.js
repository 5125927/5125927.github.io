/* 先算再玩 · 四模式配色切换（跟随系统 / 白天 / 黑夜 / 定时）
   在 <head> 里同步加载，先定主题再绘制，避免闪白/闪黑 */
(function(){
  var KEY = 'xs-theme-mode';
  var VALID = { auto:1, light:1, dark:1, timed:1 };
  /* 定时模式的时间窗：默认 18:30 进黑夜、06:30 回白天（跨零点），改这两行即可 */
  var TIMED = { darkFrom: '18:30', darkTo: '06:30' };

  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var timer = null;

  function toMinutes(v){
    var p = String(v).split(':');
    var h = parseInt(p[0], 10) || 0;
    var m = parseInt(p[1], 10) || 0;
    return ((h * 60 + m) % 1440 + 1440) % 1440;
  }
  var DARK_FROM = toMinutes(TIMED.darkFrom);
  var DARK_TO = toMinutes(TIMED.darkTo);

  function inDarkWindow(){
    var d = new Date();
    var now = d.getHours() * 60 + d.getMinutes();
    if (DARK_FROM === DARK_TO) return false;
    /* 起点晚于终点说明窗口跨零点，例如 18:30 → 次日 06:30 */
    return DARK_FROM < DARK_TO
      ? (now >= DARK_FROM && now < DARK_TO)
      : (now >= DARK_FROM || now < DARK_TO);
  }

  function readMode(){
    try {
      var v = localStorage.getItem(KEY);
      return VALID[v] ? v : 'auto';
    } catch (e) { return 'auto'; }
  }
  function resolve(mode){
    if (mode === 'light' || mode === 'dark') return mode;
    if (mode === 'timed') return inDarkWindow() ? 'dark' : 'light';
    return (mq && mq.matches) ? 'dark' : 'light';
  }
  var mode = readMode();

  function apply(){
    var resolved = resolve(mode);
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-mode', mode);
    root.style.colorScheme = resolved;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0f0c09' : '#f7f2e8');
    var sel = document.querySelector('[data-theme-select]');
    if (sel && sel.value !== mode) sel.value = mode;
  }

  /* 定时模式每分钟对一次表，跨过 18:30 / 06:30 自动换；其他模式不跑定时器 */
  function syncTimer(){
    if (timer) { clearInterval(timer); timer = null; }
    if (mode === 'timed') timer = setInterval(apply, 60000);
  }
  apply();
  syncTimer();

  function onSystemChange(){ if (mode === 'auto') apply(); }
  if (mq) {
    if (mq.addEventListener) mq.addEventListener('change', onSystemChange);
    else if (mq.addListener) mq.addListener(onSystemChange);
  }

  function bind(){
    var sel = document.querySelector('[data-theme-select]');
    if (!sel) return;
    sel.value = mode;
    sel.addEventListener('change', function(){
      mode = VALID[sel.value] ? sel.value : 'auto';
      try { localStorage.setItem(KEY, mode); } catch (e) {}
      apply();
      syncTimer();
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.addEventListener('storage', function(e){
    if (e.key === KEY) { mode = readMode(); apply(); syncTimer(); }
  });

  /* 后台标签页回来时补一次判断，手机端休眠容易漏掉整点 */
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden && mode === 'timed') apply();
  });

  window.__xsTheme = {
    getMode: function(){ return mode; },
    resolve: resolve,
    apply: apply,
    timed: TIMED,
    inDarkWindow: inDarkWindow
  };
})();

/* 先算再玩 · 构建版本戳（发布管线会覆写 build/channel/stamp） */
window.__XS_BUILD__ = { site: "xiansuan", version: "1.0.0", build: "dev", channel: "source", stamp: "XS-DEV" };
