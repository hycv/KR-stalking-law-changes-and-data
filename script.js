/* ── 1. NAV scroll shadow + active ── */
const topnav   = document.getElementById('topnav');
const sections = document.querySelectorAll('section[id]');
const navAs    = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  topnav.classList.toggle('scrolled', window.scrollY > 10);
  let cur = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 80) cur = s.id; });
  navAs.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + cur));
}, { passive: true });


/* ── 2. HAMBURGER ── */
const navHam   = document.getElementById('navHam');
const navLinks = document.getElementById('navLinks');
let menuOpen   = false;

navHam.addEventListener('click', () => {
  menuOpen = !menuOpen;
  Object.assign(navLinks.style, menuOpen ? {
    display:'flex', flexDirection:'column', position:'absolute',
    top:'var(--nav-h)', left:'0', right:'0',
    background:'var(--nav-bg)', padding:'16px 24px 20px',
    borderBottom:'1px solid var(--line)', gap:'18px',
    backdropFilter:'blur(12px)'
  } : { display:'none' });
  const s = navHam.querySelectorAll('span');
  s[0].style.transform = menuOpen ? 'rotate(45deg) translate(4px,4px)' : '';
  s[1].style.opacity   = menuOpen ? '0' : '';
  s[2].style.transform = menuOpen ? 'rotate(-45deg) translate(4px,-4px)' : '';
});


/* ── 3. MODAL ── */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('open');
  document.body.style.overflow = 'hidden';
  el.querySelector('.modal-close')?.focus();
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('open');
  document.body.style.overflow = '';
}

document.querySelectorAll('[data-modal]').forEach(btn =>
  btn.addEventListener('click', () => openModal(btn.dataset.modal)));
document.querySelectorAll('[data-close]').forEach(btn =>
  btn.addEventListener('click', () => closeModal(btn.dataset.close)));
document.querySelectorAll('.modal-overlay').forEach(o =>
  o.addEventListener('click', e => { if (e.target === o) closeModal(o.id); }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape')
    document.querySelectorAll('.modal-overlay.open').forEach(m => closeModal(m.id));
});


/* ── 4. TIMELINE DRAG SCROLL ── */
const tlOuter = document.getElementById('tlOuter');
let isDragging = false, dragStartX = 0, dragScrollLeft = 0, hasDragged = false;

tlOuter.addEventListener('mousedown', e => {
  isDragging     = true;
  hasDragged     = false;
  dragStartX     = e.pageX - tlOuter.offsetLeft;
  dragScrollLeft = tlOuter.scrollLeft;
  tlOuter.classList.add('dragging');
});
window.addEventListener('mouseup', () => {
  isDragging = false;
  tlOuter.classList.remove('dragging');
});
window.addEventListener('mousemove', e => {
  if (!isDragging) return;
  e.preventDefault();
  const walk = (e.pageX - tlOuter.offsetLeft - dragStartX) * 1.3;
  if (Math.abs(walk) > 4) hasDragged = true;
  tlOuter.scrollLeft = dragScrollLeft - walk;
});
tlOuter.addEventListener('click', e => { if (hasDragged) e.stopPropagation(); }, true);


/* ── 5. INTERSECTION OBSERVER ── */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.08 });

document.querySelectorAll('.fade-in').forEach(el => io.observe(el));
document.querySelectorAll('.tl-node').forEach((n, i) => {
  n.style.transitionDelay = `${i * 0.07}s`;
  io.observe(n);
});

const pastBanner = document.getElementById('pastBanner');
if (pastBanner) io.observe(pastBanner);


/* ── 6. PAST BANNER POSITIONING ── */
function positionPastBanner() {
  const track     = document.getElementById('tlTrack');
  const n2021     = document.getElementById('node2021');
  const banner    = document.getElementById('pastBanner');
  const arrowLine = document.getElementById('pastArrowLine');
  if (!track || !n2021 || !banner) return;
  if (window.innerWidth <= 767) return;

  const trackRect  = track.getBoundingClientRect();
  const n2021Rect  = n2021.getBoundingClientRect();
  const bannerRight = n2021Rect.left + n2021Rect.width / 2 - trackRect.left;

  const card2021   = n2021.querySelector('.tl-card');
  const cardBottom = card2021
    ? (card2021.getBoundingClientRect().bottom - trackRect.top + track.scrollTop)
    : 160;

  banner.style.top   = (cardBottom + 14) + 'px';
  banner.style.left  = '0px';
  banner.style.width = bannerRight + 'px';

  const pastCard = banner.querySelector('.past-card');
  if (pastCard && arrowLine) {
    const lineW = Math.max(20, bannerRight - pastCard.offsetWidth - 12);
    arrowLine.style.width = lineW + 'px';
  }
}

