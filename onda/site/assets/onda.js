(() => {
  'use strict';

  function init() {
    const one = (query, scope = document) => scope.querySelector(query);
    const all = (query, scope = document) => [...scope.querySelectorAll(query)];
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const mobile = matchMedia('(max-width: 960px)');
    const header = one('.od-header');
    const topButton = one('.od-top');
    const process = one('.od-process');

    if (header) {
      const favicon = one('link#od-favicon', document.head) || document.createElement('link');
      favicon.id = 'od-favicon';
      favicon.rel = 'icon';
      favicon.type = 'image/svg+xml';
      favicon.setAttribute('sizes', 'any');
      favicon.href = 'data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%223.0%202%2079.8%2073.0%22%20width%3D%2280%22%20height%3D%2273%22%3E%3Cpath%20d%3D%22M54%2015.8%20A28%2028%200%201%200%2068%2040%22%20fill%3D%22none%22%20stroke%3D%22%231F3D2B%22%20stroke-width%3D%2211%22%20stroke-linecap%3D%22round%22%2F%3E%3Cpath%20d%3D%22M68%2040%20C76%2030%2076%2016%2066%208%20C58%2018%2060%2032%2068%2040%20Z%22%20fill%3D%22%23C8A97E%22%2F%3E%3C%2Fsvg%3E';
      document.head.append(favicon);

      const nav = one('.od-nav', header);
      const toggle = one('.od-toggle', header);
      const expanders = all('.od-expand', nav);
      const mega = open => header.classList.toggle('od-open', open && !mobile.matches);
      const drawer = open => {
        header.classList.toggle('od-expanded', open);
        document.body.classList.toggle('od-locked', open && (document.body.classList.contains('od-page') || !!one('#od-imweb')));
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
        if (!open) expanders.forEach(button => button.setAttribute('aria-expanded', 'false'));
      };
      all('.od-links a', nav).forEach(a => {
        if (a.pathname === location.pathname) a.setAttribute('aria-current', 'page');
      });
      nav.addEventListener('mouseenter', () => mega(true));
      nav.addEventListener('mouseleave', () => mega(false));
      nav.addEventListener('focusin', () => mega(true));
      nav.addEventListener('focusout', event => {
        if (!nav.contains(event.relatedTarget)) mega(false);
      });
      toggle.addEventListener('click', () => {
        const open = !header.classList.contains('od-expanded');
        drawer(open);
        if (open) expanders[0].focus({preventScroll:true});
      });
      expanders.forEach(button => button.addEventListener('click', () => {
        const expand = button.getAttribute('aria-expanded') !== 'true';
        expanders.forEach(other => other.setAttribute('aria-expanded', String(expand && button === other)));
      }));
      nav.addEventListener('click', event => {
        if (event.target.closest('a')) drawer(false);
      });
      header.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
          if (mobile.matches) {
            drawer(false);
            toggle.focus();
          } else {
            const item = event.target.closest('.od-group');
            if (item) one('.od-navlink',item).focus();
            mega(false);
          }
        }
        if (event.key === 'Tab' && header.classList.contains('od-expanded')) {
          const first = one('.od-logo',header);
          if (event.shiftKey && event.target === first) {
            event.preventDefault();
            toggle.focus();
          } else if (!event.shiftKey && event.target === toggle) {
            event.preventDefault();
            first.focus();
          }
        }
      });
      mobile.addEventListener('change', () => {
        mega(false);
        drawer(false);
      });
    }

    // 스크롤 한 프레임당 한 번만 크기와 진행 위치 계산
    let ticking = false;
    const update = () => {
      ticking = false;
      header?.classList.toggle('od-compact', scrollY > 32);
      topButton?.classList.toggle('od-show', scrollY > 480);
      if (!process) return;
      const rect = process.getBoundingClientRect();
      const pixels = motion.matches ? rect.height : innerHeight * .65 - rect.top;
      process.style.setProperty('--od-progress', Math.min(100, Math.max(0, pixels / rect.height * 100)) + '%');
      all('li',process).forEach(li => {
        const marker = li.offsetTop + (innerWidth <= 740 ? 11 : li.offsetHeight / 2);
        li.classList.toggle('od-done', marker <= pixels);
      });
    };
    const schedule = () => {
      if (!ticking) requestAnimationFrame(update);
      ticking = true;
    };
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    window.addEventListener('load',schedule);
    motion.addEventListener('change',schedule);
    topButton?.addEventListener('click', () => scrollTo({top:0,behavior:motion.matches?'instant':'smooth'}));

    const slides = one('.od-slides');
    if (slides) {
      const images = all('img', slides);
      const controls = one('.od-controls');
      const pause = one('.od-pause',controls);
      let index = 0;
      let stopped = motion.matches;
      let timer;
      function play() {
        clearTimeout(timer);
        const paused = stopped || document.hidden;
        slides.classList.toggle('od-stopped',paused);
        pause.classList.toggle('od-paused',stopped);
        pause.setAttribute('aria-label', stopped ? '사진 전환 재생' : '사진 전환 정지');
        if (!paused) timer = setTimeout(() => show(index + 1), 6800);
      }
      function show(next) {
        index = (next + images.length) % images.length;
        images.forEach((img,i) => img.classList.toggle('od-active', i === index));
        slides.classList.add('od-ready');
        one('.od-current',controls).textContent = String(index+1).padStart(2,'0');
        controls.style.setProperty('--od-width', (index+1) / images.length * 100 + '%');
        play();
      }
      pause.addEventListener('click', () => { stopped = !stopped; play(); });
      all('[data-step]',controls).forEach(button => {
        button.addEventListener('click', () => show(index + Number(button.dataset.step)));
      });
      document.addEventListener('visibilitychange', play);
      motion.addEventListener('change', () => { stopped = motion.matches; play(); });
      show(0);
    }

    // 산업별 제품 · 사업장 안내
    all('.od-switch').forEach(group => {
      const tabs = all('[role="tab"]',group);
      function select(target) {
        tabs.forEach(tab => {
          const active = tab === target;
          tab.setAttribute('aria-selected',String(active));
          tab.tabIndex = active ? 0 : -1;
          document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
        });
      }
      tabs.forEach((tab,i) => {
        tab.addEventListener('click', () => select(tab));
        tab.addEventListener('keydown', event => {
          const next = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[event.key];
          if (next === undefined) return;
          event.preventDefault();
          const target = tabs[(next+tabs.length)%tabs.length];
          select(target);
          target.focus();
        });
      });
    });

    // 수치는 문서에 완성값을 보존하고 첫 노출 때만 변화
    function count(element) {
      const end = Number(element.dataset.count);
      const start = performance.now();
      const format = new Intl.NumberFormat('ko-KR');
      function frame(time) {
        const p = motion.matches ? 1 : Math.max(0, Math.min(1,(time-start)/1300));
        element.textContent = format.format(Math.round(end * (1 - (1-p)**3)));
        if (p < 1) requestAnimationFrame(frame);
      }
      frame(start);
    }
    if (!motion.matches && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const element = entry.target;
          observer.unobserve(element);
          if (element.hasAttribute('data-count')) count(element);
          else if (!element.contains(document.activeElement)) element.classList.add('od-enter');
        });
      }, {threshold:0});
      all('.od-sec [data-reveal]').forEach(section => {
        if (section.getBoundingClientRect().top < innerHeight) return;
        observer.observe(section);
      });
      all('.od-sec [data-count]').forEach(el => observer.observe(el));
    }
    all('.od-footer [data-dialog]').forEach(button => {
      button.addEventListener('click', () => document.getElementById(button.dataset.dialog)?.showModal());
    });
    function openPost() {
      const target = document.getElementById(location.hash.slice(1));
      if (!target?.matches('.od-news details')) return;
      all('.od-news details').forEach(item => { item.open = item === target; });
      target.scrollIntoView();
    }
    openPost();
    window.addEventListener('hashchange',openPost);

    // 견적 화면은 입력만 가능. 파일과 입력값을 어디에도 전송하지 않음.
    const form = one('.od-form');
    if (form) {
      form.addEventListener('submit',event => event.preventDefault());
      const product = new URLSearchParams(location.search).get('product');
      const select = one('#od-product',form);
      if (product && [...select.options].some(option => option.value === product)) select.value = product;
      const quantity = one('#od-quantity',form);
      const ranges = {
        film:['10,000매 미만','10,000매 이상 30,000매 미만','30,000매 이상'],
        cushion:['2롤 미만','2롤 이상 48롤 미만','48롤 이상'],
        pulp:['1,000개 미만','1,000개 이상 50,000개 미만','50,000개 이상']
      };
      const fallback = [...quantity.options].slice(1).map(option => option.text);
      function updateQuantity() {
        quantity.selectedIndex = 0;
        (ranges[select.value] || fallback).forEach((label,i) => { quantity.options[i+1].text = label; });
      }
      select.addEventListener('change',updateQuantity);
      if (select.value) updateQuantity();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once:true});
  else init();
})();
