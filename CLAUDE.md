# CLAUDE.md — AI 실습 스튜디오 작업 지침

이 문서는 **Claude Code가 이 프로젝트를 이어 작업할 때 따라야 할 규칙과 컨텍스트**를 담고 있습니다. 새로운 챕터를 추가하거나 디자인을 손볼 때 가장 먼저 읽어 주세요.

---

## 1. 프로젝트 컨텍스트

- **목적**: 강사가 진행하는 AI 강의의 실습 파트를 수강생이 한 화면에서 편하게 따라할 수 있도록 한 정적 웹사이트. 강의마다 재사용 가능하도록 강의 정보는 `assets/site-config.js` 한 파일로 분리되어 있음.
- **현재 적용 강의**: "수원역량강화" (2026.05.18). 강의안 출처는 Canva 디자인 `DAHJC4kUynA` (154p)와 같이 배포되는 `AI 역량강화 일반.pdf`.
- **수강생**: 교육행정직 공무원 (40~50대 다수, 디지털 친숙도 다양).
- **배포 형태**: 정적 웹사이트. Vercel · Netlify · GitHub Pages 어디든 OK. 강의안 PDF·이미지 등 참고 자료는 같은 저장소(asset)로 함께 배포.

---

## 2. 핵심 UX 원칙 (양보 불가)

1. **한 번 클릭 = 복사 + 새 창 열기**
   - 큰 버튼 하나만 누르면 프롬프트가 클립보드에 복사되면서, 동시에 해당 챕터에 맞는 Gemini 또는 NotebookLM 새 탭이 열림.
   - 수강생은 새 탭에서 `Ctrl+V`만 누르면 끝.
   - 이 동작은 `assets/chapter.js`의 클릭 핸들러가 처리.
2. **Gem URL은 사용자 만들기 페이지로**
   - 강사가 미리 만든 Gem 공유 링크가 아니라, **수강생이 직접 Gem을 만들 수 있도록 Gemini 홈(`https://gemini.google.com/`) 또는 NotebookLM 홈(`https://notebooklm.google.com/`)으로** 보냄.
3. **변수 입력란 금지**
   - 강의 진도가 빡빡해서 입력란 채우는 시간이 부담. 모든 프롬프트는 그대로 복사해서 쓰면 동작하도록 작성.
4. **모바일 반응형 필수** — 강의장에서 폰으로 따라하는 수강생도 있음.
5. **챕터 순서 = 강의 진행 순서** — `data/chapters.json`의 배열 순서와 `num` 필드가 강의 진행 순서와 일치.

---

## 3. 디자인 톤 (반드시 유지)

- **컨셉**: 차분한 종이결 에디토리얼 + 잉크 + 도장 적색
- **색상**: `--bg #F5EFE4` 미색 배경, `--ink #1C1815` 잉크 본문, `--accent #B23A1F` 도장 적색, `--good #3B6E47` / `--warn #8B5A1A` 보조
- **폰트**: Noto Serif KR (본문/제목), JetBrains Mono (코드/메타)
- **금지**:
  - 보라 그라데이션
  - Inter · Roboto · Arial 등 시스템/제네릭 폰트
  - 이모지 남용 (필수 아이콘 외)
  - 형광색, 네온 효과
- 모든 색·폰트는 `assets/style.css`의 CSS 변수로 관리. 새 색을 도입하기 전에 기존 변수로 가능한지 검토.

---

## 4. 폴더 구조

```
.
├── README.md                       # 사람용 안내
├── CLAUDE.md                       # ← 이 파일
├── .gitignore
├── index.html                      # 홈 (챕터 목록, chapters.json 자동 로드)
├── vercel.json
├── assets/
│   ├── site-config.js              # ★ 강의별로 편집하는 한 파일 (제목·날짜·강의안 파일명)
│   ├── style.css                   # 공통 스타일
│   └── chapter.js                  # 복사+새 창, 진행도 저장, site-config 주입
├── chapters/
│   ├── 01-custom-settings.html
│   ├── 02-prompt-making.html
│   ├── 03-gem-builder.html
│   ├── 04-notebook-rag.html
│   ├── 05-minutes.html
│   ├── 06-budget-summary.html
│   ├── 07-budget-request.html
│   ├── 08-ocr-items.html
│   ├── 09-hdd-serial.html
│   ├── 10-spreadsheet.html
│   └── 11-facility.html
├── data/
│   └── chapters.json               # 챕터 메타 (id, num, title, target, gemUrl)
└── AI 역량강화 일반.pdf             # 강의안 (다른 강의로 교체 시 site-config.js의 lectureFile만 갱신)
```

---

## 5. 강의 정보 한 곳에서 바꾸기

다른 강의에서 재사용할 때는 **`assets/site-config.js`만 편집**:

```js
window.SITE_CONFIG = {
  programTitle: "수원역량강화",            // 헤더 큰 글씨 1줄
  appSubtitle: "AI 실습 스튜디오",          // 헤더 큰 글씨 2줄
  date: "2026.05.18",                      // 헤더 우상단 1줄
  weekday: "月",                            // 헤더 우상단 2줄 (요일/회차 등, 비워도 됨)
  lectureFile: "AI 역량강화 일반.pdf",      // 홈 다운로드 버튼 ("" 로 두면 숨김)
  lectureLabel: "강의안 PDF 다운받기",
  footerNote: ""                            // 푸터 좌측 텍스트 (빈 칸 가능)
};
```

