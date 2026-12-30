document.addEventListener("DOMContentLoaded",()=>{
  const toggle=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
  toggle?.addEventListener("click",()=>{const open=nav.classList.toggle("open");toggle.setAttribute("aria-expanded",String(open));toggle.textContent=open?"×":"☰";});
  nav?.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");toggle?.setAttribute("aria-expanded","false");if(toggle)toggle.textContent="☰";}));
  document.querySelectorAll("[data-year]").forEach(el=>el.textContent=new Date().getFullYear());
  const form=document.querySelector("#project-form"),status=document.querySelector("#form-status");
  form?.addEventListener("submit",e=>{
    e.preventDefault();if(!form.reportValidity())return;
    const d=Object.fromEntries(new FormData(form).entries());
    const lines=["New project enquiry — Prime Podcast Edit","Name: "+d.name,"Email: "+d.email,"Service: "+d.service,"Episode duration: "+(d.duration||"Not specified"),"Deliverables: "+(d.deliverables||"Not specified"),"Project details: "+(d.message||"Not provided")];
    status.textContent="Opening WhatsApp with your project details. Review the message and press Send.";
    window.open("https://wa.me/918302697272?text="+encodeURIComponent(lines.join("\n")),"_blank","noopener,noreferrer");
  });
  const params=new URLSearchParams(location.search),packageName=params.get("package"),serviceType=params.get("type");
  const service=document.querySelector("#service");
  if(service&&packageName){service.value="Package enquiry";const details=document.querySelector("#deliverables");if(details)details.value=packageName+" package";}
  if(service&&serviceType==="Membership")service.value="Membership / recurring editing";
});


/* Accessible scroll-reveal motion */
document.addEventListener("DOMContentLoaded",()=>{
  const targets=document.querySelectorAll("main section, .service-card, .detail-card, .work-card, .package-card, .process-grid article, .membership-band, .contact-method, .note-panel");
  targets.forEach((el,i)=>{
    if(el.classList.contains("hero"))return;
    el.classList.add("reveal");
    if(i%4===1)el.dataset.revealDelay="1";
    else if(i%4===2)el.dataset.revealDelay="2";
    else if(i%4===3)el.dataset.revealDelay="3";
  });
  if(!("IntersectionObserver" in window)){targets.forEach(el=>el.classList.add("is-visible"));return;}
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    });
  },{threshold:.12,rootMargin:"0px 0px -35px 0px"});
  targets.forEach(el=>observer.observe(el));
});


/* Privacy-light page view counter: stores a random session token only, not visitor identity. */
(() => {
  const endpoint = 'https://ttjgcvzijqjkybyjxtxt.supabase.co/rest/v1/page_views';
  const anonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR0amdjdnppanFqa3lieWp4dHh0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1ODM5MzcsImV4cCI6MjExNDE1OTkzN30.rSNxtk5IuR6lxuAvV7gc00dScxLTxoNuBVAuku64Wv0';
  try {
    let sid = localStorage.getItem('ppe_analytics_session');
    if (!sid) { sid = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2)); localStorage.setItem('ppe_analytics_session', sid); }
    fetch(endpoint, {method:'POST',headers:{apikey:anonKey,Authorization:'Bearer '+anonKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({page_path:location.pathname,referrer:document.referrer||null,session_id:sid}),keepalive:true}).catch(()=>{});
  } catch (_) {}
})();
