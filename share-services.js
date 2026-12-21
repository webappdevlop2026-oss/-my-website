/* User-initiated sharing only. No contacts, message contents or recipients are collected. */
(function () {
  'use strict';
  document.querySelectorAll('[data-share-panel]').forEach(function (panel) {
    var status = panel.querySelector('.cd-share-status');
    var copy = panel.querySelector('[data-share-copy]');
    var nativeButton = panel.querySelector('[data-share-native]');
    copy.hidden = false;
    copy.addEventListener('click', async function () {
      var url = copy.dataset.url;
      var copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(url);
          copied = true;
        }
      } catch (_) {}
      if (!copied) {
        var field = document.createElement('textarea');
        field.value = url;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.left = '-9999px';
        document.body.appendChild(field);
        field.select();
        try { copied = document.execCommand('copy'); } catch (_) {}
        field.remove();
      }
      status.textContent = copied ? 'Link copied. Share it with someone who needs this service.' : 'Copy this link: ' + url;
      if (copied) window.agencyTrack?.('share_click', {method:'copy'});
    });
    if (typeof navigator.share === 'function') {
      nativeButton.hidden = false;
      nativeButton.addEventListener('click', async function () {
        try {
          await navigator.share({title:nativeButton.dataset.title, text:nativeButton.dataset.text, url:nativeButton.dataset.url});
          status.textContent = 'Thanks for sharing.';
          window.agencyTrack?.('share_click', {method:'native'});
        } catch (error) {
          if (error && error.name !== 'AbortError') status.textContent = 'Use WhatsApp or Copy link to share this page.';
        }
      });
    }
  });
})();
