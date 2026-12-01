// 啟用前，請先依 camp-traffic.gs 說明部署接收程式。
(() => {
  const endpoint = document.currentScript.dataset.endpoint;
  if (!endpoint) return;
  try {
    const query = new URLSearchParams(location.search);
    const id = () => crypto.randomUUID();
    function stored(storage,key) {
      let value = storage.getItem(key);
      if (!value) { value = id(); storage.setItem(key,value); }
      return value;
    }
    const visitor = stored(localStorage,'camp1226_visitor_id');
    const session = stored(sessionStorage,'camp1226_session_id');
    const ua = navigator.userAgent;
    let referrer = '';
    if (document.referrer) referrer = new URL(document.referrer).origin;
    const common = {action:'campTraffic1226', visitor,session, page:location.origin+location.pathname,referrer,agent:ua,device:/iPad|Tablet|Android(?!.*Mobile)/i.test(ua)?'tablet':/Mobi/i.test(ua)?'mobile':'desktop'};
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid']) common[key]=query.get(key)||'';
    const pending=[];
    let ready=false;
    function send(event,detail) {
      const body = new URLSearchParams({...common,event,detail,id:id(),time:new Date().toISOString()});
      if(!ready) { if(pending.length<20) pending.push(body); return; }
      deliver(body);
    }
    function deliver(body) {
      fetch(endpoint,{method:'POST',mode:'no-cors',keepalive:true,body}).catch(()=>{});
    }
    window.campTrafficReady1226 = enabled => {
      if(enabled === true) { ready=true; pending.splice(0).forEach(deliver); }
    };
    const probe=document.createElement('script');
    probe.src=endpoint+'?action=campTrafficReady1226&callback=campTrafficReady1226';
    document.head.appendChild(probe);
    send('page_view',location.pathname.endsWith('quiz.html')?'互動入口':'活動介紹');
    document.addEventListener('click',e=>{
      const link=e.target.closest('a[href]');
      if (link && new URL(link.href,location.href).hash==='#signup') send('registration_click','前往報名');
    },true);
    const form=document.querySelector('#signupForm');
    if(form) form.addEventListener('input',()=>send('form_start','首次填寫'),{once:true});
  } catch (_) { /* 統計失敗時，家長仍可使用報名頁。 */ }
})();
