'use strict';

(() => {
  const candidates = [
    {
      path: '/downloads/app-release.apk',
      filename: 'app-release.apk',
      types: [
        'application/vnd.android.package-archive',
        'application/octet-stream',
        'application/x-android-package'
      ]
    },
    {
      path: '/downloads/laiktor.apk',
      filename: 'laiktor.apk',
      types: ['application/vnd.android.package-archive', 'application/octet-stream']
    },
    {
      path: '/downloads/laiktor-apk.zip',
      filename: 'laiktor-apk.zip',
      types: ['application/zip', 'application/x-zip-compressed', 'application/octet-stream']
    },
    {
      path: '/downloads/laiktor.zip',
      filename: 'laiktor.zip',
      types: ['application/zip', 'application/x-zip-compressed', 'application/octet-stream']
    }
  ];

  const status = document.getElementById('downloadStatus');
  const links = [...document.querySelectorAll('[data-download-link]')];
  let selectedFile = null;

  const message = (text, state = '') => {
    if (!status) return;
    status.textContent = text;
    status.classList.toggle('is-error', state === 'error');
    status.classList.toggle('is-success', state === 'success');
  };

  const checkFile = async candidate => {
    try {
      const response = await fetch(candidate.path, {
        method: 'HEAD',
        cache: 'no-store',
        credentials: 'same-origin',
        redirect: 'error'
      });

      const responseUrl = new URL(response.url || candidate.path, location.href);
      const contentType = (response.headers.get('content-type') || '')
        .split(';', 1)[0].trim().toLowerCase();
      const size = Number(response.headers.get('content-length') || 0);

      return response.ok &&
        !response.redirected &&
        responseUrl.protocol === 'https:' &&
        responseUrl.origin === location.origin &&
        responseUrl.pathname === candidate.path &&
        candidate.types.includes(contentType) &&
        size > 0;
    } catch {
      return false;
    }
  };

  const initializeDownload = async () => {
    for (const candidate of candidates) {
      if (await checkFile(candidate)) {
        selectedFile = candidate;
        break;
      }
    }

    if (!selectedFile) {
      links.forEach(link => {
        link.removeAttribute('href');
        link.removeAttribute('download');
        link.setAttribute('aria-disabled', 'true');
      });
      message('ملف التطبيق غير متاح حالياً. يرجى المحاولة لاحقاً.', 'error');
      return;
    }

    links.forEach(link => {
      link.href = selectedFile.path;
      link.download = selectedFile.filename;
      link.removeAttribute('aria-disabled');
    });

    message(
      selectedFile.filename.endsWith('.apk')
        ? 'ملف APK جاهز للتنزيل.'
        : 'الملف المضغوط ZIP جاهز للتنزيل.',
      'success'
    );
  };

  links.forEach(link => {
    link.addEventListener('click', event => {
      if (!selectedFile || link.getAttribute('href') !== selectedFile.path) {
        event.preventDefault();
        message('ملف التطبيق غير جاهز للتنزيل حالياً.', 'error');
      }
    });
  });

  initializeDownload();
})();
