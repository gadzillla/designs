(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('navigation');
  if (!menu || !nav) return;
  
  const close = () => { menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); };
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { close(); menu.focus(); }
  });
})();

(() => {
  const lead = document.getElementById('intro-lead');
  const button = document.querySelector('.read-more');
  if (!lead || !button || !window.matchMedia) return;
  const mobile = window.matchMedia('(min-width: 0px)')  ;
  const set = open => {
    lead.classList.toggle('is-collapsed', !open);
    button.setAttribute('aria-expanded', String(open));
    button.dataset.more = button.dataset.more || button.textContent; button.textContent = open ? 'Show less' : button.dataset.more;
  };
  const apply = () => {
    if (mobile.matches) { button.hidden = false; set(false); }
    else { button.hidden = true; set(true); }
  };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  if (mobile.addEventListener) mobile.addEventListener('change', apply); else mobile.addListener(apply);
  apply();
})();

(() => {
  const box = document.querySelector('.article-contents');
  if (!box || !window.matchMedia) return;
  const wide = window.matchMedia('(min-width: 1101px)');
  const apply = () => { if (wide.matches) box.open = true; else if (box.dataset.auto === '1') box.open = false; box.dataset.auto = wide.matches ? '1' : '0'; };
  if (wide.addEventListener) wide.addEventListener('change', apply); else wide.addListener(apply);
  apply();
})();

(() => {
  const nav = document.getElementById('navigation');
  const toggles = document.querySelectorAll('.nav-dropdown-toggle');
  if (!nav || !toggles.length) return;
  nav.classList.add('js-nav');
  const hoverable = window.matchMedia ? { get matches() { return window.matchMedia('(hover: hover) and (min-width: 1081px)').matches && !document.documentElement.classList.contains('nav-wrap'); } } : { matches: true };
  toggles.forEach(toggle => {
    const box = toggle.parentElement;
    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
    const set = open => {
      if (open) toggles.forEach(other => { if (other !== toggle) other.setAttribute('aria-expanded', 'false'); });
      toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', event => {
      if (hoverable.matches && event.detail > 0) { set(true); return; }
      set(toggle.getAttribute('aria-expanded') !== 'true');
    });
    box.addEventListener('mouseenter', () => { if (hoverable.matches) set(true); });
    box.addEventListener('mouseleave', () => { if (hoverable.matches) set(false); });
    box.addEventListener('focusout', event => { if (hoverable.matches && !box.contains(event.relatedTarget)) set(false); });
    box.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        const burger = document.querySelector('.menu-toggle');
        if (burger && getComputedStyle(burger).display !== 'none') { set(false); return; }
        event.stopPropagation(); set(false); toggle.focus();
      }
      if (event.key === 'ArrowDown' && event.target === toggle) { event.preventDefault(); set(true); const first = menu.querySelector('a'); if (first) first.focus(); }
    });
    document.addEventListener('click', event => { if (hoverable.matches && !box.contains(event.target)) set(false); });
  });
})();

(() => {
  const name = 'hv';
  if (document.cookie.split('; ').some(c => c.startsWith(name + '='))) return;
  const events = ['pointerdown', 'mousemove', 'touchstart', 'wheel', 'scroll', 'keydown', 'click'];
  const options = { passive: true, capture: true };
  const mark = event => {
    if (!event.isTrusted) return;
    document.cookie = name + '=1; Path=/; Max-Age=2592000; SameSite=Lax' + (location.protocol === 'https:' ? '; Secure' : '');
    events.forEach(type => window.removeEventListener(type, mark, options));
  };
  events.forEach(type => window.addEventListener(type, mark, options));
})();

