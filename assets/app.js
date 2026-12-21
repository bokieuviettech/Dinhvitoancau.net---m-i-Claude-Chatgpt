{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const PR=window.VT_PRODUCTS||[], LK=window.VT_LINKS||{}, CFG=window.VT_CONFIG||{};
const byId=id=>PR.find(p=>p.id===id);
const vnd=n=>n.toLocaleString('vi-VN')+'đ';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const track=(ev,data)=>{try{window.dataLayer.push(Object.assign({event:ev},data||{}));if(window.gtag)gtag('event',ev,data||{});if(window.fbq&&ev==='generate_lead')fbq('track','Lead')}catch(e){}};

/* header + drawer */
const hdr=$('#hdr');addEventListener('scroll',()=>hdr&&hdr.classList.toggle('scrolled',scrollY>8),{passive:true});
const dr=$('#drawer');
$$('[data-open-drawer]').forEach(b=>b.onclick=()=>{dr.classList.add('open');dr.setAttribute('aria-hidden','false')});
const closeDr=()=>{dr.classList.remove('open');dr.setAttribute('aria-hidden','true')};
$$('[data-close-drawer]').forEach(b=>b.onclick=closeDr);
dr&&dr.addEventListener('click',e=>{if(e.target===dr)closeDr()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDr();$('#filters')&&$('#filters').classList.remove('open')}});
$$('[data-ev]').forEach(a=>a.addEventListener('click',()=>track(a.dataset.ev)));

/* reveal */

if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -40px 0px'});
  $$('.reveal').forEach((el,i)=>{const r=el.getBoundingClientRect();if(r.top<innerHeight)el.classList.add('in');else{el.style.transitionDelay=(i%4)*60+'ms';io.observe(el)}});
}else $$('.reveal').forEach(el=>el.classList.add('in'));
if(matchMedia('(prefers-reduced-motion: reduce)').matches)$$('svg').forEach(s=>s.pauseAnimations&&s.pauseAnimations());

/* home tabs */
const hg=$('#homeGrid');
if(hg){const show=k=>{let n=0;$$('.card',hg).forEach(c=>{const ok=k==='best'?c.dataset.best==='1':c.dataset.cats.split(' ').includes(k);const vis=ok&&n<8;c.hidden=!vis;if(vis){n++;c.classList.add('in')}})};
  $$('.tabs button').forEach(b=>b.onclick=()=>{$$('.tabs button').forEach(x=>x.setAttribute('aria-selected','false'));b.setAttribute('aria-selected','true');show(b.dataset.tab)});show('best');}

