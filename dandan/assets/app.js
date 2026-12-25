/* 단단 DANDAN — 공통 스크립트(상품 데이터·장바구니·헤더·모션) */
(function () {
  'use strict';

  var P = [
    { id: 'choco',  name: '꾸덕 초코',   en: 'CHOCO',  color: '#5A3325', on: '#FFF4E4', taste: '진한 다크 코코아에 단맛은 가볍게.', note: '디저트가 당길 때', price: 29800, list: 34800, rate: 4.9, rev: 2184, tag: 'BEST' },
    { id: 'banana', name: '든든 바나나', en: 'BANANA', color: '#FFD43B', on: '#1B1411', taste: '익숙한 바나나우유 맛, 첫 팩으로 가장 무난해요.', note: '처음이라면', price: 29800, list: 34800, rate: 4.9, rev: 1957, tag: 'BEST' },
    { id: 'berry',  name: '새콤 딸기',   en: 'BERRY',  color: '#FF7096', on: '#1B1411', taste: '딸기우유보다 산뜻하게, 끝맛은 새콤하게.', note: '오후 4시 출출할 때', price: 29800, list: 34800, rate: 4.8, rev: 1203, tag: '' },
    { id: 'grain',  name: '고소 곡물',   en: 'GRAIN',  color: '#E9C58C', on: '#1B1411', taste: '미숫가루처럼 고소해서 아침 한 끼로 든든해요.', note: '아침 대신', price: 29800, list: 34800, rate: 4.8, rev: 988, tag: '' },
    { id: 'cookie', name: '바삭 쿠키',   en: 'COOKIE', color: '#232845', on: '#FFF4E4', taste: '쿠키앤크림 그대로, 밤 간식 대신 한 팩.', note: '야식이 생각날 때', price: 29800, list: 34800, rate: 4.9, rev: 1436, tag: 'NEW' },
    { id: 'matcha', name: '쌉쌀 말차',   en: 'MATCHA', color: '#5E9F48', on: '#FFF4E4', taste: '쌉쌀한 말차라테, 달지 않은 맛을 찾는다면.', note: '단맛이 싫다면', price: 29800, list: 34800, rate: 4.7, rev: 642, tag: 'NEW' }
  ];
  var SET = { id: 'sampler', name: '단단 6종 맛보기 세트', en: 'SAMPLER', color: '#FF4B26', on: '#FFF4E4', taste: '여섯 가지 맛을 한 팩씩. 내 입맛부터 찾아보세요.', note: '고민된다면', price: 16900, list: 19800, rate: 4.9, rev: 3120, tag: '첫 주문 추천' };
  var ALL = P.concat([SET]);
  var FREE = 30000;
  var KEY = 'dandan-cart-v1';

  function won(n) { return n.toLocaleString('ko-KR') + '원'; }
  function find(id) { for (var i = 0; i < ALL.length; i++) if (ALL[i].id === id) return ALL[i]; return null; }
  function img(p) { return 'images/' + (p.id === 'sampler' ? 'set-all' : 'pack-' + p.id) + '.png'; }
  function unit(p, opt) { return opt === '24' ? Math.round(p.price * 1.86 / 100) * 100 : p.price; }

  /* 장바구니 */
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { cart = []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) {} render(); }
  function add(id, qty, opt) {
    opt = opt || '12';
    var p = find(id); if (!p) return;
    var hit = null;
    cart.forEach(function (c) { if (c.id === id && c.opt === opt) hit = c; });
    if (hit) hit.qty += qty || 1; else cart.push({ id: id, qty: qty || 1, opt: opt });
    save();
    toast(p.name + ' 담았어요');
    bump();
  }
  function optLabel(p, opt) { return p.id === 'sampler' ? '6팩(맛별 1팩)' : (opt === '24' ? '24팩 박스' : '12팩 박스'); }
  function total() { return cart.reduce(function (s, c) { var p = find(c.id); return s + (p ? unit(p, c.opt) * c.qty : 0); }, 0); }
  function count() { return cart.reduce(function (s, c) { return s + c.qty; }, 0); }

  var els = {};
  function render() {
    document.querySelectorAll('[data-cart-count]').forEach(function (n) { n.textContent = count(); });
    if (!els.list) return;
    var t = total();
    els.list.innerHTML = cart.length ? cart.map(function (c, i) {
      var p = find(c.id);
      return '<div class="ci"><div class="ci-img" style="background:' + p.color + '"><img src="' + img(p) + '" alt=""></div>' +
        '<div><p class="ci-name">' + p.name + '</p><p class="ci-opt">' + optLabel(p, c.opt) + '</p>' +
        '<div class="qty"><button type="button" data-q="' + i + '" data-d="-1" aria-label="수량 빼기">−</button><span class="num">' + c.qty + '</span><button type="button" data-q="' + i + '" data-d="1" aria-label="수량 더하기">+</button></div></div>' +
        '<div><p class="ci-price num">' + won(unit(p, c.opt) * c.qty) + '</p><button type="button" class="ci-del" data-del="' + i + '">삭제</button></div></div>';
    }).join('') : '<p class="cart-empty">장바구니가 비어 있어요.<br>오늘의 첫 팩을 골라 보세요.</p>';
    els.sum.textContent = won(t);
    var left = FREE - t;
    els.free.innerHTML = (left > 0 ? '<b class="num">' + won(left) + '</b> 더 담으면 무료배송' : '무료배송 조건을 채웠어요') +
      '<div class="cart-bar"><i style="width:' + Math.min(100, t / FREE * 100) + '%"></i></div>';
  }
  function openCart() { document.documentElement.classList.add('is-cart'); }
  function closeCart() { document.documentElement.classList.remove('is-cart'); }
  function bump() {
    document.querySelectorAll('.hd-cart').forEach(function (b) {
      if (!b.animate) return;
      b.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }

  var tt;
  function toast(msg) {
    var t = document.querySelector('.toast'); if (!t) return;
    t.textContent = msg; t.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 1800);
  }

  function buildCart() {
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="cart-dim" data-cart-close></div>' +
      '<aside class="cart" aria-label="장바구니"><div class="cart-hd"><h2>장바구니</h2><button type="button" class="cart-x" data-cart-close aria-label="닫기">×</button></div>' +
      '<div class="cart-free"></div><div class="cart-list"></div>' +
      '<div class="cart-ft"><div class="cart-sum"><span>합계</span><strong class="num">0원</strong></div>' +
      '<a class="btn btn-red" href="#" data-checkout>주문하기</a></div></aside><div class="toast" role="status"></div>';
    while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
    els.list = document.querySelector('.cart-list');
    els.sum = document.querySelector('.cart-sum strong');
    els.free = document.querySelector('.cart-free');
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-add]');
      if (a) { e.preventDefault(); var q = a.getAttribute('data-qty-from'); var o = a.getAttribute('data-opt-from');
        add(a.getAttribute('data-add'), q ? +document.querySelector(q).textContent : 1, o ? (document.querySelector(o + ':checked') || {}).value : '12'); return; }
      if (e.target.closest('[data-cart-open]')) { e.preventDefault(); openCart(); return; }
      if (e.target.closest('[data-cart-close]')) { closeCart(); return; }
      if (e.target.closest('[data-checkout]')) { e.preventDefault(); toast(cart.length ? '포트폴리오 데모라 실제 결제는 되지 않아요' : '먼저 상품을 담아 주세요'); return; }
      var q2 = e.target.closest('[data-q]');
      if (q2) { var c = cart[+q2.getAttribute('data-q')]; c.qty = Math.max(1, c.qty + +q2.getAttribute('data-d')); save(); return; }
      var d = e.target.closest('[data-del]');
      if (d) { cart.splice(+d.getAttribute('data-del'), 1); save(); return; }
      if (e.target.closest('.hd-menu')) { document.documentElement.classList.toggle('is-menu'); return; }
      if (e.target.closest('.mnav a')) document.documentElement.classList.remove('is-menu');
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeCart(); document.documentElement.classList.remove('is-menu'); } });

    var hd = document.querySelector('.hd');
    function onScroll() { if (hd) hd.classList.toggle('is-scrolled', window.scrollY > 8); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

    motion();
  }

  /* 모션: 제목 줄 나누기 · 숫자 올리기 · 스크롤 등장 · 시차 이동 */
  var REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function splitLines(el) {
    if (el.classList.contains('lr')) return;
    var parts = el.innerHTML.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map(function (h) { return '<span class="ln"><span>' + h.trim() + '</span></span>'; }).join('');
    el.classList.add('lr');
  }
  function countUp(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    if (REDUCE) { el.textContent = to.toFixed(dec); return; }
    var t0 = null, dur = 1300;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (to * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(step);
    }
    el.textContent = (0).toFixed(dec);
    requestAnimationFrame(step);
  }
  var io = null;
  function watch(nodes) {
    [].forEach.call(nodes, function (n) {
      if (!io) { n.classList.add('in'); if (n.hasAttribute('data-count')) countUp(n); return; }
      io.observe(n);
    });
  }
  function motion() {
    document.querySelectorAll('[data-lines]').forEach(splitLines);
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (!x.isIntersecting) return;
          x.target.classList.add('in');
          if (x.target.hasAttribute('data-count')) countUp(x.target);
          io.unobserve(x.target);
        });
      }, { rootMargin: '0px 0px -8% 0px' });
    }
    watch(document.querySelectorAll('.rv, .lr, .zoom, [data-count]'));

    var px = [].slice.call(document.querySelectorAll('[data-px]'));
    if (!px.length || REDUCE) return;
    var ticking = false;
    function run() {
      var vh = window.innerHeight;
      px.forEach(function (n) {
        var r = n.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var off = (r.top + r.height / 2 - vh / 2) * parseFloat(n.getAttribute('data-px'));
        n.style.translate = '0 ' + (-off).toFixed(1) + 'px';
      });
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(run); } }, { passive: true });
    window.addEventListener('resize', run);
    run();
  }

  window.DANDAN = { watch: function (n) { watch(n); }, products: P, set: SET, all: ALL, find: find, img: img, won: won, unit: unit, add: add, toast: toast };
  document.addEventListener('DOMContentLoaded', function () { buildCart(); bind(); render(); });
})();
