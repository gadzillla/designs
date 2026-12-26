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

(() => {
  const box = document.querySelector('.article-contents');
  if (box) { box.open = false; box.dataset.auto = '0'; }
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
