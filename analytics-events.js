/* Contact intent is separate from a successfully stored enquiry. No form values or link query strings. */
(function () {
  'use strict';
  if (window.agencyTrack) return;
  var measurementId = 'G-9929BK5LN5';
  window.agencyTrack = function (name, details) {
    if (!['whatsapp_click', 'call_click', 'generate_lead', 'enquiry_save_error', 'demo_select', 'quote_start', 'share_click'].includes(name)) return;
    if (typeof window.gtag !== 'function') return;
    var params = {send_to: measurementId, transport_type: 'beacon', page_location: location.origin + location.pathname};
    ['contact_method', 'lead_source', 'method'].forEach(function (key) {
      if (details && details[key]) params[key] = details[key];
    });
    if (new URLSearchParams(location.search).get('analytics_debug') === '1') params.debug_mode = true;
    window.gtag('event', name, params);
  };
  document.addEventListener('click', function (event) {
    var anchor = event.target.closest && event.target.closest('a[href]');
    // Links created by the visitor in the WhatsApp URL builder are not enquiries.
    if (!anchor || anchor.closest('#waResult')) return;
    var href = anchor.getAttribute('href') || '';
    var shareMethod = anchor.getAttribute('data-share-method');
    if (shareMethod === 'whatsapp' || shareMethod === 'facebook') {
      window.agencyTrack('share_click', {method:shareMethod});
      return; // Sharing a service is not an enquiry to the agency.
    }
    if (anchor.hasAttribute('data-quote-link') || anchor.hasAttribute('data-sample-quote')) {
      window.agencyTrack('quote_start',{lead_source:anchor.hasAttribute('data-sample-quote')?'portfolio':'service_page'});
    }
    var method;
    if (/^tel:/i.test(href)) method = 'call';
    else {
      try {
        var url = new URL(href, location.href);
        if (url.protocol === 'https:' && ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname)) method = 'whatsapp';
      } catch (_) { return; }
    }
    if (method) window.agencyTrack(method + '_click', {contact_method: method, lead_source: anchor.dataset.contactSource || (anchor.closest('.mbar') ? 'mobile_bar' : anchor.closest('.hdr') ? 'header' : anchor.closest('#contact') ? 'contact_section' : 'website_link')});
  }, true);
})();
