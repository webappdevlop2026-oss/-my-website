(() => {
  const form = document.getElementById('contactForm');
  if (!form) return;
  const field = id => document.getElementById(id);
  const status = field('formMsg');
  const button = form.querySelector('button[type="submit"]');
  const retry = field('openDraft');
  const service = field('serviceSelect');
  const other = field('customService');
  const quoteService = {web:'Website Design',app:'Mobile App Development',soft:'Admin Panel / Software',seo:'SEO / Google Business',tv:'Smart TV / OTT App',ecommerce:'Ecommerce Website',game:'Game Development',marketing:'Digital Marketing',design:'Branding & Design',support:'Maintenance & Support',custom:'Custom Project'}[new URLSearchParams(location.search).get('quote')];
  if (quoteService) service.value = quoteService;
  let savedKey = '';
  let busy = false;
  let draftUrl = '';
  retry.addEventListener('click',()=>{
    if (!draftUrl) return;
    window.agencyTrack?.('whatsapp_click',{contact_method:'whatsapp',lead_source:'draft_retry'});
    window.location.assign(draftUrl);
  });
  function syncService(){
    const custom = service.value === 'Other Services';
    field('otherServiceBox').classList.toggle('hidden',!custom);
    other.disabled = !custom;
    other.required = custom;
  }
  function clearStatus(){
    status.textContent = '';
    retry.hidden = true;
    draftUrl = '';
  }
  function error(input,message){
    status.style.color = '#ffb9b6';
    status.textContent = message;
    input.focus();
  }
  form.addEventListener('input',clearStatus);
  service.addEventListener('change',()=>{syncService();clearStatus()});
  syncService();
  form.addEventListener('submit', async e=>{
    e.preventDefault();
    if (busy) return;
    clearStatus();
    const name = field('cfName').value.trim();
    const raw = field('cfMobile').value.trim();
    const mobile = raw.replace(/[() .-]/g,'');
    const message = field('cfMsg').value.trim();
    const budget = field('cfBudget').value;
    const timeline = field('cfTimeline').value;
    const brief = [message,budget ? 'Budget: '+budget : '',timeline ? 'Timing: '+timeline : ''].filter(Boolean).join('\n');
    const selection = service.value === 'Other Services' ? other.value.trim() : service.value;
    if (!selection) return error(service.value ? other : service,'Please choose or describe a service.');
    if (!name) return error(field('cfName'),'Please enter your name.');
    if (!/^\+?[0-9]{7,15}$/.test(mobile)) return error(field('cfMobile'),'Please enter a valid mobile number, including the country code if needed.');
    const text = [
      'Hi Chandan, I would like a quote for '+selection+'.',
      'Name: '+name, 'Mobile: '+mobile,
      brief ? 'Project: '+brief : 'Please discuss my requirements and share an estimate and timeline.'
    ].join('\n');
    const url = 'https://wa.me/917549459770?text='+encodeURIComponent(text);
    const payload = {name, mobile, service:selection, message:brief || null};
    const key = JSON.stringify(payload);
    busy = true;
    button.disabled = true;
    draftUrl = url;
    retry.hidden = false;
    status.style.color = '#bdeaff';
    status.textContent = 'Tap Send in WhatsApp to share your request. WhatsApp-এ Send চাপুন।';
    let opened=false;
    // Keep the form and a direct user-activated link if a popup is blocked.
    try {
      const win=window.open('about:blank','_blank');
      if(win){
        win.opener=null;
        win.location.replace(url);
        opened=true;
        window.agencyTrack?.('whatsapp_click',{contact_method:'whatsapp',lead_source:'enquiry_form'});
      }
      else status.textContent='Tap “Open WhatsApp” below, then press Send.';
    } catch (_) { status.textContent='Open the WhatsApp draft using the link below.'; }

    try {
      if (key===savedKey) return;
      if (!window.sb?.from) throw new Error('Storage unavailable');
      const controller = new AbortController();
      const timer = setTimeout(()=>controller.abort(),8500);
      let result;
      try {
        result=await window.sb.from('enquiries').insert(payload).abortSignal(controller.signal);
      } finally {clearTimeout(timer)}
      if (!result || result.error || !(result.status>=200 && result.status<300)) throw new Error('No confirmation');
      savedKey=key;
      window.agencyTrack?.('generate_lead',{lead_source:'enquiry_form',contact_method:'form'});
      if (draftUrl===url) status.textContent=opened?'Your enquiry was saved. Press Send in WhatsApp to start the chat.':'Your enquiry was saved. Tap Open WhatsApp below to start the chat.';
    } catch (_) {
      window.agencyTrack?.('enquiry_save_error',{lead_source:'enquiry_form'});
      if (draftUrl===url) status.textContent='Could not confirm a saved enquiry. Please send the WhatsApp message or call 9735474770.';
    } finally {
      busy=false;
      button.disabled=false;
    }
  });
})();