window.addEventListener('load', positionPastBanner);
window.addEventListener('resize', positionPastBanner);
setTimeout(positionPastBanner, 300);


/* ── 7. LANGUAGE TOGGLE ── */
const langBtns = document.querySelectorAll('.lang-btn');
let currentLang = 'ko';

function applyLang(lang) {
  currentLang = lang;
  document.documentElement.lang = lang === 'ko' ? 'ko' : 'en';
  langBtns.forEach(b => b.classList.toggle('active', b.dataset.lang === lang));

  document.querySelectorAll('[data-ko]').forEach(el => {
    const val = lang === 'ko' ? el.dataset.ko : (el.dataset.en || el.dataset.ko);
    if (!val) return;
    if (val.includes('<')) el.innerHTML = val;
    else el.textContent = val;
  });

  // hero title — re-render with em tag
  const titleSpan = document.querySelector('.hero-title span');
  if (titleSpan) {
    titleSpan.innerHTML = lang === 'ko'
      ? '스토킹 범죄: 데이터와 관련 법 흐름으로 살펴보는 현황'
      : 'Stalking Crime in Korea: A Data- and Law-Driven Overview';
  }

  // footer refs toggle
  const refsKo = document.getElementById('refs-ko');
  const refsEn = document.getElementById('refs-en');
  if (refsKo && refsEn) {
    refsKo.style.display = lang === 'ko' ? '' : 'none';
    refsEn.style.display = lang === 'en' ? '' : 'none';
  }

  // data-year for mobile CSS ::before
  document.querySelectorAll('[data-year-ko]').forEach(el => {
    el.dataset.year = lang === 'ko' ? el.dataset.yearKo : el.dataset.yearEn;
  });

  // charts
  if (typeof window.updateChartLang === 'function') {
    window.updateChartLang(lang);
  }
}

langBtns.forEach(btn =>
  btn.addEventListener('click', () => applyLang(btn.dataset.lang))
);


