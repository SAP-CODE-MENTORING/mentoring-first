/* 멘토링 주차 설정 + 주차 이동 바 + 잠금
   - 각 주차 HTML의 </body> 바로 앞에 <script src="weeks.js"></script> 한 줄
   - index.html도 이 파일의 설정(MENTORING)을 같이 씀 */
(function () {
  // ===== 설정: 여기만 고치면 됨 =====
  var CONFIG = {
    prefix: 'CL7_2_Week',
    // 첫 화면·상단 바에 보이는 이름
    team: 'SAP CODE 7반 · 멘토링 2조',
    // 첫 화면 카드에 보이는 주차별 주제 (비워 두면 '준비 중')
    titles: {
      1: 'HW-2C · Dictionary · Function Module 복습',
      2: '시험 4번 다시 풀기 · Include · 버그 고치기',
      3: '시험 6번 ALV 코드 리뷰 · 모듈풀 맛보기 · 버그 고치기',
      4: 'SQL 다지기 · INSERT/UPDATE/DELETE · JOIN 맛보기 · 버그 고치기',
      5: '4A · 4B 어려움 Task · ALV 이벤트 · 버그 고치기',
      6: '디버깅 · EX07 코드 리뷰하며 디버깅 · 잘못된 JOIN(참고)'
    },
    // 주차별 공개 날짜 (그날 0시부터 열림) - 보통 목요일, 3주차는 수요일
    openDates: {
      1: '2026-11-26',
      2: '2026-12-03',
      3: '2026-12-09', // 3주차는 수요일 진행
      4: '2026-12-17',
      5: '2026-12-23', // 5주차는 수요일 진행
      6: '2026-12-29' // 6주차 진행은 12/30(수), 하루 먼저 공개
    }
  };
  // =================================

  var maxWeek = Object.keys(CONFIG.openDates).length;

  function openDate(n) {
    var p = CONFIG.openDates[n].split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]); // 브라우저 현지 시각 0시
  }

  // ----- 멘토 모드: 잠금 무시 -----
  // 1) 내 PC에서 열 때(file://, localhost)는 항상 멘토 모드
  // 2) 배포 주소에서는 ?preview 로 한 번 열면 그 브라우저에 기억됨
  // 3) ?preview=off 로 열면 해제 (조원 화면 확인용)
  var MENTOR_KEY = 'mentoring-mentor';
  var mentor = (function () {
    var w = window;
    try {
      if (window.top.location.href) w = window.top; // index 안 iframe이면 바깥 주소 기준
    } catch (e) {}

    var host = w.location.hostname;
    if (w.location.protocol === 'file:' || host === 'localhost' || host === '127.0.0.1') {
      return true;
    }

    var q = w.location.search;
    try {
      if (/[?&]preview=off\b/.test(q)) {
        localStorage.removeItem(MENTOR_KEY);
        return false;
      }
      if (/[?&]preview\b/.test(q)) {
        localStorage.setItem(MENTOR_KEY, '1');
        return true;
      }
      return localStorage.getItem(MENTOR_KEY) === '1';
    } catch (e) {
      return /[?&]preview\b/.test(q) && !/[?&]preview=off\b/.test(q);
    }
  })();

  function isPreview() {
    return mentor;
  }

  // 실제 공개일이 지났는지 (멘토 모드와 상관없이)
  function isReleased(n) {
    return new Date() >= openDate(n);
  }

  function isOpen(n) {
    return isPreview() || isReleased(n);
  }

  function label(n) {
    var d = openDate(n);
    return (d.getMonth() + 1) + '/' + d.getDate();
  }

  function labelLong(n) {
    return label(n) + ' (' + '일월화수목금토'.charAt(openDate(n).getDay()) + ')';
  }

  function title(n) {
    return (CONFIG.titles && CONFIG.titles[n]) || '';
  }

  window.MENTORING = {
    prefix: CONFIG.prefix,
    maxWeek: maxWeek,
    isOpen: isOpen,
    isReleased: isReleased,
    openLabel: label,
    openLabelLong: labelLong,
    title: title,
    team: CONFIG.team,
    isPreview: isPreview
  };

  // ----- 멘토용 메모: 멘토 모드가 아니면 화면에서 숨김 -----
  // (화면에서만 숨기는 것이라 페이지 소스에는 그대로 남아 있음)
  if (!isPreview()) {
    var memo = document.getElementById('mentor');
    if (memo) memo.parentNode.removeChild(memo);

    var memoLinks = document.querySelectorAll('a[href="#mentor"]');
    for (var i = 0; i < memoLinks.length; i++) {
      var item = memoLinks[i].closest('li') || memoLinks[i];
      item.parentNode.removeChild(item);
    }
  }

  // ----- 왼쪽 목차 (넓은 화면에서만) -----
  // 페이지 위쪽 목차(nav.toc)를 그대로 읽어서 왼쪽에 고정 목차를 만든다.
  // 섹션 안의 소제목(h3.step)은 지금 보고 있는 섹션 아래에만 펼쳐 보여 준다.
  (function sideToc() {
    var toc = document.querySelector('nav.toc');
    if (!toc) return;

    var inFrame = window.self !== window.top;
    var st = document.createElement('style');
    st.textContent =
      // 넓은 화면: 본문 왼쪽에 고정 / 좁은 화면(창 반쪽 등): 왼쪽 아래 '목차' 버튼으로 열고 닫기
      '.side-toc{position:fixed;z-index:60;top:' + (inFrame ? '1.2rem' : 'calc(var(--wknav-h,3.3rem) + 1rem)') + ';width:13.5rem;' +
      'max-height:calc(100vh - ' + (inFrame ? '2.4rem' : 'var(--wknav-h,3.3rem) - 2rem') + ');overflow:auto;' +
      'font-family:var(--font-body,sans-serif);font-size:.82rem;line-height:1.45;padding:.2rem .2rem .6rem}' +
      '.st-btn{display:none;position:fixed;z-index:61;left:1rem;top:' + (inFrame ? '.8rem' : 'calc(var(--wknav-h,3.3rem) + .6rem)') + ';cursor:pointer;' +
      'font:600 .82rem var(--font-body,sans-serif);color:var(--fg,#1b2330);background:var(--paper,#fff);' +
      'border:1px solid var(--line,#dde3ea);border-radius:999px;padding:.45rem .95rem;box-shadow:0 2px 8px rgba(0,0,0,.12)}' +
      '.st-btn:hover{background:var(--accent-soft,#e9f0fb)}' +
      '@media (min-width:1320px){.side-toc{left:max(1rem,calc(50% - 25rem - 15.5rem))}}' +
      '@media (max-width:1319px){' +
        '.st-btn{display:block}' +
        '.side-toc{left:0;top:0;bottom:0;max-height:none;width:16rem;padding:' + (inFrame ? '3.4rem' : 'calc(var(--wknav-h,3.3rem) + 3.1rem)') + ' .6rem 2rem;' +
        'background:var(--paper,#fff);border-right:1px solid var(--line,#dde3ea);box-shadow:4px 0 16px rgba(0,0,0,.12);' +
        'transform:translateX(-105%);transition:transform .18s ease;visibility:hidden}' +
        '.side-toc.open{transform:none;visibility:visible}' +
        // 고정: 패널을 열어 둔 채 본문을 오른쪽으로 밀기
        'html.st-pinned .st-btn{display:none}' +
        'html.st-pinned .side-toc{transform:none;visibility:visible;box-shadow:none;width:14.5rem;' +
        'top:' + (inFrame ? '0' : 'var(--wknav-h,3.3rem)') + ';padding:1rem .6rem 2rem}' +
        'html.st-pinned body{padding-left:14.5rem}' +
        '.side-toc .st-pin{display:inline-block}' +
      '}' +
      '.st-pin{display:none;float:right;margin:-.15rem .2rem 0 0;cursor:pointer;font:600 .72rem var(--font-body,sans-serif);' +
      'color:var(--accent,#2357a8);background:var(--paper,#fff);border:1px solid var(--line,#dde3ea);border-radius:999px;padding:.1rem .55rem}' +
      '.st-pin:hover{background:var(--accent-soft,#e9f0fb)}' +
      '.side-toc .st-h{font-family:var(--font-head,inherit);font-weight:700;font-size:.74rem;letter-spacing:.06em;' +
      'color:var(--muted,#5a6574);margin:0 0 .5rem .55rem}' +
      '.side-toc ol{list-style:none;margin:0;padding:0}' +
      '.side-toc a{display:block;padding:.28rem .55rem;border-radius:6px;color:var(--muted,#5a6574);text-decoration:none;' +
      'border-left:2px solid transparent}' +
      '.side-toc a:hover{background:var(--accent-soft,#e9f0fb);color:var(--accent,#2357a8)}' +
      '.side-toc li.on > a{color:var(--accent,#2357a8);font-weight:700;border-left-color:var(--accent,#2357a8);' +
      'background:color-mix(in srgb,var(--accent,#2357a8) 7%,transparent)}' +
      '.side-toc ol.sub{display:none;margin:.1rem 0 .3rem .7rem}' +
      '.side-toc li.on > ol.sub{display:block}' +
      '.side-toc ol.sub a{font-size:.76rem;padding:.2rem .55rem}' +
      '.side-toc ol.sub li.cur > a{color:var(--fg,#1b2330);font-weight:600}' +
      '.side-toc .st-ref{margin-top:1rem;padding-top:.8rem;border-top:1px solid var(--line,#dde3ea)}' +
      '.side-toc a.ext{color:var(--accent,#2357a8)}' +
      '.side-toc .st-sh{font-size:.72rem;font-weight:600;color:var(--muted,#5a6574);opacity:.85;margin:.2rem 0 .15rem .55rem}' +
      '.side-toc .st-ref ol{margin-left:.75rem}' +
      '.side-toc .st-sh.st-sep{margin-top:.55rem;padding-top:.55rem;border-top:1px dashed var(--line,#dde3ea)}' +
      '.side-toc .st-top{margin:.6rem 0 0 .55rem;font-size:.76rem}' +
      '.side-toc .st-top a{display:inline;padding:0;border:0;color:var(--accent,#2357a8)}' +
      '@media print{.side-toc,.st-btn{display:none!important}}';
    document.head.appendChild(st);

    var side = document.createElement('nav');
    side.className = 'side-toc';
    side.id = 'side-toc';
    side.setAttribute('aria-label', '왼쪽 목차');
    document.body.appendChild(side);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'st-btn';
    btn.setAttribute('aria-controls', 'side-toc');
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '☰ 목차';
    document.body.appendChild(btn);

    function setOpen(o) {
      side.classList.toggle('open', o);
      btn.setAttribute('aria-expanded', o ? 'true' : 'false');
      btn.textContent = o ? '✕ 닫기' : '☰ 목차';
    }
    function narrow() { return window.matchMedia('(max-width:1319px)').matches; }
    function pinned() { return document.documentElement.classList.contains('st-pinned'); }
    function setPin(on) {
      document.documentElement.classList.toggle('st-pinned', on);
      try { localStorage.setItem('mt_toc_pin', on ? '1' : '0'); } catch (e) {}
      if (!on) setOpen(false);
      var pb = side.querySelector('.st-pin');
      if (pb) pb.textContent = on ? '고정 해제' : '📌 고정';
    }
    try { if (localStorage.getItem('mt_toc_pin') === '1') document.documentElement.classList.add('st-pinned'); } catch (e) {}
    btn.addEventListener('click', function () { setOpen(!side.classList.contains('open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    document.addEventListener('click', function (e) {
      if (!pinned() && side.classList.contains('open') && !side.contains(e.target) && e.target !== btn) setOpen(false);
    });

    var items = [];

    function cleanText(el) {
      var c = el.cloneNode(true);
      var junk = c.querySelectorAll('.must,.opt,.star,.xback,.refl,button');
      for (var j = 0; j < junk.length; j++) junk[j].parentNode.removeChild(junk[j]);
      return c.textContent.replace(/\s+/g, ' ').trim();
    }

    function build() {
      items = [];
      var wk = location.pathname.match(/Week(\d+)\.html$/i);
      var html = '<div class="st-h"><button type="button" class="st-pin">' + (pinned() ? '고정 해제' : '📌 고정') + '</button>' +
                 (wk ? wk[1] + '주차 ' : '') + '목차</div><ol>';
      var links = toc.querySelectorAll('a[href^="#"]');
      for (var i = 0; i < links.length; i++) {
        var id = links[i].getAttribute('href').slice(1);
        var sec = document.getElementById(id);
        if (!sec) continue;
        var item = { id: id, el: sec, subs: [] };
        var hs = sec.querySelectorAll('h3.step');
        var sub = '';
        for (var k = 0; k < hs.length; k++) {
          var h = hs[k];
          if (h.closest('[hidden]')) continue;
          if (!h.id) h.id = id + '-s' + (k + 1);
          item.subs.push(h);
          sub += '<li data-s="' + h.id + '"><a href="#' + h.id + '">' + cleanText(h) + '</a></li>';
        }
        items.push(item);
        html += '<li data-id="' + id + '"><a href="#' + id + '">' + links[i].textContent + '</a>' +
                (sub ? '<ol class="sub">' + sub + '</ol>' : '') + '</li>';
      }
      html += '</ol>';
      // 강사님 자료: 문제 풀다가 바로 찾아볼 수 있게 (새 탭으로 열기)
      html += '<div class="st-ref"><div class="st-h">📘 참고 자료</div>' +
        '<div class="st-sh">강사님 자료</div><ol>' +
        '<li><a class="ext" href="https://jungds.github.io/abap-basic/" target="abap_basic">ABAP 첫걸음 교재 ↗</a></li>' +
        '<li><a class="ext" href="https://pages-chi-blond.vercel.app/roadmap/abap" target="sap_dev_academy">SAP Developer Academy ↗</a></li>' +
        '</ol>' +
        '<div class="st-sh st-sep">더 연습하기</div><ol>' +
        '<li><a class="ext" href="https://sap-code-self-study.github.io/self-study/" target="self_study">🛠️ 추가 실습 ↗</a></li>' +
        '</ol></div>';
      side.innerHTML = html;
      spy();
    }

    function spy() {
      var line = 140, cur = null, curSub = null;
      for (var i = 0; i < items.length; i++) {
        if (items[i].el.getBoundingClientRect().top <= line) cur = items[i];
      }
      if (!cur && items.length) cur = items[0];
      if (cur) {
        for (var k = 0; k < cur.subs.length; k++) {
          var r = cur.subs[k].getBoundingClientRect();
          if (r.height && r.top <= line) curSub = cur.subs[k];
        }
      }
      var lis = side.querySelectorAll('li');
      for (var j = 0; j < lis.length; j++) {
        var li = lis[j];
        if (li.hasAttribute('data-id')) li.classList.toggle('on', !!cur && li.getAttribute('data-id') === cur.id);
        else li.classList.toggle('cur', !!curSub && li.getAttribute('data-s') === curSub.id);
      }
    }

    side.addEventListener('click', function (e) {
      if (e.target.closest('.st-pin')) { setPin(!pinned()); return; }
      var a = e.target.closest('a'); if (!a) return;
      if (a.classList.contains('ext')) return; // 바깥 링크는 그대로 새 탭으로
      var href = a.getAttribute('href');
      e.preventDefault();
      if (href === '#') { window.scrollTo({ top: 0 }); return; }
      if (narrow() && !pinned()) setOpen(false);
      var t = document.getElementById(href.slice(1)); if (!t) return;
      var d = t.closest('details'); while (d) { d.open = true; d = d.parentElement ? d.parentElement.closest('details') : null; }
      var top = t.getBoundingClientRect().top + window.pageYOffset - (inFrame ? 16 : 64);
      window.scrollTo({ top: top });
    });

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { ticking = false; spy(); });
    }, { passive: true });
    // 단계 체크(1단계 해결 등)로 숨은 부분이 나타나면 목차 다시 만들기
    document.addEventListener('change', function (e) {
      if (e.target && e.target.closest && e.target.closest('.gate')) setTimeout(build, 0);
    });

    build();

    // 맨 위로 버튼 (오른쪽 아래) - 페이지에 이미 있으면 그대로 사용
    // (페이지 쪽 버튼이 이 스크립트보다 아래에 있을 수 있어서 문서를 다 읽은 뒤 확인)
    var addTop = function () {
    if (!document.querySelector('.to-top')) {
      var ts = document.createElement('style');
      ts.textContent =
        '.to-top{position:fixed;right:1.2rem;bottom:1.2rem;z-index:50;cursor:pointer;font:600 .82rem var(--font-body,sans-serif);' +
        'color:var(--fg,#1b2330);background:var(--paper,#fff);border:1px solid var(--line,#dde3ea);border-radius:999px;' +
        'padding:.45rem .9rem;box-shadow:0 2px 8px rgba(0,0,0,.12);opacity:0;pointer-events:none;transition:opacity .15s}' +
        '.to-top.show{opacity:1;pointer-events:auto}@media print{.to-top{display:none}}';
      document.head.appendChild(ts);
      var tt = document.createElement('button');
      tt.type = 'button'; tt.className = 'to-top'; tt.textContent = '▲ 맨 위로';
      tt.addEventListener('click', function () { window.scrollTo({ top: 0 }); });
      document.body.appendChild(tt);
      var chk = function () { tt.classList.toggle('show', window.pageYOffset > 900); };
      window.addEventListener('scroll', chk, { passive: true }); chk();
    }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addTop);
    else addTop();
  })();

  // index.html에서 설정만 읽으려고 불렀으면 여기서 끝
  if (!/Week\d+\.html$/i.test(location.pathname)) return;

  var current = parseInt(location.pathname.match(/Week(\d+)\.html$/i)[1], 10);

  // ----- 잠긴 주차를 주소로 직접 열었을 때 -----
  if (current && CONFIG.openDates[current] && !isOpen(current)) {
    document.title = current + '주차 · 아직 공개 전';
    document.body.innerHTML =
      '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;' +
      'font-family:\'Noto Sans KR\',\'Malgun Gothic\',sans-serif;background:#fbfcfd;color:#1b2330;text-align:center">' +
      '<div><div style="font-size:2.5rem">🔒</div>' +
      '<h1 style="font-size:1.3rem;margin:.6rem 0">' + current + '주차는 아직 공개 전이에요</h1>' +
      '<p style="color:#5a6574">' + label(current) + '에 열려요.</p>' +
      '<p><a href="index.html" style="color:#2357a8">멘토링 첫 화면으로</a></p></div></div>';
    return;
  }

  // ----- 이동 바 (index 안에서 열렸으면 index의 페이징을 사용) -----
  if (window.self !== window.top) return;

  var css = document.createElement('style');
  css.textContent =
    '.wk-nav{position:sticky;top:0;z-index:50;display:flex;flex-wrap:wrap;gap:.4rem;align-items:center;' +
    'padding:.55rem 1rem;background:var(--paper,#fff);border-bottom:1px solid var(--line,#dde3ea);' +
    'font-family:var(--font-body,sans-serif);font-size:.9rem}' +
    '.wk-nav > a,.wk-nav > span:not(.dd),.wk-nav .dd-btn{padding:.25rem .7rem;border-radius:999px;text-decoration:none;' +
    'border:1px solid var(--line,#dde3ea);color:var(--fg,#1b2330);background:var(--paper,#fff);font:inherit;cursor:pointer}' +
    '.wk-nav > a:hover,.wk-nav .dd-btn:hover{background:var(--accent-soft,#e9f0fb)}' +
    '.wk-nav .off{opacity:.35;cursor:default}' +
    '.wk-nav .home{margin-right:auto;font-weight:700}' +
    '.wk-nav .wk-btn{min-width:6.2rem;font-weight:700}' +
    '.wk-nav .refs .dd-btn{border-color:#b9cbe8;color:var(--accent,#2357a8);font-weight:600}' +
    '.wk-nav > span.mentor{border-color:#e0b84c;background:#fff6dc;color:#7a5a00;font-size:.8rem;cursor:default}' +
    '.wk-nav .dd{position:relative;display:inline-block}' +
    '.wk-nav .dd-menu{position:absolute;top:calc(100% + .35rem);left:50%;transform:translateX(-50%);z-index:70;display:grid;gap:.15rem;' +
    'min-width:11rem;padding:.35rem;background:var(--paper,#fff);border:1px solid var(--line,#dde3ea);border-radius:12px;' +
    'box-shadow:0 6px 20px rgba(27,35,48,.14)}' +
    '.wk-nav .dd-menu[hidden]{display:none}' +
    '.wk-nav .dd-menu.right{left:auto;right:0;transform:none}' +
    '.wk-nav .dd-menu a,.wk-nav .dd-menu span{display:block;padding:.4rem .7rem;border-radius:8px;color:var(--fg,#1b2330);' +
    'text-decoration:none;white-space:nowrap}' +
    '.wk-nav .dd-menu a:hover{background:var(--accent-soft,#e9f0fb);color:var(--accent,#2357a8)}' +
    '.wk-nav .dd-menu .on{background:var(--accent,#2357a8);color:#fff;font-weight:700}' +
    '.wk-nav .dd-menu .off{opacity:.45}' +
    '.wk-nav .dd-menu .pre{color:var(--muted,#5a6574)}' +
    '.wk-nav .dd-menu .dd-sep{margin:.3rem .7rem .1rem;padding:.45rem 0 0;border-top:1px solid var(--line,#dde3ea);border-radius:0;' +
    'color:#8a94a3;font-size:.74rem;font-weight:700}' +
    '.wk-nav .dd-menu .dd-sep.first{margin-top:.1rem;padding-top:0;border-top:0}' +
    '@media (max-width:560px){.wk-nav .refs .lbl{display:none}}';
  document.head.appendChild(css);

  var nav = document.createElement('nav');
  nav.className = 'wk-nav';
  document.body.insertBefore(nav, document.body.firstChild);

  // 열린 주차 중 바로 앞·뒤 주차
  var prevW = 0, nextW = 0;
  for (var q = current - 1; q >= 1; q--) { if (isOpen(q)) { prevW = q; break; } }
  for (var r = current + 1; r <= maxWeek; r++) { if (isOpen(r)) { nextW = r; break; } }

  var menu = '';
  for (var n = 1; n <= maxWeek; n++) {
    // 공개일 전 주차는 멘토 모드여도 자물쇠 표시 (멘토는 눌러서 미리 볼 수 있음)
    var lockTxt = isReleased(n) ? n + '주차' : '🔒 ' + n + '주차 · ' + label(n) + ' 오픈';
    if (n === current) {
      menu += '<span class="on">' + lockTxt + '</span>';
    } else if (isOpen(n)) {
      menu += '<a href="' + CONFIG.prefix + n + '.html"' + (isReleased(n) ? '' : ' class="pre"') + '>' + lockTxt + '</a>';
    } else {
      menu += '<span class="off">' + lockTxt + '</span>';
    }
  }

  var html = '<a class="home" href="index.html">' + CONFIG.team + '</a>';
  html += prevW ? '<a href="' + CONFIG.prefix + prevW + '.html" title="이전 주차">‹</a>' : '<span class="off">‹</span>';
  html += '<span class="dd"><button type="button" class="dd-btn wk-btn" aria-haspopup="true" aria-expanded="false">' +
          current + '주차 ▾</button><span class="dd-menu" hidden>' + menu + '</span></span>';
  html += nextW ? '<a href="' + CONFIG.prefix + nextW + '.html" title="다음 주차">›</a>' : '<span class="off">›</span>';
  html += '<span class="dd refs"><button type="button" class="dd-btn" aria-haspopup="true" aria-expanded="false">📘 <span class="lbl">참고 자료</span> ▾</button>' +
          '<span class="dd-menu right" hidden>' +
          '<span class="dd-sep first">강사님 자료</span>' +
          '<a href="https://jungds.github.io/abap-basic/" target="abap_basic">ABAP 첫걸음 교재 ↗</a>' +
          '<a href="https://pages-chi-blond.vercel.app/roadmap/abap" target="sap_dev_academy">SAP Developer Academy ↗</a>' +
          '<span class="dd-sep">더 연습하기</span>' +
          '<a href="https://sap-code-self-study.github.io/self-study/" target="self_study">🛠️ 추가 실습 ↗</a>' +
          '</span></span>';
  if (isPreview()) {
    html += '<span class="mentor" title="공개 전 주차도 보이는 상태">멘토 모드</span>';
  }
  nav.innerHTML = html;

  // 이동 바 높이 (좁은 화면에서 두 줄이 되면 목차 버튼·목차 위치도 같이 내려가게)
  function navH() { document.documentElement.style.setProperty('--wknav-h', nav.offsetHeight + 'px'); }
  navH();
  window.addEventListener('resize', navH);

  // 펼침 메뉴 열고 닫기
  function closeMenus(except) {
    var ms = nav.querySelectorAll('.dd-menu');
    for (var i = 0; i < ms.length; i++) {
      if (ms[i] === except) continue;
      ms[i].hidden = true;
      ms[i].parentNode.querySelector('.dd-btn').setAttribute('aria-expanded', 'false');
    }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.wk-nav .dd-btn');
    if (b) {
      var m = b.parentNode.querySelector('.dd-menu');
      closeMenus(m);
      m.hidden = !m.hidden;
      b.setAttribute('aria-expanded', m.hidden ? 'false' : 'true');
      return;
    }
    if (!(e.target.closest && e.target.closest('.wk-nav .dd-menu')) || e.target.closest('a')) closeMenus();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });
})();
