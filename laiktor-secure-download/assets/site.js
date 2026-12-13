'use strict';

(() => {
  const path = '/downloads/laiktor.apk';
  const types = new Set(['application/vnd.android.package-archive', 'application/octet-stream']);
  const screen = document.getElementById('phoneScreenBody');
  const status = document.getElementById('downloadStatus');
  const tabs = [...document.querySelectorAll('[data-tab]')];
  const links = [...document.querySelectorAll('[data-download-link]')];
  let ready = false;

  const message = (text, state = '') => {
    if (!status) return;
    status.textContent = text;
    status.classList.toggle('is-error', state === 'error');
    status.classList.toggle('is-success', state === 'success');
  };

  const switchTab = name => {
    const view = document.getElementById(`view-${name}`);
    if (!view || !screen) return;
    screen.replaceChildren(view.content.cloneNode(true));
    tabs.forEach(tab => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
  };

  tabs.forEach(tab => tab.addEventListener('click', () => switchTab(tab.dataset.tab)));

  const safeLink = link => link.getAttribute('href') === path && location.protocol === 'https:';

  const checkApk = async () => {
    try {
      const res = await fetch(path, {
        method: 'HEAD',
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error'
      });
      const url = new URL(res.url || path, location.href);
      const type = (res.headers.get('content-type') || '').split(';', 1)[0].trim().toLowerCase();
      const size = Number(res.headers.get('content-length') || 0);
      ready = res.ok && !res.redirected && url.protocol === 'https:' &&
        url.origin === location.origin && url.pathname === path &&
        types.has(type) && (res.headers.get('content-disposition') || '').toLowerCase().includes('attachment') && size > 0;
      message(ready ? 'ملف التطبيق جاهز للتنزيل.' : 'ملف APK غير متاح حالياً.', ready ? 'success' : 'error');
    } catch {
      ready = false;
      message('تعذّر التحقق من ملف التطبيق.', 'error');
    }
  };

  links.forEach(link => link.addEventListener('click', event => {
    if (safeLink(link) && ready) return;
    event.preventDefault();
    message(safeLink(link) ? 'ملف APK غير جاهز.' : 'رابط التنزيل غير صالح.', 'error');
  }));

  switchTab('feed');
  checkApk();
})();
