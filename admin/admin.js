// TKKTool.vn – trang đăng tool bằng 1 file zip.
// Chạy hoàn toàn trên trình duyệt của chủ web. Mã truy cập GitHub chỉ lưu trên máy này (localStorage),
// không nằm trong mã nguồn web. Mọi thay đổi được ghi thành 1 lần lưu (commit) vào kho tkktool-web.
(function () {
  var OWNER = 'tkktrinh-collab', REPO = 'tkktool-web', BRANCH = 'main', SITE = 'https://tkktool.vn';
  var API = 'https://api.github.com/repos/' + OWNER + '/' + REPO;
  var $ = function (id) { return document.getElementById(id); };
  var pkg = null; // gói đã đọc: { tool, rbz:{name,bytes}, icon:{name,bytes}, files:[] }

  // ---------------------------------------------------------------- Mã truy cập
  function token() { return localStorage.getItem('tkkGhToken') || ''; }
  function showTok() {
    var t = token();
    $('tokState').textContent = t ? 'Đã lưu mã truy cập trên máy này.' : 'Chưa có mã truy cập.';
    $('tokBox').hidden = !!t; $('tokOk').hidden = !t;
  }
  $('tokSave').onclick = function () {
    var v = $('tok').value.trim();
    if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(v)) { alert('Mã không đúng dạng. Mã GitHub bắt đầu bằng github_pat_ hoặc ghp_.'); return; }
    localStorage.setItem('tkkGhToken', v); $('tok').value = ''; showTok(); checkTok();
  };
  $('tokDel').onclick = function () { localStorage.removeItem('tkkGhToken'); showTok(); };
  function gh(path, opt) {
    opt = opt || {};
    return fetch(API + path, {
      method: opt.method || 'GET',
      headers: { 'Authorization': 'Bearer ' + token(), 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      body: opt.body ? JSON.stringify(opt.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok) throw new Error((j && j.message) || ('HTTP ' + r.status));
        return j;
      });
    });
  }
  function checkTok() {
    if (!token()) return;
    gh('').then(function (j) {
      $('tokState').textContent = (j.permissions && j.permissions.push) ? 'Đã kết nối kho ' + OWNER + '/' + REPO + ' ✔' : 'Mã này không có quyền ghi vào kho. Hãy tạo lại mã có quyền Contents: Read and write.';
    }).catch(function (e) { $('tokState').textContent = 'Mã truy cập không dùng được: ' + e.message; });
  }

  // ---------------------------------------------------------------- Đọc file zip
  function low(s) { return String(s || '').toLowerCase(); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { return low(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function num(v) { return +String(v == null ? '' : v).replace(/[^\d]/g, '') || 0; }
  function money(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' đ'; }
  function ytId(u) { var m = String(u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{11})/); return m ? m[1] : ''; }
  function base(n) { return n.split('/').pop(); }

  // .rbz phải là bản đã mã hóa: chỉ cho phép 1 file .rb nạp ngoài cùng (nhỏ), phần còn lại là .rbe/.rbs
  function checkRbz(bytes) {
    return JSZip.loadAsync(bytes).then(function (z) {
      var bad = [], loader = 0;
      Object.keys(z.files).forEach(function (n) {
        var f = z.files[n]; if (f.dir) return;
        if (/\.rb$/i.test(n)) {
          var top = n.indexOf('/') < 0;
          if (top) loader++; else bad.push(n);
        }
      });
      if (bad.length) throw new Error('File .rbz chứa mã nguồn chưa mã hóa (' + bad.slice(0, 3).join(', ') + '). Chỉ đăng bản đã mã hóa .rbe.');
      return true;
    });
  }

  function readZip(file) {
    return JSZip.loadAsync(file).then(function (z) {
      var names = Object.keys(z.files).filter(function (n) { return !z.files[n].dir && !/(^|\/)(__MACOSX|\.DS_Store)/.test(n); });
      var jn = names.filter(function (n) { return /(^|\/)tool\.json$/i.test(n); })[0];
      if (!jn) throw new Error('Trong zip không có file tool.json.');
      var rb = names.filter(function (n) { return /\.rbz$/i.test(n); });
      if (rb.length > 1) throw new Error('Trong zip có nhiều hơn 1 file .rbz.');
      var ic = names.filter(function (n) { return /(^|\/)(icon|logo)[^/]*\.(png|svg|jpe?g|webp)$/i.test(n); })[0];
      var imgs = names.filter(function (n) { return /(^|\/)(anh|image|img|hinh)[^/]*\.(png|jpe?g|webp)$/i.test(n) && n !== ic; }).slice(0, 12);
      return z.file(jn).async('string').then(function (txt) {
        var t;
        try { t = JSON.parse(txt.replace(/^\uFEFF/, '')); } catch (e) { throw new Error('tool.json bị lỗi định dạng: ' + e.message); }
        var p = { tool: t, rbz: null, icon: null, images: [] };
        var jobs = [];
        if (rb.length) jobs.push(z.file(rb[0]).async('uint8array').then(function (b) { return checkRbz(b).then(function () { p.rbz = { name: base(rb[0]), bytes: b }; }); }));
        if (ic) jobs.push(z.file(ic).async('uint8array').then(function (b) { p.icon = { name: base(ic), bytes: b }; }));
        imgs.forEach(function (n) { jobs.push(z.file(n).async('uint8array').then(function (b) { p.images.push({ name: base(n), bytes: b }); })); });
        return Promise.all(jobs).then(function () { return normalize(p); });
      });
    });
  }

  function normalize(p) {
    var t = p.tool, errs = [];
    t.name = String(t.name || '').trim();
    if (!t.name) errs.push('Thiếu "name" (tên tool).');
    t.id = slug(t.id || t.name);
    t.version = String(t.version || '').trim();
    t.category = t.category === 'phone' ? 'phone' : 'su';
    t.price_year = num(t.price_year); t.price_life = num(t.price_life);
    t.features = Array.isArray(t.features) ? t.features.filter(function (f) { return f && (f.title || f.text); }) : [];
    if (t.version_file && !/^version[a-z0-9_]{1,40}\.txt$/i.test(t.version_file)) errs.push('"version_file" phải có dạng versionxxx.txt');
    t.version_file = low(t.version_file || '');
    if (p.rbz && !t.version) errs.push('Có file .rbz thì phải ghi "version".');
    if (p.rbz && !t.version_file) errs.push('Có file .rbz thì phải ghi "version_file" (tên file TKK Center dùng để kiểm tra bản mới, ví dụ versionexportpro.txt).');
    if (t.video && !ytId(t.video) && !/^https:\/\//.test(t.video)) errs.push('"video" phải là link https (YouTube).');
    if (errs.length) throw new Error(errs.join('\n'));
    return p;
  }

  // ---------------------------------------------------------------- Trang giới thiệu tool
  function pageHtml(t, icon, imgs, dl) {
    var yid = ytId(t.video), feats = t.features.map(function (f, i) {
      return '<div class="f"><i>' + ('0' + (i + 1)).slice(-2) + '</i><h3>' + esc(f.title || '') + '</h3><p>' + esc(f.text || '') + '</p></div>';
    }).join('\n');
    var price = (t.price_year || t.price_life)
      ? '<section id="mua" class="paybox"><h2>Giá bản quyền</h2><table class="ptb">' +
        (t.price_year ? '<tr><td>1 năm</td><td><b class="pamt">' + money(t.price_year) + '</b> / 1 máy</td></tr>' : '') +
        (t.price_life ? '<tr><td>Vĩnh viễn</td><td><b class="pamt">' + money(t.price_life) + '</b> / 1 máy</td></tr>' : '') +
        '</table><p class="pnote">Thanh toán trực tiếp trong <b>TKK Center</b> đã cài trên SketchUp: mở TKK Center, chọn ' + esc(t.name) + ', bấm kích hoạt và quét mã QR chuyển khoản. Bản quyền tự kích hoạt sau khi thanh toán.</p>' +
        '<div class="btns"><a class="btn dl" href="' + SITE + '/update/tkk_center.rbz">⬇ Tải TKK Center</a></div></section>'
      : '<section class="paybox"><h2>Miễn phí</h2><p class="pnote">Tải về và cài đặt. Cần có <b>TKK Center</b> để bật/tắt và tự cập nhật.</p></section>';
    var gallery = imgs.length ? '<section class="gal">' + imgs.map(function (s) { return '<img src="' + esc(s) + '" alt="" loading="lazy">'; }).join('') + '</section>' : '';
    return '<!doctype html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">\n' +
      '<title>' + esc(t.name) + (t.sub ? ' – ' + esc(t.sub) : '') + ' | TKKTool.vn</title>\n<meta name="description" content="' + esc(t.desc || t.sub || t.name) + '">\n' +
      '<link rel="icon" href="../img/tkk-center.svg">\n<link rel="stylesheet" href="../admin/tool-page.css">\n</head>\n<body>\n' +
      '<header><div class="w"><a href="../"><img src="../img/tkk-center.svg" alt=""></a><b>TKK<span>Tool</span>.vn</b><nav><a href="../">← Tất cả tool</a></nav></div></header>\n<main class="w">\n' +
      '<section class="hero"><img src="../' + esc(icon) + '" alt="' + esc(t.name) + '"><div><h1>' + esc(t.name) + (t.version ? ' <small id="ver">v' + esc(t.version) + '</small>' : '') + '</h1>' +
      (t.desc ? '<p class="lead">' + esc(t.desc) + '</p>' : '') + '</div></section>\n' +
      '<div class="meta">' + (t.version ? '<span>Phiên bản: <b id="ver2">' + esc(t.version) + '</b></span>' : '') + '<span>Yêu cầu: <b>' + esc(t.req || 'SketchUp 2021+') + '</b>' + (t.category === 'su' ? ' và <b>TKK Center</b>' : '') + '</span>' +
      ((t.price_year || t.price_life) ? '<span>Bản quyền: <b>' + [t.price_year ? money(t.price_year).replace(' đ', '') + '/năm' : '', t.price_life ? money(t.price_life).replace(' đ', '') + ' vĩnh viễn' : ''].filter(Boolean).join(' · ') + '</b> (1 máy)</span>' : '<span><b>Miễn phí</b></span>') + '</div>\n' +
      '<div class="btns">' + (dl ? '<a class="btn dl" id="dl" href="' + esc(dl) + '">⬇ Tải ' + esc(t.name) + '</a>' : '') +
      (t.category === 'su' && t.id !== 'tkk-center' ? '<a class="btn buy" href="' + SITE + '/update/tkk_center.rbz">⬇ Tải TKK Center</a>' : '') +
      ((t.price_year || t.price_life) ? '<a class="btn buy" href="#mua">Giá & cách mua</a>' : '') + '</div>\n' +
      (yid ? '<div class="vid"><iframe src="https://www.youtube.com/embed/' + yid + '" title="' + esc(t.name) + '" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>\n' : '') +
      (t.slogan ? '<p class="tag">' + esc(t.slogan) + '</p>\n' : '') +
      (feats ? '<section class="feat">\n' + feats + '\n</section>\n' : '') + gallery + '\n' + price + '\n</main>\n' +
      '<footer><div class="w">Công ty cổ phần kiến trúc nội thất TKK · Zalo/Hotline 0972 432 199 · <a href="../">tkktool.vn</a></div></footer>\n' +
      (t.version_file ? '<script>\nfetch("../update/' + t.version_file + '",{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(v){if(!v)return;var a=document.getElementById("ver"),b=document.getElementById("ver2"),d=document.getElementById("dl");if(v.version){if(a)a.textContent="v"+v.version;if(b)b.textContent=v.version}if(d&&/^https:\\/\\/tkktool\\.vn\\//.test(v.download_url||""))d.href=v.download_url}).catch(function(){});\n</script>\n' : '') +
      '</body>\n</html>\n';
  }

  // ---------------------------------------------------------------- Xem trước
  function b64(bytes) { var s = '', c = 0x8000; for (var i = 0; i < bytes.length; i += c) s += String.fromCharCode.apply(null, bytes.subarray(i, i + c)); return btoa(s); }
  function utf8b64(str) { return b64(new TextEncoder().encode(str)); }
  function ext(n) { return low(n.split('.').pop()); }

  function plan(p, list, oldDl) {
    var t = p.tool, files = [], old = list.filter(function (x) { return x.id === t.id; })[0];
    var icon = old && old.icon ? old.icon : 'img/tkk-center.svg';
    if (p.icon) { icon = 'img/' + t.id + '.' + ext(p.icon.name); files.push({ path: icon, bytes: p.icon.bytes }); }
    var imgs = p.images.map(function (im, i) { var path = t.id + '/anh-' + (i + 1) + '.' + ext(im.name); files.push({ path: path, bytes: im.bytes }); return 'anh-' + (i + 1) + '.' + ext(im.name); });
    // Zip không có ảnh thì giữ ảnh đã đăng lần trước
    if (!imgs.length && old && Array.isArray(old.images)) imgs = old.images.slice();
    // Zip không có .rbz thì giữ link tải cũ (từ danh sách, hoặc từ file version.json đã đăng)
    var dl = (old && old.dl) || oldDl || '';
    if (p.rbz) {
      dl = SITE + '/update/' + p.rbz.name;
      files.push({ path: 'update/' + p.rbz.name, bytes: p.rbz.bytes });
      var v = JSON.stringify({ version: t.version, changelog: String(t.changelog || ''), download_url: dl }, null, 2) + '\n';
      files.push({ path: 'update/' + t.version_file, text: v });
      files.push({ path: 'update/' + t.id + '/version.json', text: v });
    } else if (t.version_file) {
      dl = dl || '';
    }
    var entry = Object.assign({}, old || {}, {
      id: t.id, name: t.name, cat: t.category, sub: t.sub || '', version: t.version || (old && old.version) || '',
      req: t.req || 'SketchUp 2021+', icon: icon, y: t.price_year, l: t.price_life, badge: t.badge || '',
      order: +t.order || (old && old.order) || (list.length + 1) * 10, desc: t.desc || '',
      video: t.video || '', page: t.id + '/', dl: dl, version_file: t.version_file || (old && old.version_file) || '', images: imgs
    });
    if (t.extra) entry.extra = t.extra;
    if (p.rbz) entry.version = t.version;
    var next = list.filter(function (x) { return x.id !== t.id; });
    next.push(entry); next.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    files.push({ path: 'data/tools.json', text: JSON.stringify(next, null, 1) + '\n' });
    files.push({ path: t.id + '/index.html', text: pageHtml(t, icon, imgs, dl) });
    return { files: files, isNew: !old, entry: entry };
  }

  function loadList() {
    return fetch('../data/tools.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : []; }).catch(function () { return []; });
  }

  function show(p) {
    var t = p.tool;
    return Promise.all([loadList(), fetch('../update/' + t.id + '/version.json?_=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })]).then(function (rs) {
      var list = rs[0], oldDl = /^https:\/\/tkktool\.vn\//.test(rs[1].download_url || '') ? rs[1].download_url : '';
      p.oldDl = oldDl;
      var pl = plan(p, list, oldDl);
      $('prev').hidden = false;
      $('pvTitle').textContent = (pl.isNew ? 'Bài MỚI: ' : 'Sửa bài: ') + t.name + (t.version ? ' v' + t.version : '');
      $('pvList').innerHTML = pl.files.map(function (f) { return '<li><code>' + esc(f.path) + '</code></li>'; }).join('');
      $('pvWarn').textContent = p.rbz ? '' : 'Không có file .rbz trong zip: chỉ cập nhật nội dung bài, giữ nguyên file tải cũ.';
      // Xem trước: ảnh mới trong zip chưa có trên web nên hiện bằng dữ liệu tạm; các file khác lấy từ web
      var html = pl.files.filter(function (f) { return /index\.html$/.test(f.path); })[0].text;
      pl.files.forEach(function (f) {
        if (!f.bytes || /\.rbz$/.test(f.path)) return;
        var rel = f.path.indexOf(t.id + '/') === 0 ? f.path.slice(t.id.length + 1) : '../' + f.path;
        var mime = /\.svg$/.test(f.path) ? 'image/svg+xml' : /\.png$/.test(f.path) ? 'image/png' : /\.webp$/.test(f.path) ? 'image/webp' : 'image/jpeg';
        html = html.split('"' + rel + '"').join('"' + URL.createObjectURL(new Blob([f.bytes], { type: mime })) + '"');
      });
      $('pvFrame').srcdoc = html.replace('<head>', '<head><base href="' + new URL('../' + t.id + '/', location.href).href + '">');
      $('pub').disabled = !token();
      $('pubMsg').textContent = token() ? '' : 'Cần lưu mã truy cập GitHub (bước 1) trước khi đăng.';
      pkg = p;
    });
  }

  function onFile(f) {
    if (!f) return;
    $('st').textContent = 'Đang đọc ' + f.name + '…'; $('prev').hidden = true; pkg = null;
    readZip(f).then(show).then(function () { $('st').textContent = 'Đã đọc xong ' + f.name + '. Kiểm tra bên dưới rồi bấm Đăng lên web.'; })
      .catch(function (e) { $('st').textContent = '⚠ ' + e.message; });
  }
  var drop = $('drop');
  drop.addEventListener('click', function () { $('file').click(); });
  $('file').addEventListener('change', function (e) { onFile(e.target.files[0]); e.target.value = ''; });
  ['dragenter', 'dragover'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove('on'); }); });
  drop.addEventListener('drop', function (e) { onFile(e.dataTransfer.files[0]); });

  // ---------------------------------------------------------------- Đăng (1 commit)
  $('pub').onclick = function () {
    if (!pkg || !token()) return;
    var btn = $('pub'); btn.disabled = true; $('pubMsg').textContent = 'Đang đăng…';
    var ref, baseTree, pl;
    gh('/git/ref/heads/' + BRANCH).then(function (r) {
      ref = r.object.sha; return gh('/git/commits/' + ref);
    }).then(function (c) {
      baseTree = c.tree.sha;
      // Đọc danh sách tool mới nhất NGAY TRÊN KHO (không dùng bản web có thể còn cũ)
      return gh('/contents/data/tools.json?ref=' + ref).then(function (f) {
        return JSON.parse(decodeURIComponent(escape(atob(f.content.replace(/\n/g, '')))));
      }).catch(function () { return []; });
    }).then(function (list) {
      pl = plan(pkg, list, pkg.oldDl);
      return Promise.all(pl.files.map(function (f) {
        return gh('/git/blobs', { method: 'POST', body: f.bytes ? { content: b64(f.bytes), encoding: 'base64' } : { content: utf8b64(f.text), encoding: 'base64' } })
          .then(function (b) { return { path: f.path, mode: '100644', type: 'blob', sha: b.sha }; });
      }));
    }).then(function (tree) {
      return gh('/git/trees', { method: 'POST', body: { base_tree: baseTree, tree: tree } });
    }).then(function (tr) {
      var t = pkg.tool;
      return gh('/git/commits', { method: 'POST', body: { message: (pl.isNew ? 'Thêm tool ' : 'Cập nhật tool ') + t.name + (t.version ? ' v' + t.version : '') + ' (trang Admin)', tree: tr.sha, parents: [ref] } });
    }).then(function (c) {
      return gh('/git/refs/heads/' + BRANCH, { method: 'PATCH', body: { sha: c.sha } });
    }).then(function () {
      var t = pkg.tool;
      $('pubMsg').innerHTML = '✔ Đã đăng. Khoảng 1–2 phút nữa web cập nhật: <a href="' + SITE + '/' + t.id + '/" target="_blank">' + SITE + '/' + t.id + '/</a>';
    }).catch(function (e) {
      $('pubMsg').textContent = '⚠ Chưa đăng được: ' + e.message; btn.disabled = false;
    });
  };

  showTok(); checkTok();
})();
