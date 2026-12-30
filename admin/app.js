const SUPABASE_URL='https://ttjgcvzijqjkybyjxtxt.supabase.co';
const SUPABASE_KEY='sb_publishable_R2Q7aU0qFiLOMnPgZuX9tw_BRV-Cvky';
const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const titles={overview:'Overview',inquiries:'Inquiries',portfolio:'Our Work',packages:'Packages',payments:'Payments',settings:'Website Settings'};
let current='overview',user=null;
function message(t){$('#login-message').textContent=t}
async function init(){
 const {data:{session}}=await db.auth.getSession();
 if(session) await enter(session.user);
}
async function enter(u){
 user=u;
 const {data:admin,error}=await db.from('admin_users').select('user_id,active').eq('user_id',u.id).maybeSingle();
 if(error||!admin||!admin.active){
   await db.auth.signOut();
   $('#login-screen').hidden=false;
   message('Your GitHub account is signed in but is not yet authorised. Share this User ID with the site owner to grant admin access: '+u.id);
   return;
 }
 $('#login-screen').hidden=true;$('#app-shell').hidden=false;$('#admin-email').textContent=u.email||'Administrator';
 await show('overview');
}
$('#github-login').addEventListener('click',async()=>{
 message('Redirecting to GitHub…');
 const {error}=await db.auth.signInWithOAuth({provider:'github',options:{redirectTo:location.href}});
 if(error) message(error.message);
});
$('#signout').addEventListener('click',()=>db.auth.signOut().then(()=>location.reload()));
db.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_IN'&&session) enter(session.user)});
async function rows(table,order='created_at'){const {data,error}=await db.from(table).select('*').order(order,{ascending:false});if(error)throw error;return data||[]}
function tableView(headers,items,render){return '<div class="table-wrap"><table><thead><tr>'+headers.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+ (items.length?items.map(render).join(''):'<tr><td colspan="'+headers.length+'" class="muted">No records yet.</td></tr>')+'</tbody></table></div>'}
function form(fields,submitLabel='Save changes'){return '<form class="data-form" id="data-form">'+fields.map(f=>'<label>'+f.label+(f.type==='textarea'?'<textarea name="'+f.name+'" '+(f.required?'required':'')+' placeholder="'+(f.placeholder||'')+'">'+(f.value||'')+'</textarea>':'<input name="'+f.name+'" type="'+(f.type||'text')+'" value="'+(f.value??'')+'" '+(f.required?'required':'')+' placeholder="'+(f.placeholder||'')+'">')+'</label>').join('')+'<button class="primary-btn" type="submit">'+submitLabel+'</button><span id="form-message" class="form-message"></span></form>'}
function heading(title,sub,action=''){return '<div class="section-head"><div><p class="eyebrow">MANAGEMENT</p><h2>'+title+'</h2><p class="muted">'+sub+'</p></div>'+action+'</div>'}
async function show(name){
 current=name;$('#page-title').textContent=titles[name]||'Overview';document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===name));
 const v=$('#view');v.innerHTML='<p class="muted">Loading…</p>';
 try{
 if(name==='overview'){
  const [inq,pay,work,views]=await Promise.all([rows('inquiries'),rows('payments'),rows('portfolio_items'),db.from('page_views').select('id,viewed_at',{count:'exact',head:true})]);
  const paid=pay.filter(x=>x.status==='paid').reduce((a,x)=>a+Number(x.amount),0);
  v.innerHTML='<div class="welcome"><div><p class="eyebrow">YOUR BUSINESS AT A GLANCE</p><h2>Good to see you.</h2><p>Manage your website, enquiries and business records from one place.</p></div><span class="welcome-icon">P.</span></div><div class="stats">'+[['Total page views',views.count??0],['New inquiries',inq.filter(x=>x.status==='new').length],['Payments received','₹'+paid.toLocaleString('en-IN')],['Portfolio items',work.length]].map(x=>'<article class="stat"><span>'+x[0]+'</span><strong>'+x[1]+'</strong><small>Live database records</small></article>').join('')+'</div>'+heading('Recent inquiries','Latest customer requests')+tableView(['Name','Service','Status','Received'],inq.slice(0,5),x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.service)+'</td><td>'+esc(x.status)+'</td><td>'+new Date(x.created_at).toLocaleDateString()+'</td></tr>');
 } else if(name==='inquiries'){
  const data=await rows('inquiries');v.innerHTML=heading('Customer inquiries','Review messages and update follow-up status')+tableView(['Customer','Contact','Service','Message','Status','Date'],data,x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.email||x.phone)+'</td><td>'+esc(x.service)+'</td><td>'+esc(x.message)+'</td><td><select data-status="'+x.id+'">'+['new','contacted','in_progress','closed'].map(s=>'<option '+(s===x.status?'selected':'')+'>'+s+'</option>').join('')+'</select></td><td>'+new Date(x.created_at).toLocaleDateString()+'</td></tr>');
  v.querySelectorAll('[data-status]').forEach(el=>el.addEventListener('change',async()=>{const {error}=await db.from('inquiries').update({status:el.value}).eq('id',el.dataset.status);if(error)alert(error.message)}));
 } else if(name==='portfolio'){
  const data=await rows('portfolio_items');v.innerHTML=heading('Portfolio videos','Add YouTube or Instagram links; only published items are public.')+form([{name:'title',label:'Project title',required:true},{name:'platform',label:'Platform (youtube / instagram / other)',required:true,placeholder:'youtube'},{name:'video_url',label:'Video URL',required:true},{name:'embed_url',label:'Embed URL (optional)'},{name:'description',label:'Description',type:'textarea'}],'Add portfolio item')+tableView(['Title','Platform','URL','Published','Action'],data,x=>'<tr><td>'+esc(x.title)+'</td><td>'+esc(x.platform)+'</td><td><a href="'+esc(x.video_url)+'" target="_blank" rel="noopener">Open link ↗</a></td><td>'+x.published+'</td><td><button data-publish="'+x.id+'" data-value="'+(!x.published)+'">'+(x.published?'Unpublish':'Publish')+'</button> <button data-delete="'+x.id+'">Delete</button></td></tr>');
  $('#data-form').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const {error}=await db.from('portfolio_items').insert({...d,published:false});$('#form-message').textContent=error?.message||'Saved. Refreshing…';if(!error)show(name)};
  bindDelete('portfolio_items');v.querySelectorAll('[data-publish]').forEach(b=>b.onclick=async()=>{await db.from('portfolio_items').update({published:b.dataset.value==='true'}).eq('id',b.dataset.publish);show(name)});
 } else if(name==='packages'){
  const data=await rows('packages','sort_order');v.innerHTML=heading('Packages & pricing','Update the offers displayed to visitors.')+form([{name:'name',label:'Package name',required:true},{name:'price',label:'Numeric price (leave blank for custom quote)',type:'number'},{name:'price_label',label:'Price label',placeholder:'₹5,999 / Custom Quote'},{name:'billing_unit',label:'Billing unit',value:'per episode'},{name:'description',label:'Description',type:'textarea'}],'Add package')+tableView(['Package','Price','Visibility','Action'],data,x=>'<tr><td>'+esc(x.name)+'</td><td>'+esc(x.price_label||x.price||'Custom')+'</td><td>'+x.published+'</td><td><button data-publish="'+x.id+'" data-value="'+(!x.published)+'">'+(x.published?'Hide':'Publish')+'</button> <button data-delete="'+x.id+'">Delete</button></td></tr>');
  $('#data-form').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));d.price=d.price?Number(d.price):null;const {error}=await db.from('packages').insert({...d,features:[],published:false});$('#form-message').textContent=error?.message||'Saved';if(!error)show(name)};
  bindDelete('packages');v.querySelectorAll('[data-publish]').forEach(b=>b.onclick=async()=>{await db.from('packages').update({published:b.dataset.value==='true'}).eq('id',b.dataset.publish);show(name)});
 } else if(name==='payments'){
  const data=await rows('payments');v.innerHTML=heading('Payment records','Manual tracking only. No payment gateway is connected.')+form([{name:'client_name',label:'Client name',required:true},{name:'amount',label:'Amount (₹)',type:'number',required:true},{name:'payment_date',label:'Payment date',type:'date'},{name:'status',label:'Status (paid / pending / overdue)',value:'pending'},{name:'method',label:'Payment method'},{name:'notes',label:'Notes',type:'textarea'}],'Add payment record')+tableView(['Client','Amount','Date','Status','Notes','Action'],data,x=>'<tr><td>'+esc(x.client_name)+'</td><td>₹'+Number(x.amount).toLocaleString('en-IN')+'</td><td>'+esc(x.payment_date)+'</td><td>'+esc(x.status)+'</td><td>'+esc(x.notes)+'</td><td><button data-delete="'+x.id+'">Delete</button></td></tr>');
  $('#data-form').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));d.amount=Number(d.amount);const {error}=await db.from('payments').insert(d);$('#form-message').textContent=error?.message||'Saved';if(!error)show(name)};bindDelete('payments');
 } else if(name==='settings'){
  const {data,error}=await db.from('site_settings').select('*').eq('key','contact').maybeSingle();if(error)throw error;const c=data?.value||{};v.innerHTML=heading('Website settings','Edit public contact details saved in the database.')+form([{name:'email',label:'Business email',value:c.email||'primepodcastedit@gmail.com'},{name:'instagram',label:'Instagram',value:c.instagram||'@prime_podcast_edit'},{name:'whatsapp1',label:'WhatsApp number 1',value:c.whatsapp?.[0]||'+91 83026 97272'},{name:'whatsapp2',label:'WhatsApp number 2',value:c.whatsapp?.[1]||'+91 80023 59828'}],'Save settings');
  $('#data-form').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));const {error}=await db.from('site_settings').upsert({key:'contact',value:{email:d.email,instagram:d.instagram,whatsapp:[d.whatsapp1,d.whatsapp2]}});$('#form-message').textContent=error?.message||'Settings saved to database.'};
 }
 }catch(e){v.innerHTML='<div class="empty-panel"><h2>Could not load this section</h2><p>'+esc(e.message)+'</p></div>'}
}
function bindDelete(table){$('#view').querySelectorAll('[data-delete]').forEach(b=>b.onclick=async()=>{if(!confirm('Delete this record permanently?'))return;const {error}=await db.from(table).delete().eq('id',b.dataset.delete);if(error)alert(error.message);else show(current)})}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)));
init();