/* cart */
const getCart=()=>store.get('vt_cart',[]), setCart=c=>{store.set('vt_cart',c);badge()};
const badge=()=>{const n=getCart().reduce((a,b)=>a+b.q,0);$$('[data-cart-count]').forEach(e=>e.textContent=n||'')};badge();
const toast=(msg)=>{let t=$('#vtToast');if(!t){t=document.createElement('div');t.id='vtToast';t.style.cssText='position:fixed;left:50%;top:84px;transform:translateX(-50%);z-index:99;background:#0B1F44;color:#fff;padding:12px 18px;border-radius:12px;font-weight:600;box-shadow:0 12px 30px rgba(0,0,0,.25);transition:opacity .3s;max-width:calc(100vw - 32px)';document.body.appendChild(t)}t.textContent=msg;t.style.opacity=1;clearTimeout(t._h);t._h=setTimeout(()=>t.style.opacity=0,2200)};
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-add]');if(a){e.preventDefault();const id=a.dataset.add;let q=1;if(a.hasAttribute('data-useqty')){q=Math.max(1,parseInt(($('#qty')||{}).value)||1)}
    const c=getCart();const it=c.find(x=>x.id===id);if(it)it.q+=q;else c.push({id,q});setCart(c);const p=byId(id);track('add_to_cart',{item:id,value:p?p.price*q:0});
    if(a.dataset.go){location.href=LK.cart}else toast('Đã thêm '+(p?p.model:'')+' vào giỏ hàng')}
  const qb=e.target.closest('[data-qty]');if(qb){const i=$('#qty');i.value=Math.max(1,(parseInt(i.value)||1)+parseInt(qb.dataset.qty))}
  const cb=e.target.closest('[data-cmp]');if(cb){e.preventDefault();toggleCmp(cb.dataset.cmp)}
  if(e.target.closest('[data-cmp-clear]')){store.set('vt_cmp',[]);syncCmp()}
  if(e.target.closest('[data-open-filters]'))$('#filters').classList.add('open');
  if(e.target.closest('[data-close-filters]'))$('#filters').classList.remove('open');
});
const ci=$('#cartItems');
const renderCart=()=>{if(!ci)return;const c=getCart().filter(x=>byId(x.id));
  if(!c.length){ci.innerHTML='<div class="empty" style="border:0">Giỏ hàng đang trống. <a href="'+esc(LK.compare.replace('so-sanh','san-pham'))+'">Xem sản phẩm →</a></div>';$('#cartSum').innerHTML='';return}
  ci.innerHTML=c.map(x=>{const p=byId(x.id);return '<div class="ci"><a class="im" href="'+esc(p.url)+'">'+p.img+'</a><div><h3><a href="'+esc(p.url)+'">'+esc(p.name)+'</a></h3><div class="qty"><button data-cq="-1" data-id="'+p.id+'" aria-label="Giảm">−</button><input value="'+x.q+'" readonly aria-label="Số lượng"><button data-cq="1" data-id="'+p.id+'" aria-label="Tăng">+</button></div> <button class="rm" data-rm="'+p.id+'">Xóa</button></div><div><b class="num" style="color:var(--orange);font-size:18px">'+vnd(p.price*x.q)+'</b></div></div>'}).join('');
  const t=c.reduce((a,x)=>a+byId(x.id).price*x.q,0);
  $('#cartSum').innerHTML='<div class="sum"><span>Tạm tính</span><b class="num">'+vnd(t)+'</b></div><div class="sum"><span>Lắp đặt tại Hà Nội, TP.HCM</span><b style="color:var(--ok)">Miễn phí*</b></div><div class="sum total"><span>Tổng cộng</span><b class="num">'+vnd(t)+'</b></div><p style="font-size:13px;color:var(--mute)">*Áp dụng với thiết bị định vị. Phí giao hàng tỉnh (nếu có) được báo khi xác nhận đơn.</p>'};
if(ci){renderCart();ci.addEventListener('click',e=>{const b=e.target.closest('[data-cq]'),r=e.target.closest('[data-rm]');let c=getCart();
  if(b){const it=c.find(x=>x.id===b.dataset.id);it.q=Math.max(1,it.q+parseInt(b.dataset.cq));setCart(c);renderCart()}
  if(r){setCart(c.filter(x=>x.id!==r.dataset.rm));renderCart()}})}

/* compare */
const getCmp=()=>store.get('vt_cmp',[]);
function toggleCmp(id){let c=getCmp();if(c.includes(id))c=c.filter(x=>x!==id);else{if(c.length>=4){toast('Chỉ so sánh tối đa 4 sản phẩm');return}c.push(id)}store.set('vt_cmp',c);syncCmp()}
function syncCmp(){const c=getCmp();$$('[data-cmp]').forEach(b=>b.classList.toggle('on',c.includes(b.dataset.cmp)));$$('[data-cmp-count]').forEach(e=>e.textContent=c.length);const bar=$('#cmpBar');if(bar)bar.classList.toggle('show',c.length>0&&!$('#cmpOut'))}
syncCmp();
const co=$('#cmpOut');
if(co){const sels=$$('[data-cmp-sel]');let ids=getCmp();if(ids.length<2)ids=['vt02s-pro','r56l','a9-mini','dv4g'];sels.forEach((s,i)=>s.value=ids[i]||'');
  const draw=()=>{const ps=sels.map(s=>byId(s.value)).filter(Boolean);store.set('vt_cmp',ps.map(p=>p.id));
    if(!ps.length){co.innerHTML='<div class="empty">Chọn ít nhất 1 sản phẩm ở trên để so sánh.</div>';return}
    const y='<span class="yes">✓</span>',n='<span class="no">—</span>';
    const rows=[['Dùng cho',p=>esc(p.use)],['Kết nối',p=>esc(p.conn)],['Nguồn điện',p=>esc(p.power)],['Cách lắp',p=>p.kind==='obd'?'Cắm cổng OBD, tự lắp':p.kind==='puck'?'Đặt/giấu bất kỳ đâu':'Kỹ thuật viên lắp'],['Hợp chuẩn GSHT (làm phù hiệu)',p=>p.gsht?y:n],['Quà tặng SIM 4G 12 tháng',p=>p.gift?y:n],['Giá',p=>'<span class="pr">'+vnd(p.price)+'</span>']];
    co.innerHTML='<div class="tbl-wrap"><table class="tb"><thead><tr><th>Tiêu chí</th>'+ps.map((p,i)=>'<th class="'+(i?'':'hl')+'"><a style="color:#fff" href="'+esc(p.url)+'">'+esc(p.model)+'</a></th>').join('')+'</tr></thead><tbody><tr><th>Hình</th>'+ps.map(p=>'<td><div style="width:96px;height:96px;background:var(--ice);border-radius:12px;padding:6px">'+p.img+'</div></td>').join('')+'</tr>'+rows.map(([l,f])=>'<tr><th>'+l+'</th>'+ps.map((p,i)=>'<td class="'+(i?'':'hl')+'">'+f(p)+'</td>').join('')+'</tr>').join('')+'<tr><th></th>'+ps.map(p=>'<td><button class="btn btn-hot btn-sm" data-add="'+p.id+'" data-go="1">Mua ngay</button></td>').join('')+'</tr></tbody></table></div><p class="swipe">← Vuốt ngang để xem thêm →</p>'};
  sels.forEach(s=>s.onchange=draw);draw();track('compare_open')}