(() => {
  const nav = document.getElementById('navigation');
  const inner = nav && nav.parentElement;
  const toggle = document.querySelector('.menu-toggle');
  if (!nav || !inner || !toggle) return;
  const root = document.documentElement;
  let raf = 0;
  const fit = () => {
    raf = 0;
    root.classList.remove('nav-wrap');
    if (getComputedStyle(toggle).display !== 'none') return;
    const room = inner.clientWidth - parseFloat(getComputedStyle(inner).paddingLeft) - parseFloat(getComputedStyle(inner).paddingRight);
    const last = nav.lastElementChild;
    const win = root.clientWidth;
    const over = root.scrollWidth > root.clientWidth || (last && last.getBoundingClientRect().right > win - 24) || nav.scrollWidth > nav.clientWidth + 1 || room < 0;
    document.querySelectorAll('.nav-dropdown-menu').forEach(menu => {
      menu.classList.remove('dd-right');
      const was = menu.style.cssText; menu.style.cssText = 'display:block;visibility:hidden';
      const r = menu.getBoundingClientRect(); menu.style.cssText = was;
      if (r.right > root.clientWidth - 8) menu.classList.add('dd-right');
    });
    if (over) { root.classList.add('nav-wrap'); const m = document.querySelector('.menu-toggle'); if (m) m.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
  };
  const schedule = () => { if (!raf) raf = requestAnimationFrame(fit); };
  fit();
  window.addEventListener('resize', schedule, { passive: true });
  window.addEventListener('load', schedule);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
})();

(function () { // variant sidebar_contents.icons: highlight the item of the section in view
  var nav = document.querySelector('nav[data-spy="contents"]');
  if (!nav || !('IntersectionObserver' in window)) return;
  var links = {}, vis = {};
  nav.querySelectorAll('a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
  var ids = Object.keys(links);
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { vis[e.target.id] = e.isIntersecting; });
    var first = null; ids.forEach(function (id) { if (!first && vis[id]) first = id; });
    if (first) ids.forEach(function (id) { if (id === first) links[id].setAttribute('aria-current', 'location'); else links[id].removeAttribute('aria-current'); });
  }, { rootMargin: '-80px 0px -60% 0px' });
  ids.forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
})();


(function(){
  var cols=[].slice.call(document.querySelectorAll('.ft-col'));if(!cols.length)return;
  var mq=matchMedia('(max-width:700px)');
  var chev='<svg class="ft-chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  cols.forEach(function(c){
    var h=c.querySelector('h2'),ul=c.querySelector('ul'),title=h.textContent,b=document.createElement('button');
    b.type='button';b.textContent=title;b.insertAdjacentHTML('beforeend',chev);
    var set=function(open){b.setAttribute('aria-expanded',open?'true':'false');ul.hidden=!open};
    b.addEventListener('click',function(){set(ul.hidden)});
    var sync=function(){if(mq.matches){h.textContent='';h.appendChild(b);set(false)}else{h.textContent=title;ul.hidden=false}};
    mq.addEventListener?mq.addEventListener('change',sync):mq.addListener(sync);
    sync();
  });
})();


