/* ============================================================
   수원역량강화 AI 실습 스튜디오 - 공통 동작
   - 옵션 A: 복사 + 타깃 AI 새 창 자동 열기 (한 번 클릭)
   - 챕터 완료 체크 localStorage 저장
   ============================================================ */

(function () {
  // ---- 사이트 설정 주입 ----
  // site-config.js의 window.SITE_CONFIG를 읽어 헤더·푸터·<title>을 자동으로 채웁니다.
  function escapeHtml(v) {
    return String(v == null ? '' : v)
      .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;').replaceAll("'", '&#039;');
  }
  function applySiteConfig() {
    const c = window.SITE_CONFIG || {};
    // 헤더 .site-title — programTitle / appSubtitle
    document.querySelectorAll('.site-title').forEach(el => {
      const t = c.programTitle ? escapeHtml(c.programTitle) : '';
      const s = c.appSubtitle ? `<em>${escapeHtml(c.appSubtitle)}</em>` : '';
      el.innerHTML = t && s ? `${t}<br>${s}` : (t || s);
    });
    // 헤더 .site-meta — date / weekday
    document.querySelectorAll('.site-meta').forEach(el => {
      const d = c.date ? escapeHtml(c.date) : '';
      const w = c.weekday ? escapeHtml(c.weekday) : '';
      el.innerHTML = d && w ? `${d} ${w}` : (d || w);
    });
    // 푸터 좌측 — site-config.footerNote (없으면 빈 칸)
    document.querySelectorAll('.site-footer-note').forEach(el => {
      el.innerHTML = c.footerNote ? String(c.footerNote).replace(/\n/g, '<br>') : '';
    });
    // <title> — 챕터 자체 제목 뒤에 " | programTitle appSubtitle" 자동 부착
    const suffix = [c.programTitle, c.appSubtitle].filter(Boolean).join(' ');
    if (suffix) {
      const cur = (document.title || '').trim();
      document.title = cur ? `${cur} | ${suffix}` : suffix;
    }
    // 강의안 다운로드 링크 — data-lecture-link 속성을 가진 a 태그에 자동 연결
    document.querySelectorAll('[data-lecture-link]').forEach(a => {
      if (c.lectureFile) {
        a.href = `./${encodeURI(c.lectureFile)}`;
        a.setAttribute('download', c.lectureFile);
        const label = a.querySelector('.lecture-label') || a;
        if (c.lectureLabel) label.textContent = c.lectureLabel;
        a.hidden = false;
      } else {
        a.hidden = true;
      }
    });
  }

  // DOM이 준비되기 전 호출돼도 안전하게
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applySiteConfig);
  } else {
    applySiteConfig();
  }

  // ---- 토스트 ----
  function toast(message) {
    let el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.className = 'toast';
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1800);
  }

  // ---- 클립보드 복사 (폴백 포함) ----
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        return true;
      } catch (e2) {
        return false;
      }
    }
  }

  // ---- 옵션 A 핵심: 복사 + 타깃 AI 열기 ----
  // 사용:
  //   <button class="run-btn" data-prompt-target="#prompt1" data-gem-url="https://...">실행하기</button>
  //   <pre id="prompt1">프롬프트 내용...</pre>
  document.addEventListener('click', async function (e) {
    const btn = e.target.closest('.run-btn');
    if (!btn) return;

    const targetSel = btn.dataset.promptTarget;
    const gemUrl = btn.dataset.gemUrl;
    if (!targetSel) return;

    const promptEl = document.querySelector(targetSel);
    if (!promptEl) {
      toast('프롬프트를 찾을 수 없습니다');
      return;
    }
    const text = (promptEl.innerText || promptEl.textContent || '').trim();
    if (!text) {
      toast('프롬프트가 비어 있습니다');
      return;
    }

    // 1) 복사 먼저
    const ok = await copyText(text);

    // 2) Gem 새 창 열기 (사용자 클릭 컨텍스트라 팝업 차단 거의 안 됨)
    if (gemUrl && gemUrl.trim()) {
      window.open(gemUrl, '_blank', 'noopener,noreferrer');
    }

    // 3) 버튼 상태
    const label = btn.querySelector('.btn-text');
    const original = label ? label.textContent : null;
    if (label) label.textContent = '복사 + 열림';
    btn.classList.add('done');
    setTimeout(() => {
      if (label && original) label.textContent = original;
      btn.classList.remove('done');
    }, 2000);

    toast(ok ? '복사됨 · Gem 창이 열렸습니다' : '복사 실패 · 새 창만 열렸습니다');
  });

  // ---- 진행도 체크 (localStorage) ----
  function getProgress() {
    try {
      return JSON.parse(localStorage.getItem('suwon-ai-progress') || '{}');
    } catch (e) { return {}; }
  }
  function setProgress(obj) {
    try { localStorage.setItem('suwon-ai-progress', JSON.stringify(obj)); } catch (e) {}
  }

  document.addEventListener('change', function (e) {
    const cb = e.target;
    if (!cb.matches('input[type=checkbox][data-progress-key]')) return;
    const key = cb.dataset.progressKey;
    const all = getProgress();
    if (cb.checked) all[key] = true;
    else delete all[key];
    setProgress(all);

    const label = document.querySelector(`label[for="${cb.id}"]`);
    if (label) label.classList.toggle('done', cb.checked);
  });

  // 진행도 복원
  document.addEventListener('DOMContentLoaded', function () {
    const all = getProgress();
    document.querySelectorAll('input[type=checkbox][data-progress-key]').forEach(cb => {
      if (all[cb.dataset.progressKey]) {
        cb.checked = true;
        const label = document.querySelector(`label[for="${cb.id}"]`);
        if (label) label.classList.add('done');
      }
    });

    // 홈에서 챕터 목록에 완료 표시
    document.querySelectorAll('.chapter-list a[data-progress-key]').forEach(a => {
      if (all[a.dataset.progressKey]) {
        a.style.opacity = '0.65';
        const t = a.querySelector('.title');
        if (t) t.style.textDecoration = 'line-through';
      }
    });
  });
})();