/* listing filters */
const lg=$('#listGrid');
if(lg){const cards=$$('.card',lg),q=$('#q'),sort=$('#sort'),cnt=$('#count'),empty=$('#empty');
  try{const u=new URLSearchParams(location.search).get('q');if(u)q.value=u}catch(e){}
  const apply=()=>{const cats=$$('[name=f_cat]:checked').map(i=>i.value),pw=$$('[name=f_power]:checked').map(i=>i.value),br=$$('[name=f_brand]:checked').map(i=>i.value),kd=$$('[name=f_kind]:checked').map(i=>i.value),pv=(($('[name=f_price]:checked')||{}).value||''),gs=($('[name=f_gsht]')||{}).checked,t=(q.value||'').trim().toLowerCase();let n=0;
    const lo=pv?+pv.split('-')[0]:0,hi=pv?+pv.split('-')[1]:0;
    cards.forEach(c=>{const p=+c.dataset.price;let ok=(!cats.length||cats.some(x=>c.dataset.cats.split(' ').includes(x)))&&(!pw.length||(c.dataset.kind!=='cam'&&c.dataset.kind!=='mirror'&&pw.includes(c.dataset.power)))&&(!br.length||br.includes(c.dataset.brand))&&(!kd.length||kd.includes(c.dataset.kind))&&(!gs||c.dataset.gsht==='1')&&(!t||c.dataset.name.includes(t));
      if(pv)ok=ok&&p>=lo&&(!hi||p<hi);c.hidden=!ok;if(ok){n++;c.classList.add('in')}});
    const s=sort.value;cards.slice().sort((a,b)=>s==='asc'?a.dataset.price-b.dataset.price:s==='desc'?b.dataset.price-a.dataset.price:a.dataset.order-b.dataset.order).forEach(c=>lg.appendChild(c));
    cnt.textContent=n+' sản phẩm';empty.hidden=n>0};
  $$('#filters input').forEach(i=>i.onchange=apply);q.oninput=apply;sort.onchange=apply;apply()}