/* ── 8. CHARTS (Chart.js — bilingual) ── */
(function() {
  const C_ACCENT = '#8b6a3e';
  const C_LIGHT  = '#d4bfa0';
  const C_MUTED  = '#b0a89e';
  const C_LINE   = '#e2ddd6';

  Chart.defaults.font.family = "'Noto Sans KR', sans-serif";
  Chart.defaults.color       = '#6b6560';

  const STR = {
    ko: {
      gender:     ['여성', '남성'],
      relation:   ['전·현 애인', '기타', '타인', '이웃·친구·직장', '지인', '가족·친족'],
      reportLbl:  '112 신고 건수',
      reportUnit: v => v >= 10000 ? (v/10000).toFixed(0)+'만' : v.toLocaleString(),
      reportTip:  v => ` ${v.toLocaleString()}건`,
      lawLabel:   '법 시행 (2021.10)',
      violation:  ['2021', '2024', '2025 상반기'],
      violUnit:   v => ` ${v.toLocaleString()}건`,
    },
    en: {
      gender:     ['Female', 'Male'],
      relation:   ['Current/ex-partner', 'Other', 'Stranger', 'Neighbour/friend/colleague', 'Acquaintance', 'Family'],
      reportLbl:  '112 stalking reports',
      reportUnit: v => v >= 10000 ? (v/10000).toFixed(1)+'0k' : v.toLocaleString(),
      reportTip:  v => ` ${v.toLocaleString()} reports`,
      lawLabel:   'Law enacted (Oct 2021)',
      violation:  ['2021', '2024', '2025 H1'],
      violUnit:   v => ` ${v.toLocaleString()} cases`,
    }
  };

  let lang = 'ko';
  let chartGender, chartRelation, chartReports, chartViolation;

  /* CHART 1: 성별 도넛 */
  chartGender = new Chart(document.getElementById('chartGender'), {
    type: 'doughnut',
    data: {
      labels: STR.ko.gender,
      datasets: [{ data: [76.8, 23.2], backgroundColor: [C_ACCENT, C_LIGHT], borderWidth: 0, hoverOffset: 4 }]
    },
    options: {
      cutout: '70%',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.parsed}%` } }
      },
      animation: { duration: 800 }
    }
  });

  /* CHART 2: 관계 수평 바 */
  chartRelation = new Chart(document.getElementById('chartRelation'), {
    type: 'bar',
    data: {
      labels: STR.ko.relation,
      datasets: [{
        data: [31.6, 27.9, 16.4, 11.4, 6.9, 5.7],
        backgroundColor: [C_ACCENT, '#a67c52', C_LIGHT, C_LIGHT, C_MUTED, C_MUTED],
        borderRadius: 4,
        borderSkipped: false
      }]
    },
    options: {
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => ` ${ctx.parsed.x}%` } }
      },
      scales: {
        x: { grid: { color: C_LINE }, ticks: { callback: v => v+'%', font: { size: 12 } }, max: 40 },
        y: { grid: { display: false }, ticks: { font: { size: 12 } } }
      },
      animation: { duration: 800 }
    }
  });

  /* CHART 3: 신고 추이 라인 — x축 중앙 정렬 */
  const reportYears = ['2018','2019','2020','2021','2022','2023','2024'];
  const reportData  = [2772, 5468, 4515, 14509, 29565, 31824, 31947];

  const lawLinePlugin = {
    id: 'lawLine',
    afterDraw(chart) {
      const idx  = 3;
      const meta = chart.getDatasetMeta(0);
      if (!meta.data[idx]) return;
      const x     = meta.data[idx].x;
      const c     = chart.ctx;
      const yAxis = chart.scales.y;
      const lbl   = STR[lang].lawLabel;
      c.save();
      c.setLineDash([4,4]);
      c.strokeStyle = 'rgba(139,106,62,0.45)';
      c.lineWidth   = 1.5;
      c.beginPath(); c.moveTo(x, yAxis.top); c.lineTo(x, yAxis.bottom); c.stroke();
      c.restore();
      c.save();
      c.font = '500 11px "Noto Sans KR",sans-serif';
      const tw = c.measureText(lbl).width;
      const ph = 18, pw = tw+16, lx = x-pw/2, ly = yAxis.top-ph-6;
      c.fillStyle = 'rgba(139,106,62,0.12)';
      c.beginPath(); c.roundRect(lx, ly, pw, ph, 4); c.fill();
      c.strokeStyle = 'rgba(139,106,62,0.35)'; c.lineWidth = 0.8; c.setLineDash([]); c.stroke();
      c.fillStyle = C_ACCENT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(lbl, x, ly + ph/2);
      c.restore();
    }
  };

  chartReports = new Chart(document.getElementById('chartReports'), {
    type: 'line',
    data: {
      labels: reportYears,
      datasets: [{
        label: STR.ko.reportLbl,
        data: reportData,
        borderColor: C_ACCENT,
        backgroundColor: 'rgba(139,106,62,0.08)',
        borderWidth: 2.5,
        pointBackgroundColor: C_ACCENT,
        pointRadius: 5,
        pointHoverRadius: 7,
        fill: true,
        tension: 0.35
      }]
    },
    options: {
      layout: { padding: { top: 32, left: 0, right: 0 } },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => STR[lang].reportTip(ctx.parsed.y) } }
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { font: { size: 12 } },
          /* 양쪽에 동일한 여백 줘서 중앙 정렬 효과 */
          offset: true,
          bounds: 'ticks'
        },
        y: {
          grid: { color: C_LINE },
          ticks: { callback: v => STR[lang].reportUnit(v), font: { size: 12 } }
        }
      },
      animation: { duration: 900 }
    },
    plugins: [lawLinePlugin]
  });

  /* CHART 4: 위반 바 */
  chartViolation = new Chart(document.getElementById('chartViolation'), {
    type: 'bar',
    data: {
      labels: STR.ko.violation,
      datasets: [{
        data: [58, 878, 462],
        backgroundColor: [C_LIGHT, C_ACCENT, '#c49060'],
        borderRadius: 5,
        borderSkipped: false
      }]
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: ctx => STR[lang].violUnit(ctx.parsed.y) } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: 12 } } },
        y: { grid: { color: C_LINE }, ticks: { font: { size: 12 } } }
      },
      animation: { duration: 800 }
    }
  });

  /* 언어 전환 시 차트 업데이트 */
  window.updateChartLang = function(newLang) {
    lang = newLang;
    const s = STR[newLang];
    chartGender.data.labels = s.gender;
    chartGender.update('none');
    chartRelation.data.labels = s.relation;
    chartRelation.update('none');
    chartReports.data.datasets[0].label = s.reportLbl;
    chartReports.update('none');
    chartViolation.data.labels = s.violation;
    chartViolation.update('none');
  };

})();
