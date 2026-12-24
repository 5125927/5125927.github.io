/* 先算再玩 · 三模式配色切换（在 <head> 里同步加载，先定主题再绘制，避免闪白/闪黑） */
(function(){
  var KEY = 'xs-theme-mode';
  var VALID = { auto:1, light:1, dark:1 };
  var root = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  function readMode(){
    try {
      var v = localStorage.getItem(KEY);
      return VALID[v] ? v : 'auto';
    } catch (e) { return 'auto'; }
  }
  function resolve(mode){
    if (mode === 'light' || mode === 'dark') return mode;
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
  apply();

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
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();

  window.addEventListener('storage', function(e){
    if (e.key === KEY) { mode = readMode(); apply(); }
  });

  window.__xsTheme = { getMode: function(){ return mode; }, resolve: resolve, apply: apply };
})();