/* forms */
const phoneOk=v=>/^(0|\+84)(3|5|7|8|9)\d{8}$/.test(v.replace(/[\s.\-]/g,''));
$$('form[data-lead]').forEach(f=>{
  f.addEventListener('submit',async e=>{e.preventDefault();let ok=true;
    $$('.fld',f).forEach(fl=>{const inp=$('input,select,textarea',fl);if(!inp)return;let bad=false;
      if(inp.type==='radio'){bad=inp.required&&!$('input:checked',fl)}else if(inp.required){bad=!inp.value.trim()}
      if(!bad&&inp.hasAttribute('data-phone'))bad=!phoneOk(inp.value);fl.classList.toggle('bad',bad);if(bad&&ok){ok=false;inp.focus()}});
    const ag=$('[name=dong_y]',f);if(ag&&!ag.checked){ok=false;ag.focus()}
    if(!ok)return;if($('[name=website]',f).value)return;
    const fd=new FormData(f),d={loai:f.dataset.lead,trang:location.pathname,thoi_gian:new Date().toLocaleString('vi-VN')};
    for(const [k,v] of fd.entries()){if(k==='website')continue;d[k]=d[k]?d[k]+', '+v:v}
    if(f.dataset.lead==='don-hang'){const c=getCart().filter(x=>byId(x.id));if(!c.length){toast('Giỏ hàng đang trống');return}d.san_pham=c.map(x=>byId(x.id).model+' x'+x.q).join('; ');d.tong_tien=c.reduce((a,x)=>a+byId(x.id).price*x.q,0)}
    try{const u=new URLSearchParams(location.search);['utm_source','utm_medium','utm_campaign'].forEach(k=>{if(u.get(k))d[k]=u.get(k)})}catch(e){}
    const msg=$('.form-msg',f),btn=$('button[type=submit]',f);
    if(CFG.LEAD_ENDPOINT){btn.disabled=true;btn.textContent='Đang gửi…';
      try{await fetch(CFG.LEAD_ENDPOINT,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d)});
        msg.className='form-msg ok';msg.innerHTML='<b>Cảm ơn anh/chị!</b> Viettech đã nhận thông tin và sẽ gọi lại sớm. Cần gấp, gọi <a href="tel:'+LK.tel+'">'+LK.hotline+'</a>.';msg.hidden=false;track(d.loai==='don-hang'?'purchase':'generate_lead',{form:d.loai});f.reset();if(d.loai==='don-hang'){setCart([]);renderCart()}}
      catch(err){msg.className='form-msg info';msg.innerHTML='Chưa gửi được do lỗi mạng. Anh/chị vui lòng gọi <a href="tel:'+LK.tel+'"><b>'+LK.hotline+'</b></a> hoặc <a href="'+LK.zalo+'" target="_blank" rel="noopener">nhắn Zalo</a>.';msg.hidden=false}
      btn.disabled=false;btn.textContent='Gửi lại'}
    else{msg.className='form-msg info';msg.innerHTML='Form đang chờ kết nối hệ thống nhận thông tin. Để được tư vấn ngay, anh/chị gọi <a href="tel:'+LK.tel+'"><b>'+LK.hotline+'</b></a> hoặc <a href="'+LK.zalo+'" target="_blank" rel="noopener"><b>nhắn Zalo</b></a>.';msg.hidden=false}
  });
  $$('input,select,textarea',f).forEach(i=>i.addEventListener('input',()=>{const fl=i.closest('.fld');fl&&fl.classList.remove('bad')}));
});

