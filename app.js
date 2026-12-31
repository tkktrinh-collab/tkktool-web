{
const ZALO='https://zalo.me/0972432199';
// Bản đưa lên hosting riêng: dán link CSV của Google Sheet (Tệp > Chia sẻ > Công bố lên web > CSV) vào đây.
const SHEET_CSV='';
// Danh sách mặc định: dùng khi web chạy ở nơi không có kho dữ liệu (VD: hosting riêng), hoặc khi kho đang trống.
const DEFAULTS=[
 {id:'tkk-export-pro',name:'TKK Export Pro',video:'https://www.youtube.com/watch?v=Gb2uJjD67k0',page:'tkk-export-pro/',cat:'su',sub:'Xuất Layout, CAD, PDF',version:'6.5',req:'SketchUp 2021+',icon:'img/tkk-export-pro.svg',y:200000,l:390000,badge:'Đề xuất',order:10,desc:'Tự động nhận model, tạo bản vẽ, xuất file và kê vật liệu sang Layout. Quy trình SketchUp → AutoCAD → Layout → PDF chỉ với 1 click.'},
 {id:'tkk-export-1click',name:'TKK Export 1CLICK',cat:'su',sub:'Xuất file chỉ với một cú nhấp',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-export-1click.svg',y:150000,l:290000,order:20,desc:''},
 {id:'tkk-lego',name:'TKK Lego',cat:'su',sub:'Công cụ Lego cho SketchUp',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-lego.svg',y:100000,l:150000,order:30,desc:''},
 {id:'combo-tkk',name:'Combo TKK',cat:'su',sub:'Export 1CLICK + Export Pro + Lego',version:'',req:'SketchUp 2021+',icon:'img/tkk-center.svg',y:300000,l:650000,badge:'Tiết kiệm nhất',extra:'Tặng thêm 1 máy bản Pro',order:40,desc:'Trọn bộ 3 tool trả phí, kèm 1 máy dùng bản Export Pro miễn phí.'},
 {id:'tkk-center',name:'TKK Center',cat:'su',sub:'Kích hoạt bản quyền & cập nhật tool TKK',version:'2.3',req:'SketchUp 2021+',icon:'img/tkk-center.svg',y:0,l:0,badge:'Cần có',order:35,desc:'Kích hoạt bản quyền, dùng thử, bật/tắt icon, phím tắt và tự cập nhật tất cả tool TKK. Cài TKK Center trước khi dùng các tool khác.'},
 {id:'tkk-dim',name:'TKK Dim',cat:'su',sub:'Ghi kích thước nhanh',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-dim.svg',badge:'Mới',order:50,desc:''},
 {id:'tkk-stretch',name:'TKK Stretch',cat:'su',sub:'Kéo giãn đối tượng theo một phía',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-stretch.svg',badge:'Mới',order:60,desc:''},
 {id:'tkk-solid-cut',name:'TKK Solid Cut',cat:'su',sub:'Cắt khối solid nhanh',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-solid-cut.svg',order:70,desc:''},
 {id:'tkk-paint',name:'TKK Paint',cat:'su',sub:'Tô vật liệu nhanh',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-paint.svg',order:80,desc:''},
 {id:'tkk-reset',name:'TKK Reset',cat:'su',sub:'Đưa đối tượng về trạng thái ban đầu',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-reset.svg',order:90,desc:''},
 {id:'tkk-tools',name:'TKK Tools',cat:'su',sub:'Thanh công cụ TKK',version:'1.0',req:'SketchUp 2021+',icon:'img/tkk-tools.svg',order:100,desc:''},
 {id:'tkk-do-nha',name:'TKK Đo Nhà',cat:'phone',sub:'Đo đạc nhà trên điện thoại',version:'1.0',req:'Android',icon:'',order:200,desc:''},
 {id:'tkk-hen-gio-ngu',name:'TKK Hẹn Giờ Ngủ',cat:'phone',sub:'Hẹn giờ tắt nhạc, video khi ngủ',version:'1.0',req:'Android',icon:'',order:210,desc:''}
];
let tools=DEFAULTS.slice(), db=null, assets=null, sample=null, editing=null, upIcon=null;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const k=x=>{x=+x||0;return x>=1000?Math.round(x/1000)+'k':x+'đ'};
const vnd=x=>(+x||0).toLocaleString('vi-VN')+'đ';
const okUrl=u=>typeof u==='string'&&(/^https:\/\//.test(u)||/^\/_blob\/[\w.-]+$/.test(u));
const okImg=u=>typeof u==='string'&&(/^img\/[\w.-]+$/.test(u)||/^\/_blob\/[\w.-]+$/.test(u)||/^https:\/\//.test(u));
const slug=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||('tool-'+Date.now());
const pretty=s=>String(s).trim().replace(/[_]+/g,' ').replace(/\s+/g,' ').replace(/\b([a-z])/g,(m,c)=>c.toUpperCase()).replace(/^Tkk\b/,'TKK');
// Icon tự tạo: ô vuông navy có chữ viết tắt của tên tool
const autoIcon=name=>{const w=String(name||'?').replace(/^TKK[\s_-]*/i,'').trim();const t=(w.split(/\s+/).map(x=>x[0]).join('').slice(0,2)||'T').toUpperCase();
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2d56c9"/><stop offset="1" stop-color="#0f1f5c"/></linearGradient></defs><rect x="16" y="16" width="480" height="480" rx="112" fill="url(#g)"/><rect x="17.5" y="17.5" width="477" height="477" rx="110.5" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/><text x="256" y="300" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${t.length>1?190:240}" fill="#fff" text-anchor="middle">${esc(t)}</text><rect x="150" y="360" width="212" height="22" rx="11" fill="#ff3b44"/></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)};
const iconOf=p=>okImg(p.icon)?p.icon:autoIcon(p.name);
const paid=p=>(+p.y||0)>0||(+p.l||0)>0||!!p.contact;
const meta=p=>[p.req,p.version?'v'+p.version:''].filter(Boolean).join(' · ');
const GROUP='https://zalo.me/g/qbtmom6sd7dgkqu5mfck';
const priceLine=p=>p.contact&&!+p.y&&!+p.l?'Giá: liên hệ Zalo':paid(p)?[+p.y?`${k(p.y)}/năm`:'',+p.l?`${k(p.l)} vĩnh viễn`:''].filter(Boolean).join(' · '):'Miễn phí';
const card=p=>`<article class="card${paid(p)?'':' free'}" data-id="${esc(p.id)}"><div class="art det">${p.badge?`<span class="rib${p.badge==='Tiết kiệm nhất'||p.badge==='Hot'?' red':''}">${esc(p.badge)}</span>`:''}<img src="${esc(iconOf(p))}" alt=""></div><div class="info"><div class="nr"><h3 class="det">${esc(p.name)}</h3>${p.version?`<span class="vp">v${esc(p.version)}</span>`:''}</div><p class="d2">${esc(p.sub||p.desc||'')}</p><p class="pl">${esc(priceLine(p))}${p.extra?`<span class="ex">${esc(p.extra)}</span>`:''}</p></div><div class="b3">${okUrl(p.video)?`<a class="b" href="${esc(p.video)}">▶ Video</a>`:`<button type="button" class="b det">Chi tiết</button>`}<a class="b dlb" href="${okUrl(p.dl)?esc(p.dl):ZALO}">⬇ Tải xuống</a>${paid(p)?`<a class="b gb" href="${ZALO}">Mua</a>`:`<a class="b gb" href="${GROUP}">Giao lưu</a>`}</div></article>`;
const row=p=>`<div class="fr2" data-id="${esc(p.id)}"><img class="det" src="${esc(iconOf(p))}" alt=""><div><div class="t"><b class="det">${esc(p.name)}</b>${p.version?`<small>${esc(p.version)}</small>`:''}${p.badge?`<span class="bd${p.badge==='Hot'?' red':''}">${esc(p.badge)}</span>`:''}</div>${p.sub?`<p>${esc(p.sub)}</p>`:''}</div><div class="r"><span>Miễn phí</span><a href="${okUrl(p.dl)?esc(p.dl):ZALO}">⬇ Tải</a></div></div>`;
const visible=()=>tools.filter(p=>!p.hidden).sort((a,b)=>(a.order??999)-(b.order??999)||String(a.name).localeCompare(b.name));
function render(){
 const v=visible(),su=v.filter(p=>p.cat!=='phone'),ph=v.filter(p=>p.cat==='phone');
 const suPaid=su.filter(paid),suFree=su.filter(p=>!paid(p));
 $('gSu').innerHTML=suPaid.map(card).join('')||'<p class="sub">Chưa có tool.</p>';
 $('gFree').innerHTML=suFree.map(row).join('')||'<p class="sub" style="padding:16px">Chưa có tool miễn phí.</p>';
 $('mien-phi').hidden=!suFree.length;
 $('gPh').innerHTML=ph.map(card).join('')||'<p class="sub">Sắp ra mắt.</p>';
 $('nSu').textContent=su.length;$('nPh').textContent=ph.length;$('nFree').textContent=v.filter(p=>!paid(p)).length;
 renderAdmin();
}
// Hộp chi tiết
function openDetail(id){const p=tools.find(t=>t.id===id);if(!p)return;
 const rows=paid(p)&&(+p.y||+p.l)?[['Máy đầu',p.y,p.l],['Máy thứ 2 (50%)',p.y/2,p.l/2],['Máy thứ 3 (40%)',p.y*.4,p.l*.4]]:[];
 $('dBody').innerHTML=`<div class="dl-top"><img src="${esc(iconOf(p))}" alt=""><div><h3>${esc(p.name)}</h3>${p.sub?`<p style="font-weight:700">${esc(p.sub)}</p>`:''}<p class="ver">${esc(meta(p))}</p></div></div>${p.desc?`<p class="desc">${esc(p.desc)}</p>`:''}${p.page&&/^[\w-]+\/$/.test(p.page)?`<p><a class="btn pri" href="${esc(p.page)}">▶ Xem giới thiệu & video đầy đủ</a></p>`:''}${rows.length?`<table class="pt"><tr><td></td><td style="color:var(--mut)">1 năm / Vĩnh viễn</td></tr>${rows.map(r=>`<tr><td>${r[0]}</td><td>${+p.y?vnd(r[1]):'-'} / ${+p.l?vnd(r[2]):'-'}</td></tr>`).join('')}</table>`:'<p class="fr">Miễn phí</p>'}${p.extra?`<p style="color:var(--gold)">${esc(p.extra)}</p>`:''}<div class="btns">${okUrl(p.video)?`<a class="btn" href="${esc(p.video)}">▶ Xem video</a>`:''}${paid(p)?`<a class="btn pri" href="${ZALO}">Mua qua Zalo</a>`:`<a class="btn pri" href="${okUrl(p.dl)?esc(p.dl):ZALO}">Tải xuống</a>`}</div>`;
 $('dlg').showModal()}
document.addEventListener('click',e=>{const b=e.target.closest('.det');if(b&&!b.closest('#prev')){const c=b.closest('[data-id]');if(c)openDetail(c.dataset.id)}});
$('dX').onclick=()=>$('dlg').close();
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});
$('unbind').addEventListener('submit',e=>{e.preventDefault();const v=$('key').value.trim(),m=$('msg');m.hidden=false;m.style.color=v?'':'var(--red)';m.textContent=v?'Chức năng gỡ KEY sẽ được nối với máy chủ kích hoạt.':'Vui lòng nhập KEY.'});

// ===== Quản trị =====
const adminOn=()=>location.hash==='#quan-tri';
function route(){$('quan-tri').hidden=!adminOn();if(adminOn())$('quan-tri').scrollIntoView()}
window.addEventListener('hashchange',route);route();
function renderAdmin(){if(!db||$('admBox').hidden)return;
 const all=tools.slice().sort((a,b)=>(a.order??999)-(b.order??999));
 $('tbl').innerHTML=all.map(p=>`<div class="trow${p.hidden?' off':''}" data-id="${esc(p.id)}"><img src="${esc(iconOf(p))}" alt=""><div><b>${esc(p.name)}</b><small>${p.cat==='phone'?'Smartphone':'Tool 4 SU'} · ${paid(p)?k(p.y)+' / '+k(p.l):'Miễn phí'}${p.hidden?' · Đang ẩn':''}</small></div><div class="rb"><button class="sb" data-a="up" title="Lên trên">↑</button><button class="sb" data-a="edit">Sửa</button><button class="sb" data-a="hide">${p.hidden?'Hiện':'Ẩn'}</button><button class="sb dg" data-a="del">Xóa</button></div></div>`).join('')}
$('tbl').addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const id=b.closest('.trow').dataset.id,p=tools.find(t=>t.id===id);if(!p)return;const a=b.dataset.a;
 try{
  if(a==='edit')openForm(p);
  if(a==='hide')await db.doc('tools/'+id).update({hidden:!p.hidden});
  if(a==='up'){const all=tools.slice().sort((x,y)=>(x.order??999)-(y.order??999)),i=all.findIndex(t=>t.id===id);if(i>0){const q=all[i-1];const oq=+q.order||0,op=+p.order||0;if(oq===op){await db.doc('tools/'+id).update({order:oq-1})}else{await db.doc('tools/'+id).update({order:oq});await db.doc('tools/'+q.id).update({order:op})}}}
  if(a==='del'){if(b.dataset.sure){await db.doc('tools/'+id).delete()}else{b.dataset.sure=1;b.textContent='Bấm lần nữa để xóa';setTimeout(()=>{b.textContent='Xóa';delete b.dataset.sure},4000)}}
 }catch(err){alertSt('Không lưu được: '+(err&&err.message||err),1)}});
const F=['Name','Cat','Ver','Sub','Desc','Req','Badge','Y','L','Extra','Video','Dl'];
function openForm(p){editing=p||null;upIcon=null;$('fIcon').value='';
 const d=p||{cat:'su',req:'SketchUp 2021+'};
 $('fName').value=d.name||'';$('fCat').value=d.cat||'su';$('fVer').value=d.version||'';$('fSub').value=d.sub||'';$('fDesc').value=d.desc||'';$('fReq').value=d.req||'';$('fBadge').value=d.badge||'';$('fY').value=d.y||'';$('fL').value=d.l||'';$('fExtra').value=d.extra||'';$('fVideo').value=d.video||'';$('fDl').value=d.dl||'';
 $('fTitle').textContent=p?'Sửa: '+p.name:'Tool mới';$('frmWrap').hidden=false;alertSt('');preview();$('frmWrap').scrollIntoView({block:'start'});if(!p)$('fName').focus()}
const num=v=>{const n=parseInt(String(v).replace(/[^\d]/g,''),10);return n>0?n:0};
function formData(){const raw=$('fName').value.trim();return{name:/_/.test(raw)?pretty(raw):raw,cat:$('fCat').value,version:$('fVer').value.trim(),sub:$('fSub').value.trim(),desc:$('fDesc').value.trim(),req:$('fReq').value.trim(),badge:$('fBadge').value,y:num($('fY').value),l:num($('fL').value),extra:$('fExtra').value.trim(),video:$('fVideo').value.trim(),dl:$('fDl').value.trim(),icon:upIcon||(editing&&editing.icon)||''}}
function preview(){const d=formData();d.id='_prev';$('prev').innerHTML=card(d);$('fIconPrev').src=iconOf(d);$('prevWrap').hidden=false}
$('frm').addEventListener('input',preview);
function alertSt(t,bad){$('fSt').textContent=t;$('fSt').className='st '+(bad?'er':'ok')}
$('bNew').onclick=()=>openForm(null);
$('bCancel').onclick=()=>{$('frmWrap').hidden=true;$('prevWrap').hidden=true;editing=null};
$('fIcon').addEventListener('change',async()=>{const f=$('fIcon').files[0];if(!f)return;if(!assets){alertSt('Không tải ảnh lên được ở chế độ này.',1);return}
 alertSt('Đang tải ảnh lên...');try{const r=await assets.upload(f);upIcon='/_blob/'+r.id;preview();alertSt('Đã tải ảnh lên.')}catch(err){alertSt('Tải ảnh thất bại: '+(err&&err.message||err),1)}});
// AI điền nội dung mẫu
function templateFill(name,cat){const n=pretty(name),w=n.replace(/^TKK\s*/,'');return{name:n,sub:cat==='phone'?`Ứng dụng ${w} trên điện thoại`:`Công cụ ${w} cho SketchUp`,desc:`${n} giúp bạn thao tác ${w.toLowerCase()} nhanh và chính xác hơn trong công việc thiết kế kiến trúc, nội thất.\n\nCách dùng: cài file, bấm biểu tượng ${n} trên thanh công cụ và làm theo hướng dẫn.`,version:'1.0.0',req:cat==='phone'?'Android':'SketchUp 2021+',badge:'Mới'}}
$('bAI').onclick=()=>aiFill(false);
async function aiFill(keep){const name=$('fName').value.trim();if(!name){alertSt('Gõ tên tool trước đã.',1);$('fName').focus();return}
 const cat=$('fCat').value;let d=null;$('bAI').disabled=true;alertSt('AI đang viết nội dung...');
 if(sample){try{d=await sample.json(`Bạn viết nội dung giới thiệu sản phẩm cho website TKKTool.vn, nơi bán và tặng các plugin SketchUp (.rbz), tool AutoCAD và ứng dụng Android cho kiến trúc sư, nhà thiết kế nội thất và xưởng CNC tại Việt Nam.
Tên tool người dùng gõ: "${name.replace(/"/g,'')}". Mục: ${cat==='phone'?'ứng dụng điện thoại':'plugin SketchUp'}.
Đoán chức năng hợp lý nhất từ tên (VD: stair = cầu thang, dim = kích thước, cabinet = tủ). Viết tiếng Việt có dấu, giọng ngắn gọn, thực tế, không phóng đại, không bịa số liệu.
Trả về đúng một JSON object: {"name": tên hiển thị đẹp (VD "TKK Stair"), "sub": chức năng ngắn tối đa 7 từ, "desc": 3-5 câu: tool làm gì, lợi ích chính, rồi một dòng "Cách dùng: ..." ngắn, "version": "1.0.0", "req": "${cat==='phone'?'Android':'SketchUp 2021+'}", "badge": "Mới"}`,{modelTier:'default'})}catch(err){d=null}}
 if(!d||typeof d!=='object'||!d.name)d=templateFill(name,cat);
 if(!keep)$('fName').value=String(d.name||pretty(name)).slice(0,80);if(!keep||!$('fSub').value)$('fSub').value=String(d.sub||'').slice(0,120);if(!keep||!$('fDesc').value)$('fDesc').value=String(d.desc||'').slice(0,2000);if(!$('fVer').value)$('fVer').value=String(d.version||'1.0.0').slice(0,20);if(!$('fReq').value||$('fReq').value==='SketchUp 2021+')$('fReq').value=String(d.req||'').slice(0,40);if(!keep)$('fBadge').value=['Mới','Hot','Đề xuất','Tiết kiệm nhất','Mới cập nhật'].includes(d.badge)?d.badge:'Mới';
 $('bAI').disabled=false;preview();if(!keep)alertSt(sample?'Đã điền nội dung. Xem lại, thêm giá và link rồi bấm Đăng lên web.':'Đã điền nội dung mẫu. Xem lại rồi bấm Đăng lên web.')}
$('frm').addEventListener('submit',async e=>{e.preventDefault();if(!db)return;const d=formData();if(!d.name){alertSt('Cần tên tool.',1);return}
 for(const u of [d.video,d.dl])if(u&&!okUrl(u)){alertSt('Link phải bắt đầu bằng https://',1);return}
 const id=editing?editing.id:slug(d.name);if(!editing&&tools.some(t=>t.id===id)){alertSt('Đã có tool trùng tên. Bấm Sửa ở tool đó hoặc đổi tên.',1);return}
 d.order=editing?(editing.order??999):Math.max(0,...tools.filter(t=>t.cat===d.cat).map(t=>+t.order||0))+10;d.hidden=editing?!!editing.hidden:false;
 Object.keys(d).forEach(x=>{if(d[x]===''||d[x]===0)delete d[x]});
 alertSt('Đang đăng...');try{await db.doc('tools/'+id).set(d);alertSt('Đã đăng lên web! '+d.name+' đang hiện ở mục '+(d.cat==='phone'?'Tool 4 Smartphone.':'Tool 4 SU.'));editing=tools.find(t=>t.id===id)||{...d,id};$('fTitle').textContent='Sửa: '+d.name}catch(err){alertSt('Không đăng được: '+(err&&err.message||err),1)}});

// ===== Đọc file .rbz / .json =====
const pick=(txt,re)=>{const m=txt.match(re);return m?m[1].trim():''};
async function readPkg(file){
 const info={file};const low=file.name.toLowerCase();
 if(low.endsWith('.json')){const j=JSON.parse(await file.text());
  return{...info,name:j.name||j.ten,version:j.version||j.phien_ban,sub:j.sub||j.chuc_nang,desc:j.desc||j.description||j.mo_ta,cat:j.cat,badge:j.badge,y:j.price_year||j.gia_1_nam,l:j.price_life||j.gia_vinh_vien,video:j.video,dl:j.download||j.dl,extra:j.extra,req:j.req}}
 if(typeof JSZip==='undefined')throw new Error('Thiếu thư viện đọc file nén');
 const zip=await JSZip.loadAsync(file);const ents=Object.values(zip.files).filter(e=>!e.dir);
 let rb='';for(const e of ents.filter(e=>/\.rb$/i.test(e.name)).sort((a,b)=>a.name.split('/').length-b.name.split('/').length)){const t=await e.async('string');rb+='\n'+t;if(/SketchupExtension\.new/.test(t))break}
 info.name=pick(rb,/SketchupExtension\.new\s*\(?\s*["']([^"']+)["']/);
 info.version=pick(rb,/\.version\s*=\s*["']([^"']+)["']/)||pick(rb,/VERSION\s*=\s*["']([^"']+)["']/);
 info.desc=pick(rb,/\.description\s*=\s*["']([^"']+)["']/);
 if(!info.name)info.name=file.name.replace(/\.(rbz|zip)$/i,'').replace(/[_-]?v?\d+(\.\d+)+$/,'');
 if(!info.version){const m=file.name.match(/v?(\d+(?:\.\d+)+)/);if(m)info.version=m[1]}
 const imgs=ents.filter(e=>/\.(png|jpe?g|svg)$/i.test(e.name));
 const score=e=>(/(icon|logo)/i.test(e.name)?1e7:0)+((e._data&&e._data.uncompressedSize)||0);
 const best=imgs.sort((a,b)=>score(b)-score(a))[0];
 if(best){const ext=best.name.split('.').pop().toLowerCase();info.iconBlob=new Blob([await best.async('uint8array')],{type:ext==='svg'?'image/svg+xml':ext==='png'?'image/png':'image/jpeg'})}
 return info}
async function handlePkg(file){if(!file||!db)return;
 $('drop').querySelector('b').textContent='Đang đọc '+file.name+'...';
 let info;try{info=await readPkg(file)}catch(err){$('drop').querySelector('b').textContent='⬆ Thả file .rbz vào đây';alertBox('Không đọc được file: '+(err&&err.message||err));return}
 const name=/_/.test(info.name)?pretty(info.name):String(info.name||'').trim();
 const ex=tools.find(t=>t.id===slug(name)||String(t.name).toLowerCase()===name.toLowerCase());
 openForm(ex||null);
 $('fName').value=name;if(info.version)$('fVer').value=info.version;if(info.cat)$('fCat').value=info.cat==='phone'?'phone':'su';
 for(const [f,k] of [['fSub','sub'],['fDesc','desc'],['fReq','req'],['fExtra','extra'],['fVideo','video'],['fDl','dl']])if(info[k])$(f).value=String(info[k]);
 if(info.y)$('fY').value=info.y;if(info.l)$('fL').value=info.l;if(info.badge)$('fBadge').value=info.badge;else if(!ex)$('fBadge').value='Mới';else $('fBadge').value='Mới cập nhật';
 if(!$('fReq').value)$('fReq').value=$('fCat').value==='phone'?'Android':'SketchUp 2021+';
 alertSt('Đang tải file và icon lên...');
 if(info.iconBlob&&assets){try{const r=await assets.upload(info.iconBlob);upIcon='/_blob/'+r.id}catch(e){}}
 let fileNote='';
 if(/\.(rbz|zip)$/i.test(file.name)&&assets&&!info.dl){try{const r=await assets.upload(new Blob([file],{type:'application/zip'}));$('fDl').value='/_blob/'+r.id}catch(e){fileNote=' Web không lưu được file .rbz này, hãy dán link tải (Google Drive...) vào ô Link tải.'}}
 if((!$('fSub').value||!$('fDesc').value)&&sample){alertSt('AI đang viết phần giới thiệu...');await aiFill(true)}
 if(!$('fSub').value)$('fSub').value=templateFill($('fName').value,$('fCat').value).sub;
 $('drop').querySelector('b').textContent='⬆ Thả file .rbz vào đây';preview();
 if(ex)alertSt('Tool này đã có: đã giữ nguyên giá, cập nhật phiên bản mới.'+fileNote);else alertSt('Đã đọc xong file. Kiểm tra giá rồi bấm Đăng lên web.'+fileNote,!!fileNote);
 if($('autoPub').checked&&!fileNote)$('frm').requestSubmit()}
function alertBox(t){$('admMsg').textContent=t}
$('fPkg').addEventListener('change',()=>{handlePkg($('fPkg').files[0]);$('fPkg').value=''});
const dz=$('drop');['dragenter','dragover'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add('over')}));
['dragleave','drop'].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove('over')}));
dz.addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(f)handlePkg(f)});
try{$('autoPub').checked=localStorage.getItem('tkkAuto')==='1'}catch(e){}
$('autoPub').addEventListener('change',()=>{try{localStorage.setItem('tkkAuto',$('autoPub').checked?'1':'0')}catch(e){}});

// Đọc danh sách tool từ Google Sheet (khi web chạy ở hosting riêng)
function parseCSV(t){const rows=[];let r=[],f='',q=false;for(let i=0;i<t.length;i++){const c=t[i];if(q){if(c==='"'){if(t[i+1]==='"'){f+='"';i++}else q=false}else f+=c}else if(c==='"')q=true;else if(c===','){r.push(f);f=''}else if(c==='\n'||c==='\r'){if(c==='\r'&&t[i+1]==='\n')i++;r.push(f);rows.push(r);r=[];f=''}else f+=c}if(f||r.length){r.push(f);rows.push(r)}return rows.filter(x=>x.some(v=>v.trim()))}
async function loadSheet(){if(!SHEET_CSV)return;try{const res=await fetch(SHEET_CSV,{cache:'no-store'});if(!res.ok)return;const rows=parseCSV(await res.text());const head=rows.shift().map(h=>h.replace(/^\ufeff/,'').trim().toLowerCase());
 const list=rows.map((r,i)=>{const o={};head.forEach((h,j)=>{const v=(r[j]||'').trim();if(v!=='')o[h]=v});o.y=+String(o.y||'').replace(/[^\d]/g,'')||0;o.l=+String(o.l||'').replace(/[^\d]/g,'')||0;o.order=+o.order||(i+1)*10;o.hidden=/^(x|1|true|ẩn|an|có)$/i.test(o.hidden||'');if(o.cat!=='phone')o.cat='su';if(!o.id&&o.name)o.id=slug(o.name);return o}).filter(o=>o.name);
 if(list.length){tools=list;render()}}catch(e){}}

// Đọc thư mục update/<id>/version.json (file tải cố định cho tool tự cập nhật)
async function loadUpdates(){const base=new URL('update/',location.href);await Promise.all(tools.map(async t=>{if(t.cat!=='su'||t.id==='combo-tkk')return;try{const r=await fetch(new URL(t.id+'/version.json',base),{cache:'no-store'});if(!r.ok)return;const v=await r.json();if(v.version)t.version=String(v.version);const fu=v.download_url||v.file;if(fu){const u=/^https?:\/\//i.test(fu)&&new URL(fu).host===location.host?fu:new URL(String(fu).split('/').pop(),new URL(t.id+'/',base)).href;const h=await fetch(u,{method:'HEAD',cache:'no-store'}).catch(()=>null);if(h&&h.ok)t.dl=u}const cl=String(v.changelog||v.notes||'').split('\n')[0].replace(/^\d+\.\s*/,'');if(cl)t.extra=t.extra||('Mới: '+(cl.length>70?cl.slice(0,68)+'…':cl))}catch(e){}}));render()}

// Danh sách tool đăng qua trang Admin (data/tools.json). Có file này thì dùng thay DEFAULTS.
async function loadData(){try{const r=await fetch('data/tools.json',{cache:'no-store'});if(!r.ok)return;const d=await r.json();if(Array.isArray(d)&&d.length){tools=d.filter(t=>t&&t.id&&t.name);render()}}catch(e){}}

render();
// Kết nối kho dữ liệu (chỉ có khi web chạy trên Claude)
(async()=>{if(!window.claude||!claude.use){document.querySelectorAll('a[href="#quan-tri"]').forEach(a=>a.href='admin/');loadData().then(loadSheet).then(loadUpdates);return noAdmin()}
 db=await claude.use('db');if(!db)return noAdmin();
 const t=setTimeout(()=>{},10000);
 db.collection('tools').onSnapshot(snap=>{clearTimeout(t);if(snap.empty&&snap.metadata.fromCache)return;const list=snap.docs.map(d=>({...d.data(),id:d.id}));tools=list.length?list:DEFAULTS.slice();render()},()=>{});
 assets=await claude.use('assets');
 const user=await claude.use('user');let can=!!assets;try{if(user&&user.canEdit){const c=await user.canEdit();if(c===false)can=false}}catch(e){}
 if(!can)return noAdmin();
 sample=await claude.use('sample');
 $('admMsg').textContent='Thêm, sửa, ẩn hoặc xóa tool. Bấm Đăng lên web là trang cập nhật ngay cho mọi người.';$('admBox').hidden=false;renderAdmin()})();
function noAdmin(){$('admMsg').textContent='Trang quản trị chỉ dùng được khi chủ web mở bằng tài khoản Claude của mình.'}
}