(function () {
  var list = document.querySelector('[data-list]');
  if (list) {
    var items = Array.prototype.slice.call(list.children), page = +list.getAttribute('data-page') || 12, shown = page, st = { type: '', q: '', sort: 'order' };
    var count = document.querySelector('[data-count]'), more = document.querySelector('[data-more]'), shownEl = document.querySelector('[data-shown]'),
      empty = document.querySelector('.gm-empty'), q = document.getElementById('gm-q'), act = document.querySelector('[data-active-type]');
    var norm = function (s) { return (s || '').toLowerCase().trim(); };
    var render = function () {
      var ok = items.filter(function (li) { var d = li.dataset; return (!st.type || d.type === st.type) && (!st.q || (d.name + ' ' + norm(d.provider)).indexOf(st.q) >= 0); });
      ok.sort(function (a, b) {
        var k = st.sort === 'year' ? 'year' : st.sort === 'rtp' ? 'rtp' : '';
        return (k ? (+b.dataset[k] - +a.dataset[k]) : 0) || (+a.dataset.order - +b.dataset.order);
      });
      items.forEach(function (li) { li.hidden = true; });
      ok.forEach(function (li, i) { list.appendChild(li); li.hidden = i >= shown; });
      count.textContent = ok.length; empty.hidden = ok.length > 0; more.hidden = ok.length <= shown;
      shownEl.textContent = ok.length > page ? list.getAttribute('data-shown-text').replace('%1', Math.min(shown, ok.length)).replace('%2', ok.length) : '';
      var on = st.type ? document.querySelector('.gm-tile[data-type="' + st.type + '"] .gm-tile-name') : null;
      act.hidden = !on; act.textContent = on ? on.textContent + ' ×' : ''; if (on) act.setAttribute('aria-label', act.getAttribute('data-label') + ': ' + on.textContent);
      document.querySelectorAll('.gm-tile').forEach(function (t) { t.classList.toggle('is-on', t.dataset.type === st.type); });
    };
    var set = function (t) { st.type = t; shown = page; render(); };
    var toList = function () { document.getElementById('all-games').scrollIntoView({ behavior: 'smooth' }); };
    document.querySelectorAll('.gm-tile').forEach(function (t) { t.addEventListener('click', function (e) { e.preventDefault(); set(t.dataset.type === st.type ? '' : t.dataset.type); toList(); }); });
    document.querySelectorAll('a[data-provider]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); q.value = a.dataset.provider; st.q = norm(q.value); shown = page; render(); toList(); }); });
    q.addEventListener('input', function () { st.q = norm(q.value); shown = page; render(); });
    act.addEventListener('click', function () { set(''); });
    document.querySelector('[data-clear]').addEventListener('click', function () { q.value = ''; st.q = ''; render(); q.focus(); });
    document.getElementById('gm-sort').addEventListener('change', function (e) { st.sort = e.target.value; render(); });
    more.addEventListener('click', function () { shown += page; render(); });
    render();
  }
  var gm = document.querySelector('.gm-game');
  var btn = gm && gm.querySelector('[data-demo-url]');
  if (!btn) return;
  var url = btn.getAttribute('data-demo-url'), box = gm.querySelector('[data-frame]'), bar = gm.querySelector('[data-bar]'), timer = 0;
  var parts = { idle: gm.querySelector('[data-idle]'), loading: gm.querySelector('[data-loading]'), open: box, error: gm.querySelector('[data-error]') };
  var state = function (s) {
    gm.dataset.state = s;
    Object.keys(parts).forEach(function (k) { parts[k].hidden = k !== s && !(k === 'open' && s === 'loading'); });
    bar.hidden = s !== 'open' && s !== 'loading';
  };
  var go = function () {
    clearTimeout(timer); box.textContent = '';
    var f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts allow-same-origin');
    f.setAttribute('allow', 'autoplay; fullscreen');
    f.title = gm.getAttribute('data-title');
    f.addEventListener('load', function () { clearTimeout(timer); state('open'); });
    f.src = url;
    box.appendChild(f); state('loading');
    timer = setTimeout(function () {
      var mine = gm.contains(document.activeElement) || document.activeElement === document.body;
      box.textContent = ''; state('error'); if (mine) gm.querySelector('[data-error] [data-demo-go]').focus();
    }, 25000);
    
    if (!bar.contains(document.activeElement)) (gm.classList.contains('is-fs') ? gm.querySelector('.gm-reload') : fs).focus({ preventScroll: true });
  };
  btn.hidden = false;
  gm.querySelectorAll('[data-demo-go]').forEach(function (b) { b.addEventListener('click', go); });
  var fs = gm.querySelector('[data-fs]'), close = gm.querySelector('[data-fs-close]');
  var outside = [];
  var overlay = function (on) {
    if (on === gm.classList.contains('is-fs')) return;
    gm.classList.toggle('is-fs', on); close.hidden = !on; document.documentElement.classList.toggle('gm-noscroll', on);
    if (on) {
      
      for (var el = gm; el !== document.body; el = el.parentNode) Array.prototype.forEach.call(el.parentNode.children, function (s) { if (s !== el && !s.inert) { s.inert = true; outside.push(s); } });
      close.focus();
    } else {
      outside.forEach(function (s) { s.inert = false; }); outside = [];
      (bar.hidden ? gm.querySelector('[data-error] [data-demo-go]') : fs).focus({ preventScroll: true });
    }
  };
  fs.addEventListener('click', function () {
    if (gm.requestFullscreen) { gm.requestFullscreen().then(function () { overlay(true); }, function () { overlay(true); }); }
    else overlay(true);   
  });
  close.addEventListener('click', function () { if (document.fullscreenElement) document.exitFullscreen(); overlay(false); });
  document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) overlay(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && gm.classList.contains('is-fs')) overlay(false); });
})();