/* quiz */
const qb=$('#qBody');
if(qb){const Q=[
  {k:'xe',t:'Anh/chị cần định vị cho loại xe nào?',o:[['xemay','Xe máy','Xe số, xe ga, xe điện'],['oto','Ô tô cá nhân','Xe gia đình, xe con'],['kd','Xe kinh doanh vận tải','Taxi, xe hợp đồng, tải, khách'],['tai','Tài sản / hàng hóa','Container, máy móc, hàng hóa']]},
  {k:'md',t:'Mục đích chính là gì?',o:[['trom','Chống trộm','Biết vị trí khi xe bị mất'],['ql','Quản lý, theo dõi','Xem hành trình, quãng đường'],['thue','Cho thuê xe','Kiểm soát xe khi khách thuê'],['ph','Làm phù hiệu','Cần thiết bị hợp chuẩn']]},
  {k:'lap',t:'Anh/chị muốn lắp kiểu nào?',o:[['day','Có dây, chạy liên tục','Kỹ thuật viên đấu nguồn xe'],['obd','Tự cắm, không đấu dây','Cắm cổng OBD ô tô'],['pin','Không dây, giấu kín','Dùng pin, đặt ở đâu cũng được'],['any','Chưa rõ, nhờ tư vấn','Viettech chọn giúp']]},
  {k:'ns',t:'Ngân sách cho mỗi xe?',o:[['1','Dưới 1,5 triệu','Tiết kiệm'],['2','1,5 – 2 triệu','Cân bằng'],['3','Trên 2 triệu','Cao cấp'],['0','Chưa xác định','Xem gợi ý tốt nhất']]}];
  const icons={xemay:'bike',oto:'car',kd:'truck',tai:'battery'};let step=0,ans={};
  const pick=()=>{let ids;
    if(ans.xe==='kd'||ans.md==='ph')ids=['dv4g','xt35'];
    else if(ans.md==='thue')ids=['vt02s-pro','a9-mini'];
    else if(ans.xe==='tai'||ans.lap==='pin')ids=ans.ns==='3'?['at4','vt03d']:['a9-mini','vt03d'];
    else if(ans.lap==='obd'&&ans.xe!=='xemay')ids=['r56l','vt02s-pro'];
    else if(ans.xe==='xemay')ids=ans.ns==='2'||ans.ns==='3'?['s09a-xm','vt02s-pro']:['vt02s-pro','r12l'];
    else ids=ans.ns==='2'||ans.ns==='3'?['s09a-pro','r56l']:['vt02s-pro','r12l'];const r=ids.map(byId).filter(Boolean);return r.length?r:(window.VT_PRODUCTS||[]).slice(0,2)};
  const why=p=>p.kind==='obd'?'Cắm cổng OBD, tự lắp trong 1 phút, không đấu điện xe.':p.kind==='puck'?'Dùng pin, giấu kín, khó bị phát hiện.':p.gsht?'Hợp chuẩn giám sát hành trình, dùng để làm phù hiệu.':'Đấu nguồn xe, chạy liên tục, giá tốt.';
  const render=()=>{$('#qBar').style.width=((step+1)/(Q.length+1)*100)+'%';
    if(step<Q.length){const s=Q[step];qb.innerHTML='<div class="q-step"><small>Câu '+(step+1)+'/'+Q.length+'</small><h2 style="margin-top:6px">'+s.t+'</h2><div class="opts">'+s.o.map(o=>'<button type="button" class="opt'+(ans[s.k]===o[0]?' sel':'')+'" data-v="'+o[0]+'"><span>'+o[1]+'<small>'+o[2]+'</small></span></button>').join('')+'</div><div class="q-nav">'+(step?'<button class="btn btn-line btn-sm" data-back>← Quay lại</button>':'<span></span>')+'<span style="color:var(--mute);font-size:14px;align-self:center">Chọn 1 đáp án để tiếp tục</span></div></div>'}
    else{const ps=pick();track('quiz_complete',ans);qb.innerHTML='<small style="color:var(--teal);font-weight:700">Kết quả gợi ý</small><h2 style="margin-top:6px">Thiết bị phù hợp với anh/chị</h2><div class="result-cards">'+ps.map((p,i)=>'<div class="card in" style="flex-direction:row;align-items:center;gap:12px;padding:12px">'+(i?'':'<span class="badge">Phù hợp nhất</span>')+'<a class="img" href="'+esc(p.url)+'" style="width:110px;flex:none;border-radius:14px">'+p.img+'</a><div><h3 style="min-height:0;font-size:16px"><a href="'+esc(p.url)+'">'+esc(p.name)+'</a></h3><p style="font-size:14px;color:var(--mute);margin:4px 0">'+why(p)+'</p><div class="price"><b>'+vnd(p.price)+'</b></div></div></div>').join('')+'</div><div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn btn-hot" data-add="'+ps[0].id+'" data-go="1">Mua '+esc(ps[0].model)+'</button><a class="btn btn-blue" href="tel:'+LK.tel+'">Gọi tư vấn '+LK.hotline+'</a><button class="btn btn-line" data-restart>Làm lại</button></div>'}};
  qb.addEventListener('click',e=>{const o=e.target.closest('.opt');if(o){ans[Q[step].k]=o.dataset.v;step++;render()}if(e.target.closest('[data-back]')){step--;render()}if(e.target.closest('[data-restart]')){step=0;ans={};render()}});render()}
}