`chapter.js`의 `applySiteConfig()`가:
- 헤더 `.site-title`·`.site-meta` 자동 갱신
- 푸터 `.site-footer-note` 자동 갱신 (없으면 빈 칸)
- `<title>`에 ` | programTitle appSubtitle` 자동 부착
- `[data-lecture-link]` 태그(현재 `index.html`의 강의안 버튼)에 `lectureFile`을 href·download로 채움

각 챕터 HTML의 `<title>`에는 강의명을 적지 않습니다 — `<title>챕터 8 · 영수증 OCR 물품내역</title>` 까지만.

---

## 6. 새 챕터 추가 절차

### Step 1. 챕터 정의
- 챕터 번호 (`num`) — 강의 진행 순서
- 챕터 제목 (한 줄)
- 사용할 AI 도구 → `target` (예: "Gemini", "NotebookLM", "Gemini Gem")
- 새 탭으로 보낼 URL → `gemUrl` (Gemini 홈 또는 NotebookLM 홈 권장)
- 프롬프트 본문 — 변수 placeholder 없이 그대로 복사 가능한 형태
- 가능하면 결과물 예시·트러블슈팅 포인트

### Step 2. `chapters/<id>.html` 파일 생성
- 파일명 예: `12-new-task.html`
- 기존 챕터 HTML 하나를 복사해서 시작. 갈아끼울 곳:
  - `<title>` 태그 (강의명은 적지 않음 — JS가 부착)
  - 챕터 헤드 (`ch-num`, `h1`, `lede`)
  - 칩 (`chip`에 타깃 AI 이름, `chip-light`에 강의안 페이지·시간·난이도)
  - `<button class="run-btn">`의 `data-prompt-target`과 `data-gem-url`
  - `<pre id="...">` 안의 프롬프트 본문 (`id`는 `data-prompt-target`과 일치)
  - `.example` 결과 예시 (표 또는 텍스트)
  - `.troubleshoot` 트러블슈팅
  - `<input data-progress-key="...">`의 키 (chapters.json의 `id`와 일치)
  - 챕터 네비게이션의 prev/next

### Step 3. `data/chapters.json`에 항목 추가
```json
{
  "id": "12-new-task",
  "num": 12,
  "title": "새 챕터 제목",
  "subtitle": "한 줄 부제",
  "target": "Gemini",
  "gemUrl": "https://gemini.google.com/",
  "file": "chapters/12-new-task.html"
}
```

### Step 4. 챕터 네비게이션 갱신
이전 챕터의 `next` 링크와 새 챕터의 `prev` 링크를 서로 연결.

### Step 5. 로컬 미리보기
```bash
python -m http.server 8000
```
**주의**: `index.html`이 `fetch('data/chapters.json')`를 호출하므로 `file://`로 열면 안 됨. 반드시 로컬 서버 사용.

---

## 7. 프롬프트 작성 규칙

- **그대로 복사해서 동작**해야 함. 변수 자리표시자 금지 (`{학교명}` 같은 거 X).
- `# 역할`, `# 과업`, `# 출력 형식` 같은 마크다운 헤더 또는 `[과업]`, `[작업 순서]` 같은 대괄호 섹션 헤더로 구조화.
- 출력 형식이 표라면 빈 마크다운 표 템플릿을 프롬프트 안에 넣기.
- 검증 단계를 프롬프트 마지막에 명시 (예: "출력 후 합계가 일치하는지 검증해").
- 코드 블록(```) 표기는 가능하지만, `<pre>` 자체가 모노스페이스라 강조 목적 외엔 굳이 쓰지 않음.

---

## 8. 트러블슈팅 항목 작성 가이드

각 챕터의 `.troubleshoot` 섹션은 **수강생이 실제로 막힐 만한 지점**만. 일반론(예: "정확한 결과를 얻으세요") 금지.
- 출력 형식이 깨질 때 대응
- 한국어 vs 영어 혼동 시 대응
- 파일 용량/개수 한계
- 개인정보 처리 주의 (해당하는 챕터)
- "새 창이 안 열려요" → 팝업 차단 안내 (이미 들어 있음)

---

## 9. 배포

### Vercel (추천)
```bash
npm i -g vercel
vercel
```
또는 GitHub에 푸시 후 [vercel.com](https://vercel.com)에서 import.

### GitHub Pages
`Settings → Pages → Source` 에서 `main` 브랜치의 `/` 폴더 지정.

### 강의안·자료 같이 배포
PDF 등 참고 파일은 저장소 루트(또는 하위 폴더)에 같이 커밋. `site-config.js`의 `lectureFile`만 정확한 파일명으로 맞추면 홈 다운로드 버튼이 자동 연결됨. 큰 파일이면 GitHub LFS 검토.

---

## 10. 한 줄 요약

> **종이결 톤을 유지하면서, 큰 버튼 하나로 "복사 + 새 창 열기"가 한 동작이 되도록.**
> **변수 입력은 절대 추가하지 말 것. Gem URL은 사용자가 직접 만들도록 Gemini/NotebookLM 홈으로.**
> **강의 정보는 `assets/site-config.js` 한 파일에서만 바꾸기.**
> **모든 색·간격·폰트는 `assets/style.css`의 CSS 변수만으로.**
