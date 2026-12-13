'use strict';

(() => {
  const DOWNLOAD_PATH = '/downloads/laiktor.apk';
  const DOWNLOAD_TYPES = new Set([
    'application/vnd.android.package-archive',
    'application/octet-stream'
  ]);

  const screen = document.getElementById('phoneScreenBody');
  const tabButtons = Array.from(document.querySelectorAll('[data-tab]'));
  const status = document.getElementById('downloadStatus');
  const downloadLinks = Array.from(document.querySelectorAll('[data-download-link]'));
  let downloadState = 'checking';

  function showDownloadStatus(message, kind) {
    if (!status) return;
    status.textContent = message;
    status.classList.remove('is-error', 'is-success');
    if (kind === 'error') status.classList.add('is-error');
    if (kind === 'success') status.classList.add('is-success');
  }

  function switchAppTab(tabName) {
    const template = document.getElementById(`view-${tabName}`);
    if (!template || !screen) return;

    // Clone static, trusted markup. Never build UI from URL, form, or user-provided strings.
    screen.replaceChildren(template.content.cloneNode(true));

    for (const button of tabButtons) {
      const active = button.dataset.tab === tabName;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
    }
  }

  for (const button of tabButtons) {
    button.addEventListener('click', () => switchAppTab(button.dataset.tab));
  }

  function isExactLocalDownload(link) {
    try {
      const rawHref = link.getAttribute('href');
      if (rawHref !== DOWNLOAD_PATH) return false;
      const target = new URL(rawHref, window.location.href);
      return target.origin === window.location.origin &&
        target.pathname === DOWNLOAD_PATH &&
        target.search === '' && target.hash === '' &&
        target.protocol === 'https:';
    } catch {
      return false;
    }
  }

  async function verifyHostedApk() {
    try {
      const response = await fetch(DOWNLOAD_PATH, {
        method: 'HEAD',
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error'
      });

      const finalUrl = new URL(response.url || DOWNLOAD_PATH, window.location.href);
      const contentType = (response.headers.get('content-type') || '')
        .split(';', 1)[0].trim().toLowerCase();
      const disposition = (response.headers.get('content-disposition') || '').toLowerCase();
      const length = Number(response.headers.get('content-length') || 0);

      const valid = response.ok &&
        !response.redirected &&
        finalUrl.origin === window.location.origin &&
        finalUrl.pathname === DOWNLOAD_PATH &&
        DOWNLOAD_TYPES.has(contentType) &&
        disposition.includes('attachment') &&
        length > 0;

      if (!valid) {
        downloadState = 'blocked';
        showDownloadStatus('ملف APK غير جاهز أو أن إعدادات الاستضافة لا تطابق شروط الأمان. ارفع الملف الحقيقي واضبط نوعه ومرفق التنزيل.', 'error');
        return;
      }

      downloadState = 'ready';
      showDownloadStatus('ملف التطبيق موجود على نفس الاستضافة وتم التحقق من نوعه ومساره.', 'success');
    } catch {
      downloadState = 'blocked';
      showDownloadStatus('تعذر التحقق من ملف APK أو رُصد تحويل للرابط. لن نسمح بمتابعة تنزيل غير موثوق.', 'error');
    }
  }

  for (const link of downloadLinks) {
    link.addEventListener('click', (event) => {
      if (!isExactLocalDownload(link)) {
        event.preventDefault();
        showDownloadStatus('تم إيقاف رابط تنزيل غير مطابق للمسار المحلي الآمن.', 'error');
        return;
      }
      if (downloadState !== 'ready') {
        event.preventDefault();
        showDownloadStatus('التنزيل متوقف حتى يصبح ملف APK متاحاً ويتم التحقق منه على الاستضافة.', 'error');
      }
    });
  }

  switchAppTab('feed');
  verifyHostedApk();
})();