/* ===== bổ sung giao diện 2026-12 ===== */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const PR=window.VT_PRODUCTS||[], LK=window.VT_LINKS||{};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const vnd=n=>n.toLocaleString('vi-VN')+'đ';
const fold=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d');
/* tìm kiếm gợi ý trên header */
const q=$('#hdrQ'),sg=$('#sugg');
if(q&&sg){let idx=-1;
  const run=()=>{const t=fold(q.value.trim());idx=-1;if(t.length<1){sg.hidden=true;return}
    const words=t.split(/\s+/);const hits=PR.filter(p=>{const h=fold(p.name+' '+p.model+' '+(p.cats||[]).join(' '));return words.every(w=>h.includes(w))}).slice(0,6);
    const all=(LK.products||'/san-pham')+'?q='+encodeURIComponent(q.value.trim());
    sg.innerHTML=hits.length?hits.map(p=>'<a href="'+esc(p.url)+'"><span class="th">'+p.img+'</span><span><b>'+esc(p.name)+'</b><em>'+vnd(p.price)+'</em></span></a>').join('')+'<a class="all" href="'+esc(all)+'">Xem tất cả kết quả</a>':'<div class="none">Không thấy sản phẩm phù hợp. Gọi <a href="tel:'+esc(LK.tel)+'">'+esc(LK.hotline)+'</a> để được tư vấn.</div>';
    sg.hidden=false};
  q.addEventListener('input',run);q.addEventListener('focus',run);
  q.addEventListener('keydown',e=>{const it=$$('a',sg);if(!it.length||sg.hidden)return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();idx=(idx+(e.key==='ArrowDown'?1:-1)+it.length)%it.length;it.forEach((a,i)=>a.classList.toggle('on',i===idx))}
    else if(e.key==='Enter'&&idx>=0){e.preventDefault();location.href=it[idx].href}else if(e.key==='Escape'){sg.hidden=true}});
  document.addEventListener('click',e=>{if(!e.target.closest('.search'))sg.hidden=true});}
/* nút tìm trên mobile */
$$('[data-search-toggle]').forEach(b=>b.addEventListener('click',()=>{const h=$('#hdr');h.classList.toggle('show-search');if(h.classList.contains('show-search')&&q)q.focus()}));
/* menu danh mục: chạm để mở trên màn hình cảm ứng */
$$('.menu .all-btn').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();b.parentElement.classList.toggle('open')}));
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))$$('.menu>li.open').forEach(l=>l.classList.remove('open'))});
/* thư viện ảnh sản phẩm */
const gm=$('#gMain');
if(gm){$$('[data-gal]').forEach(b=>b.addEventListener('click',()=>{const im=$('img',gm);if(im){im.src=b.dataset.gal}$$('[data-gal]').forEach(x=>x.classList.toggle('on',x===b))}));}
}

/* tin tức: tìm kiếm + lọc chuyên mục; mô tả dài: xem thêm */
{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const pg=$('#postGrid');
if(pg){const q=$('#postQ'),cnt=$('#postCount'),em=$('#postEmpty');
  const run=()=>{const t=(q.value||'').trim().toLowerCase(),c=decodeURIComponent(location.hash.slice(1));let n=0;
    $$('.post',pg).forEach(a=>{const ok=(!t||a.dataset.q.includes(t))&&(!c||a.dataset.cat===c);a.hidden=!ok;if(ok)n++});cnt.textContent=n+' bài viết';em.hidden=n>0;
    $$('[data-post-cat]').forEach(a=>a.classList.toggle('on',a.dataset.postCat===c))};
  q.addEventListener('input',run);addEventListener('hashchange',run);run()}
$$('[data-more]').forEach(b=>b.addEventListener('click',()=>{const r=document.getElementById(b.dataset.more);r.classList.toggle('open');b.textContent=r.classList.contains('open')?'Thu gọn':'Xem thêm nội dung'}));
}

/* banner trang chủ nhiều slide (chỉ chạy khi Admin bật từ 2 banner trở lên) */
(function(){const h=document.querySelector('.hero-slides');if(!h)return;const sl=[...h.querySelectorAll('.hero-slide')],ds=[...h.querySelectorAll('[data-dot]')];let i=0,t;
const go=k=>{i=(k+sl.length)%sl.length;sl.forEach((s,j)=>s.hidden=j!==i);ds.forEach((d,j)=>d.setAttribute('aria-current',j===i?'true':'false'))};
const run=()=>{clearInterval(t);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)t=setInterval(()=>go(i+1),(parseInt(h.dataset.interval)||6)*1000)};
ds.forEach((d,j)=>d.onclick=()=>{go(j);run()});h.addEventListener('mouseenter',()=>clearInterval(t));h.addEventListener('mouseleave',run);run()})();
