// Mua KEY bằng Gmail + mã QR chuyển khoản (VietQR). Dùng chung cho các trang tool.
// <div class="paybox" data-name="TKK Export Pro" data-prefix="EXP" data-y="200000" data-l="390000"></div>
(function(){
  var PAY={bank:'MB Bank',bin:'970422',acct:'0010161604009',owner:'NGUYEN THE TRINH'}, ZALO='0972432199';
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function tlv(id,v){v=String(v);return id+(v.length<10?'0':'')+v.length+v}
  function crc16(s){var c=0xFFFF;for(var i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(var j=0;j<8;j++)c=(c&0x8000)?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return ('000'+c.toString(16).toUpperCase()).slice(-4)}
  function vietqr(amount,content){var acc=tlv('00','A000000727')+tlv('01',tlv('00',PAY.bin)+tlv('01',PAY.acct))+tlv('02','QRIBFTTA');var p=tlv('00','01')+tlv('01','11')+tlv('38',acc)+tlv('53','704')+(amount?tlv('54',String(amount)):'')+tlv('58','VN')+tlv('62',tlv('08',content))+'6304';return p+crc16(p)}
  function qrSvg(t){var q=qrcode(0,'M');q.addData(t,'Byte');q.make();return q.createSvgTag({cellSize:5,margin:2,scalable:true})}
  function money(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')+' đ'}
  function copy(t,el){(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(e){}a.remove()});if(el){var o=el.textContent;el.textContent='✔ Đã copy';setTimeout(function(){el.textContent=o},1200)}}
  document.querySelectorAll('.paybox').forEach(function(box){
    var d=box.dataset,y=+d.y||0,l=+d.l||0;
    box.innerHTML='<h2>Mua KEY bằng Gmail</h2><p class="pmut">Nhập Gmail bạn sẽ dùng để kích hoạt trong TKK Center, chọn gói, rồi quét mã QR để chuyển khoản.</p>'
      +'<form class="pform"><input type="email" name="g" placeholder="ten.ban@gmail.com" required autocomplete="email">'
      +'<select name="k">'+(y?'<option value="y">1 năm – '+money(y)+'</option>':'')+(l?'<option value="l" selected>Vĩnh viễn – '+money(l)+'</option>':'')+'</select>'
      +'<button class="btn dl" type="submit">Tạo mã QR</button></form><p class="perr" hidden></p><div class="pout"></div>';
    var f=box.querySelector('form'),err=box.querySelector('.perr'),out=box.querySelector('.pout');
    f.addEventListener('submit',function(e){e.preventDefault();
      var g=f.g.value.trim().toLowerCase();
      if(!/^[a-z0-9._%+-]+@gmail\.com$/.test(g)){err.hidden=false;err.textContent='Vui lòng nhập đúng địa chỉ Gmail (…@gmail.com).';out.innerHTML='';return}
      err.hidden=true;
      var amt=f.k.value==='y'?y:l, goi=f.k.value==='y'?'1 nam':'vinh vien';
      var code=(d.prefix+' '+g.split('@')[0].replace(/[^a-z0-9]/g,'').toUpperCase()).slice(0,25);
      var msg='Mua '+d.name+' ('+(f.k.value==='y'?'1 năm':'vĩnh viễn')+') – Gmail: '+g+' – Đã chuyển '+money(amt)+', nội dung: '+code;
      out.innerHTML='<div class="pgrid"><div class="pqr">'+qrSvg(vietqr(amt,code))+'</div><table class="ptb">'
        +'<tr><td>Ngân hàng</td><td>'+PAY.bank+'</td></tr>'
        +'<tr><td>Số tài khoản</td><td><b>'+PAY.acct+'</b> <span class="pcp" data-v="'+PAY.acct+'">Copy</span></td></tr>'
        +'<tr><td>Chủ tài khoản</td><td>'+PAY.owner+'</td></tr>'
        +'<tr><td>Số tiền</td><td><b class="pamt">'+money(amt)+'</b> <span class="pcp" data-v="'+amt+'">Copy</span></td></tr>'
        +'<tr><td>Nội dung</td><td><b>'+esc(code)+'</b> <span class="pcp" data-v="'+esc(code)+'">Copy</span></td></tr>'
        +'<tr><td>Gmail</td><td>'+esc(g)+'</td></tr></table></div>'
        +'<p class="pnote">Chuyển khoản xong, bấm nút dưới để gửi Gmail cho tác giả qua Zalo. Tác giả kích hoạt Gmail của bạn, sau đó bạn mở TKK Center, chọn <b>"Đã mua bằng Gmail?"</b> và nhập Gmail này.</p>'
        +'<div class="btns"><a class="btn dl pz" href="https://zalo.me/'+ZALO+'" target="_blank" rel="noopener">Copy tin nhắn & mở Zalo</a></div>';
      out.querySelectorAll('.pcp').forEach(function(b){b.onclick=function(){copy(b.dataset.v,b)}});
      out.querySelector('.pz').addEventListener('click',function(){copy(msg)});
      out.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  });
})();
