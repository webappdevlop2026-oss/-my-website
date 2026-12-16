/* Public samples only. No client records or external calls. */
(() => {
  const block = document.querySelector('[data-studio]');
  if (!block) return;
  const local = s => block.querySelector(s);
  const all = s => [...block.querySelectorAll(s)];
  const labels = {
    seo: ['SEO / Google Business','Get an SEO quote'],
    web: ['Website Design','Get a website quote'],
    app: ['Mobile App Development','Get an app quote'],
    tv: ['Smart TV / OTT App','Get a TV app quote'],
    soft: ['Admin Panel / Software','Get a software quote']
  };
  const quote = local('[data-sample-quote]');
  const service = document.getElementById('serviceSelect');
  function choose(key, clicked) {
    if (!['web','app','tv','soft'].includes(key)) key = block.dataset.start;
    all('[data-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.choice === key)));
    all('[data-sample]').forEach(panel => {panel.hidden = panel.dataset.sample !== key});
    quote.textContent = labels[key][1]+' ↗';
    quote.href = (service ? '' : 'index.html')+'?quote='+key+'#contact';
    if (service) {
      quote.setAttribute('href','#contact');
      quote.onclick = () => {
        service.value = labels[key][0];
        service.dispatchEvent(new Event('change'));
      };
    }
    if (clicked) window.agencyTrack?.('demo_select',{lead_source:key});
  }
  all('[data-choice]').forEach(button => button.addEventListener('click', () => choose(button.dataset.choice,true)));
  const params = new URLSearchParams(location.search);
  choose(params.get('demo') || block.dataset.start,false);
  if (service && Object.hasOwn(labels,params.get('quote'))) service.value = labels[params.get('quote')][0];
  const rooms = ['Pine cabin · 2 guests','Valley loft · 3 guests','Cedar suite · 4 guests'];
  let room = 0;
  local('#changeRoom').onclick = () => {
    room=(room+1)%rooms.length;
    local('#roomName').textContent=rooms[room];
  };
  all('.times button').forEach(button => button.onclick = () => {
    all('.times button').forEach(b => b.setAttribute('aria-pressed',String(b===button)));
    local('.demo-state').textContent='Visit preview · Tomorrow at '+button.textContent;
  });
  const shows = [['Hills','Afterglow'],['Trails','Wild Valley'],['Night','Blue Hour']];
  const tv=local('.channel');
  function browse(direction) {
    const i = (Number(tv.dataset.frame)+direction+shows.length)%shows.length;
    tv.dataset.frame=i;
    local('.tv-info small').textContent='Episode 0'+(i+1)+' · '+shows[i][0];
    local('.tv-info strong').textContent=shows[i][1];
  }
  all('.remote button').forEach((b,i)=>b.onclick=()=>browse(i===0?-1:1));
  tv.onkeydown=e=>{
    if (e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();browse(e.key==='ArrowLeft'?-1:1)}
  };
  let units=12;
  const adjust=all('.inventory button');
  adjust.forEach((button,i)=>button.onclick=()=>{
    units = Math.max(0,units+(i?1:-1));
    local('.inventory span').textContent=units+' in stock';
    adjust[0].disabled=units===0;
  });
})();
